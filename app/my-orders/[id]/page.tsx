"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/customer/Navbar";
import OrderStatusBadge from "@/components/customer/OrderStatusBadge";
import { SessionProvider } from "next-auth/react";
import { formatLKR, formatDateTime } from "@/lib/utils-app";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Store, Phone, User } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatus } from "@prisma/client";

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

function OrderDetailContent({ id }: { id: string }) {
  const [order, setOrder] = useState<Order | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(`/api/orders/${id}`)
      .then((r) => r.json())
      .then((d) => {
        setOrder(d.order);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="text-center py-20 text-gray-400">
        <p>Order not found</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <p className="text-2xl font-extrabold text-green-800">{order.orderNumber}</p>
          <p className="text-sm text-gray-500 mt-1">Placed {formatDateTime(order.createdAt)}</p>
        </div>
        <OrderStatusBadge status={order.status} />
      </div>

      {/* Status message for Ready for Collection */}
      {order.status === "READY_FOR_COLLECTION" && (
        <div className="bg-green-50 border-2 border-green-300 rounded-xl p-4 flex items-start gap-3">
          <Store className="h-5 w-5 text-green-700 mt-0.5 shrink-0" />
          <div>
            <p className="font-bold text-green-800">Your order is ready! 🎉</p>
            <p className="text-green-700 text-sm">
              Please visit Chamlee Grocery and give your Order Number{" "}
              <strong>{order.orderNumber}</strong> to collect your order.
            </p>
          </div>
        </div>
      )}

      {/* Customer info */}
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold text-gray-900 mb-3">Customer Details</h2>
          <div className="grid sm:grid-cols-2 gap-3 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <User className="h-4 w-4" />
              <span>{order.customerName}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Phone className="h-4 w-4" />
              <span>{order.customerPhone}</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Items */}
      <Card>
        <CardContent className="p-5">
          <h2 className="font-semibold text-gray-900 mb-4">Ordered Items</h2>
          <div className="space-y-3">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between text-sm">
                <div>
                  <p className="font-medium text-gray-900">{item.productName}</p>
                  <p className="text-gray-500">
                    {formatLKR(Number(item.unitPrice))} × {item.quantity}
                  </p>
                </div>
                <p className="font-semibold text-gray-900">{formatLKR(Number(item.subtotal))}</p>
              </div>
            ))}
          </div>
          <div className="border-t mt-4 pt-4">
            <div className="flex justify-between font-bold text-gray-900 text-lg">
              <span>Total</span>
              <span>{formatLKR(Number(order.total))}</span>
            </div>
            <div className="flex justify-between text-sm text-gray-500 mt-1">
              <span>Payment</span>
              <span className="text-green-700 font-medium">Pay at Store</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Notes */}
      {order.notes && (
        <Card>
          <CardContent className="p-5">
            <h2 className="font-semibold text-gray-900 mb-2">Special Notes</h2>
            <p className="text-gray-600 text-sm">{order.notes}</p>
          </CardContent>
        </Card>
      )}

      {/* Collection info */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-sm text-green-800">
        <p className="font-semibold mb-1 flex items-center gap-2">
          <Store className="h-4 w-4" /> Collection Instructions
        </p>
        <p>
          Visit Chamlee Grocery and provide your Order Number{" "}
          <strong>{order.orderNumber}</strong> or your phone number{" "}
          <strong>{order.customerPhone}</strong> to collect your order.
        </p>
      </div>
    </div>
  );
}

export default function OrderDetailPage() {
  const params = useParams();
  const id = params?.id as string;

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <Link
            href="/my-orders"
            className="flex items-center gap-2 text-gray-500 hover:text-gray-700 text-sm mb-6"
          >
            <ArrowLeft className="h-4 w-4" /> Back to My Orders
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 mb-6">Order Details</h1>
          <OrderDetailContent id={id} />
        </div>
      </div>
    </SessionProvider>
  );
}
