"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import OrderStatusBadge from "@/components/customer/OrderStatusBadge";
import { formatLKR, formatDateTime } from "@/lib/utils-app";
import {
  ShoppingBag,
  Clock,
  CheckCircle2,
  Package,
  TrendingUp,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { OrderStatus } from "@prisma/client";

interface Order {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  total: number;
  createdAt: string;
}

interface Stats {
  todayOrders: number;
  pendingCount: number;
  readyCount: number;
  collectedToday: number;
}

export default function AdminDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/orders?limit=10")
      .then((r) => r.json())
      .then((d) => {
        setOrders(d.orders || []);
        setStats(d.stats);
        setLoading(false);
      });
  }, []);

  const STAT_CARDS = [
    {
      label: "Today's Orders",
      value: stats?.todayOrders ?? 0,
      icon: TrendingUp,
      color: "text-blue-600",
      bg: "bg-blue-50",
    },
    {
      label: "Pending",
      value: stats?.pendingCount ?? 0,
      icon: Clock,
      color: "text-yellow-600",
      bg: "bg-yellow-50",
    },
    {
      label: "Ready for Collection",
      value: stats?.readyCount ?? 0,
      icon: Package,
      color: "text-green-600",
      bg: "bg-green-50",
    },
    {
      label: "Collected Today",
      value: stats?.collectedToday ?? 0,
      icon: CheckCircle2,
      color: "text-gray-600",
      bg: "bg-gray-100",
    },
  ];

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Chamlee Grocery – Order Management</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {STAT_CARDS.map((card) => (
          <Card key={card.label}>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className={`w-10 h-10 ${card.bg} rounded-lg flex items-center justify-center`}>
                  <card.icon className={`h-5 w-5 ${card.color}`} />
                </div>
              </div>
              {loading ? (
                <Skeleton className="h-8 w-16" />
              ) : (
                <p className="text-3xl font-bold text-gray-900">{card.value}</p>
              )}
              <p className="text-sm text-gray-500 mt-1">{card.label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Orders */}
      <Card>
        <CardContent className="p-0">
          <div className="flex items-center justify-between px-6 py-4 border-b">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              Recent Orders
            </h2>
            <Link href="/admin/orders" className="text-sm text-green-700 hover:underline font-medium">
              View All
            </Link>
          </div>

          {loading ? (
            <div className="p-6 space-y-3">
              {[1, 2, 3].map((i) => <Skeleton key={i} className="h-12 w-full" />)}
            </div>
          ) : orders.length === 0 ? (
            <div className="text-center py-12 text-gray-400">
              <ShoppingBag className="h-8 w-8 mx-auto mb-2" />
              <p>No orders yet</p>
            </div>
          ) : (
            <div className="divide-y">
              {orders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders/${order.id}`}
                  className="flex items-center justify-between px-6 py-4 hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{order.orderNumber}</p>
                      <p className="text-xs text-gray-500">
                        {order.customerName} · {order.customerPhone}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <p className="text-sm font-semibold text-gray-700 hidden sm:block">
                      {formatLKR(Number(order.total))}
                    </p>
                    <OrderStatusBadge status={order.status} />
                    <p className="text-xs text-gray-400 hidden md:block">
                      {formatDateTime(order.createdAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
