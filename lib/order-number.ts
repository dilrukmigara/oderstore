/**
 * Order number generator
 * Format: CG-YYYYMMDD-NNN (e.g. CG-20260822-001)
 */

import { prisma } from "@/lib/prisma";

export async function generateOrderNumber(): Promise<string> {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  const dateStr = `${year}${month}${day}`;
  const prefix = `CG-${dateStr}`;

  // Count orders placed today to generate the sequential number
  const startOfDay = new Date(now);
  startOfDay.setHours(0, 0, 0, 0);

  const endOfDay = new Date(now);
  endOfDay.setHours(23, 59, 59, 999);

  const todayCount = await prisma.order.count({
    where: {
      createdAt: {
        gte: startOfDay,
        lte: endOfDay,
      },
    },
  });

  const sequence = String(todayCount + 1).padStart(3, "0");
  return `${prefix}-${sequence}`;
}
