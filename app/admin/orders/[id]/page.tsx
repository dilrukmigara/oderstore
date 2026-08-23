"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import OrderStatusBadge from "@/components/customer/OrderStatusBadge";
import { formatLKR, formatDateTime, NEXT_STATUS_LABELS, getNextOrderStatus } from "@/lib/utils-app";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ArrowLeft,
  User,
  Phone,
  CheckCircle2,
  XCircle,
  MessageSquare,
  Package,
  CreditCard,
} from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { toast } from "@/components/ui/use-toast";

interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  paymentStatus: string;
  customerName: string;
  customerPhone: string;
  subtotal: number;
  total: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
  collectedAt: string | null;
  items: {
    id: string;
    productName: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }[];
}

export default function AdminOrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id as string;

  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setOrder(d.order);
        setLoading(false);
      });
  }, [id]);

  async function updateStatus(newStatus: OrderStatus) {
    setUpdating(true);
    try {
      const res = await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      const data = await res.json();
      if (res.ok) {
        setOrder(data.order);
        toast({
          title: "Status Updated",
          description: `Order status changed to ${newStatus.replace(/_/g, " ")}`,
        });
        if (newStatus === "READY_FOR_COLLECTION") {
          toast({
            title: "SMS Sent",
            description: `Customer ${order?.customerName} has been notified via SMS.`,
          });
        }
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" });
      }
    } catch {
      toast({ title: "Error", description: "Failed to update status", variant: "destructive" });
    } finally {
      setUpdating(false);
    }
  }

  async function markPaymentPaid() {
    setUpdating(true);
    try {
      await fetch(`/api/orders/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentStatus: "PAID" }),
      });
      const res = await fetch(`/api/orders/${id}`);
      const data = await res.json();
      setOrder(data.order);
      toast({ title: "Payment marked as paid" });
    } finally {
      setUpdating(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-3xl space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!order) {
    return <div className="text-gray-500">Order not found</div>;
  }

  const nextStatus = getNextOrderStatus(order.status);
  const nextLabel = nextStatus ? NEXT_STATUS_LABELS[order.status] : null;

  return (
    <div className="max-w-3xl">
      <Link
        href="/admin/orders"
        className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-6"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Orders
      </Link>

      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="text-2xl font-extrabold text-green-800">{order.orderNumber}</h1>
          <p className="text-sm text-gray-500 mt-1">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} className="text-sm px-3 py-1" />
      </div>

      {/* Action buttons */}
      {order.status !== "COLLECTED" && order.status !== "CANCELLED" && (
        <Card className="mb-6 border-green-200 bg-green-50">
          <CardContent className="p-5">
            <h2 className="font-semibold text-green-900 mb-3">Update Order Status</h2>
            <div className="flex flex-wrap gap-3">
              {nextStatus && nextLabel && (
                <Button
                  onClick={() => updateStatus(nextStatus)}
                  disabled={updating}
                  className={
                    (nextStatus as string) === "READY_FOR_COLLECTION"
                      ? "bg-green-700 hover:bg-green-800 text-white"
                      : (nextStatus as string) === "COLLECTED"
                      ? "bg-blue-700 hover:bg-blue-800 text-white"
                      : "bg-gray-700 hover:bg-gray-800 text-white"
                  }
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  {updating ? "Updating..." : nextLabel}
                </Button>
              )}

              {(order.status as string) !== "CANCELLED" && (
                <Button
                  variant="outline"
                  onClick={() => updateStatus("CANCELLED")}
                  disabled={updating}
                  className="border-red-300 text-red-600 hover:bg-red-50"
                >
                  <XCircle className="h-4 w-4 mr-2" />
                  Cancel Order
                </Button>
              )}

              {order.paymentStatus === "PENDING" && (order.status as string) === "COLLECTED" && (
                <Button
                  variant="outline"
                  onClick={markPaymentPaid}
                  disabled={updating}
                  className="border-blue-300 text-blue-600 hover:bg-blue-50"
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Mark as Paid
                </Button>
              )}
            </div>

            {nextStatus === "READY_FOR_COLLECTION" && (
              <p className="text-xs text-green-700 mt-3 flex items-center gap-1">
                <MessageSquare className="h-3 w-3" />
                Clicking this will send an SMS notification to the customer
              </p>
            )}
          </CardContent>
        </Card>
      )}

      {/* Customer Info */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Customer</h2>
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="flex items-center gap-2 text-gray-700">
              <User className="h-4 w-4 text-gray-400" />
              <span className="font-medium">{order.customerName}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-700">
              <Phone className="h-4 w-4 text-gray-400" />
              <span>{order.customerPhone}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Items */}
      <Card className="mb-4">
        <CardContent className="p-5">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Package className="h-4 w-4" /> Ordered Items
          </h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-sm text-gray-500">
                    {formatLKR(Number(item.unitPrice))} × {item.quantity}
                  </p>
                </div>
                <p className="font-bold text-gray-900">{formatLKR(Number(item.subtotal))}</p>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-4 border-t">
            <div className="flex justify-between text-gray-600 text-sm mb-1">
              <span>Subtotal</span>
              <span>{formatLKR(Number(order.subtotal))}</span>
            </div>
            <div className="flex justify-between font-bold text-gray-900 text-lg">
              <span>Total</span>
              <span>{formatLKR(Number(order.total))}</span>
            </div>
            <div className="flex justify-between text-sm mt-2">
              <span className="text-gray-500">Payment</span>
              <span
                className={
                  order.paymentStatus === "PAID"
                    ? "text-green-600 font-medium"
                    : "text-orange-600 font-medium"
                }
              >
                {order.paymentStatus === "PAID" ? "✓ Paid" : "Pending (Pay at Store)"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {order.notes && (
        <Card className="mb-4">
          <CardContent className="p-5">
            <h2 className="font-semibold text-gray-900 mb-2">Customer Notes</h2>
            <p className="text-gray-600 text-sm">{order.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Timeline */}
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Timeline</h2>
          <div className="space-y-2 text-sm text-gray-600">
            <div className="flex justify-between">
              <span>Order Placed</span>
              <span>{formatDateTime(order.createdAt)}</span>
            </div>
            <div className="flex justify-between">
              <span>Last Updated</span>
              <span>{formatDateTime(order.updatedAt)}</span>
            </div>
            {order.collectedAt && (
              <div className="flex justify-between text-green-700 font-medium">
                <span>Collected</span>
                <span>{formatDateTime(order.collectedAt)}</span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
