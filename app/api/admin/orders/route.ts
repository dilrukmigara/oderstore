import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

export async function GET(req: NextRequest) {
  const session = await auth();
  if (session?.user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  try {
    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status") as OrderStatus | null;
    const search = searchParams.get("search");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: Record<string, unknown> = {};
    if (status) where.status = status;

    if (search) {
      where.OR = [
        { orderNumber: { contains: search, mode: "insensitive" } },
        { customerName: { contains: search, mode: "insensitive" } },
        { customerPhone: { contains: search } },
      ];
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: { items: true },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.order.count({ where }),
    ]);

    // Dashboard stats
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const [todayOrders, pendingCount, readyCount, collectedToday] = await Promise.all([
      prisma.order.count({ where: { createdAt: { gte: today } } }),
      prisma.order.count({ where: { status: "PENDING" } }),
      prisma.order.count({ where: { status: "READY_FOR_COLLECTION" } }),
      prisma.order.count({ where: { status: "COLLECTED", collectedAt: { gte: today } } }),
    ]);

    return NextResponse.json({
      orders,
      total,
      page,
      limit,
      stats: { todayOrders, pendingCount, readyCount, collectedToday },
    });
  } catch (error) {
    console.error("[Admin Orders GET Error]", error);
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
