import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { sendReadyForCollectionSms } from "@/lib/sms";
import { OrderStatus } from "@prisma/client";

interface Params {
  params: Promise<{ id: string }>;
}

export async function GET(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Customers can only view their own orders; admins can view any
    if (session.user.role !== "ADMIN" && order.userId !== session.user.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    return NextResponse.json({ order });
  } catch (error) {
    console.error("[Order GET Error]", error);
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest, { params }: Params) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await params;

  try {
    const body = await req.json();
    const { status, paymentStatus } = body as {
      status?: OrderStatus;
      paymentStatus?: "PENDING" | "PAID";
    };

    const order = await prisma.order.findUnique({ where: { id } });
    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updateData: Record<string, unknown> = {};
    if (status) updateData.status = status;
    if (paymentStatus) updateData.paymentStatus = paymentStatus;
    if (status === "COLLECTED") updateData.collectedAt = new Date();

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: updateData,
      include: { items: true },
    });

    // Send Ready for Collection SMS
    if (status === "READY_FOR_COLLECTION") {
      sendReadyForCollectionSms({
        phone: order.customerPhone,
        orderNumber: order.orderNumber,
      }).catch(console.error);
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("[Order PATCH Error]", error);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}
