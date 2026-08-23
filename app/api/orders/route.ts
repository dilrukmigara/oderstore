import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { generateOrderNumber } from "@/lib/order-number";
import {
  sendOrderConfirmationSms,
  sendNewOrderAdminSms,
} from "@/lib/sms";
import { z } from "zod";

const orderItemSchema = z.object({
  productId: z.string(),
  quantity: z.number().min(1),
});

const placeOrderSchema = z.object({
  items: z.array(orderItemSchema).min(1, "Cart cannot be empty"),
  notes: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Please login to place an order" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = placeOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
    }

    const { items, notes } = parsed.data;

    // Fetch all products to validate availability and get current prices
    const productIds = items.map((i) => i.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds }, isActive: true },
    });

    if (products.length !== productIds.length) {
      return NextResponse.json({ error: "Some products are unavailable" }, { status: 400 });
    }

    // Check stock
    for (const item of items) {
      const product = products.find((p) => p.id === item.productId)!;
      if (product.stockStatus === "OUT_OF_STOCK") {
        return NextResponse.json(
          { error: `${product.name} is out of stock` },
          { status: 400 }
        );
      }
    }

    // Calculate totals
    let subtotal = 0;
    const orderItems = items.map((item) => {
      const product = products.find((p) => p.id === item.productId)!;
      const unitPrice = Number(product.price);
      const lineSubtotal = unitPrice * item.quantity;
      subtotal += lineSubtotal;
      return {
        productId: product.id,
        productName: product.name,
        unitPrice,
        quantity: item.quantity,
        subtotal: lineSubtotal,
      };
    });

    const total = subtotal; // No delivery fee

    // Get customer details
    const user = await prisma.user.findUnique({ where: { id: session.user.id } });
    if (!user) return NextResponse.json({ error: "User not found" }, { status: 404 });

    // Generate order number
    const orderNumber = await generateOrderNumber();

    // Create order in transaction
    const order = await prisma.$transaction(async (tx) => {
      const newOrder = await tx.order.create({
        data: {
          orderNumber,
          userId: user.id,
          customerName: user.name,
          customerPhone: user.phone,
          status: "PENDING",
          paymentStatus: "PENDING",
          subtotal,
          total,
          notes,
          items: {
            create: orderItems,
          },
        },
        include: { items: true },
      });

      // Update product stock
      for (const item of items) {
        const product = products.find((p) => p.id === item.productId)!;
        const newStock = Math.max(0, product.stock - item.quantity);
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: newStock,
            stockStatus:
              newStock === 0
                ? "OUT_OF_STOCK"
                : newStock <= 5
                ? "LOW_STOCK"
                : "IN_STOCK",
          },
        });
      }

      return newOrder;
    });

    // Send SMS notifications (non-blocking)
    const smsItems = orderItems.map((i) => ({ name: i.productName, quantity: i.quantity }));

    Promise.all([
      sendOrderConfirmationSms({
        phone: user.phone,
        customerName: user.name,
        orderNumber,
        items: smsItems,
        total,
      }),
      sendNewOrderAdminSms({
        orderNumber,
        customerName: user.name,
        customerPhone: user.phone,
        items: smsItems,
        total,
      }),
    ]).catch(console.error);

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderId: order.id,
        orderNumber: order.orderNumber,
        total: order.total,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Place Order Error]", error);
    return NextResponse.json({ error: "Failed to place order" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const orders = await prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: true },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  } catch (error) {
    console.error("[Orders GET Error]", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
