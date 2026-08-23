"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/customer/Navbar";
import { SessionProvider } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { CheckCircle2, Store, MessageSquare, ShoppingBag } from "lucide-react";
import { formatLKR } from "@/lib/utils-app";

function OrderSuccessContent() {
  const searchParams = useSearchParams();
  const orderNumber = searchParams.get("orderNumber") || "";
  const total = parseFloat(searchParams.get("total") || "0");
  const orderId = searchParams.get("orderId") || "";

  return (
    <div className="max-w-lg mx-auto text-center py-12 px-4">
      {/* Success icon */}
      <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
        <CheckCircle2 className="h-12 w-12 text-green-600" />
      </div>

      <h1 className="text-3xl font-bold text-gray-900 mb-2">Order Placed!</h1>
      <p className="text-gray-500 mb-8">Your order has been received successfully.</p>

      {/* Order number – prominent */}
      <div className="bg-green-50 border-2 border-green-300 rounded-2xl p-8 mb-8">
        <p className="text-sm font-medium text-green-700 uppercase tracking-wide mb-2">Your Order Number</p>
        <p className="text-4xl font-extrabold text-green-800 tracking-wider">{orderNumber}</p>
        <p className="text-sm text-green-600 mt-2">Keep this number to collect your order</p>
      </div>

      {/* Total */}
      <div className="bg-white border rounded-xl p-4 mb-6 text-left">
        <div className="flex justify-between items-center">
          <span className="text-gray-600">Order Total</span>
          <span className="text-xl font-bold text-gray-900">{formatLKR(total)}</span>
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-gray-600">Payment</span>
          <span className="text-green-700 font-medium">Pay at Store</span>
        </div>
      </div>

      {/* Instructions */}
      <div className="space-y-4 mb-8">
        <div className="flex items-start gap-3 bg-white border rounded-xl p-4 text-left">
          <Store className="h-5 w-5 text-green-600 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-gray-900 text-sm">Visit Chamlee Grocery</p>
            <p className="text-gray-500 text-sm">
              Come to the shop and give your Order Number or phone number to collect your prepared order.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-3 bg-white border rounded-xl p-4 text-left">
          <MessageSquare className="h-5 w-5 text-blue-500 mt-0.5 shrink-0" />
          <div>
            <p className="font-semibold text-gray-900 text-sm">SMS Confirmation Sent</p>
            <p className="text-gray-500 text-sm">
              We&apos;ve sent the order details to your registered mobile number. You&apos;ll receive another SMS when your order is ready for collection.
            </p>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        {orderId && (
          <Link href={`/my-orders/${orderId}`}>
            <Button variant="outline" className="w-full sm:w-auto">
              View Order Details
            </Button>
          </Link>
        )}
        <Link href="/products">
          <Button className="w-full sm:w-auto bg-green-700 hover:bg-green-800">
            <ShoppingBag className="h-4 w-4 mr-2" />
            Continue Shopping
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <Suspense>
          <OrderSuccessContent />
        </Suspense>
      </div>
    </SessionProvider>
  );
}
