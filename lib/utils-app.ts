import { OrderStatus } from "@prisma/client";

/** Format Sri Lankan Rupees */
export function formatLKR(amount: number | string): string {
  const num = typeof amount === "string" ? parseFloat(amount) : amount;
  return `Rs. ${num.toLocaleString("en-LK", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/** Format a date to readable string */
export function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

/** Format a date with time */
export function formatDateTime(date: Date | string): string {
  return new Date(date).toLocaleString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/** Human-readable order status labels */
export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  PENDING: "Pending",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY_FOR_COLLECTION: "Ready for Collection",
  COLLECTED: "Collected",
  CANCELLED: "Cancelled",
};

/** Color variants for order status badges */
export const ORDER_STATUS_COLORS: Record<
  OrderStatus,
  "default" | "secondary" | "destructive" | "outline"
> = {
  PENDING: "secondary",
  CONFIRMED: "default",
  PREPARING: "default",
  READY_FOR_COLLECTION: "default",
  COLLECTED: "outline",
  CANCELLED: "destructive",
};

/** Get the next status in the order workflow */
export function getNextOrderStatus(current: OrderStatus): OrderStatus | null {
  const workflow: OrderStatus[] = [
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    "READY_FOR_COLLECTION",
    "COLLECTED",
  ];
  const idx = workflow.indexOf(current);
  if (idx === -1 || idx === workflow.length - 1) return null;
  return workflow[idx + 1];
}

/** Label for advancing to next status */
export const NEXT_STATUS_LABELS: Partial<Record<OrderStatus, string>> = {
  PENDING: "Confirm Order",
  CONFIRMED: "Mark as Preparing",
  PREPARING: "Mark as Ready for Collection",
  READY_FOR_COLLECTION: "Mark as Collected",
};
