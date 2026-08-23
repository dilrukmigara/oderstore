"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Navbar from "@/components/customer/Navbar";
import OrderStatusBadge from "@/components/customer/OrderStatusBadge";
import { SessionProvider } from "next-auth/react";
import { formatLKR, formatDate } from "@/lib/utils-app";
import { Skeleton } from "@/components/ui/skeleton";
import { Package } from "lucide-react";
import { OrderStatus } from "@prisma/client";

interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  total: number;
  createdAt: string;
  items: { id: string; productName: string; quantity: number; unitPrice: number }[];
}

function MyOrdersContent() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/orders")
      .then((r) => r.json())
      .then((d) => {
        setOrders(d.orders || []);
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-white rounded-xl p-4 shadow-sm space-y-3">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-24" />
            <Skeleton className="h-4 w-32" />
          </div>
        ))}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="text-center py-20">
        <Package className="h-16 w-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-500 mb-2">No orders yet</h2>
        <p className="text-gray-400 mb-6">Place your first order to see it here</p>
        <Link href="/products">
          <span className="inline-flex items-center px-6 py-3 bg-green-700 text-white rounded-lg font-medium hover:bg-green-800 transition-colors">
            Browse Products
          </span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order) => (
        <Link key={order.id} href={`/my-orders/${order.id}`}>
          <div className="bg-white rounded-xl shadow-sm p-5 hover:shadow-md transition-shadow border hover:border-green-300 cursor-pointer">
            <div className="flex items-start justify-between gap-4 mb-3">
              <div>
                <p className="font-bold text-green-800 text-lg">{order.orderNumber}</p>
                <p className="text-sm text-gray-500">{formatDate(order.createdAt)}</p>
              </div>
              <OrderStatusBadge status={order.status} />
            </div>
            <div className="text-sm text-gray-600 mb-3">
              {order.items.slice(0, 3).map((item) => (
                <span key={item.id} className="mr-2">
                  {item.productName} ×{item.quantity}
                </span>
              ))}
              {order.items.length > 3 && (
                <span className="text-gray-400">+{order.items.length - 3} more</span>
              )}
            </div>
            <div className="flex justify-between items-center">
              <span className="font-bold text-gray-900">{formatLKR(Number(order.total))}</span>
              <span className="text-sm text-green-600 font-medium">View Details →</span>
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}

export default function MyOrdersPage() {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-2xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">My Orders</h1>
          <MyOrdersContent />
        </div>
      </div>
    </SessionProvider>
  );
}
