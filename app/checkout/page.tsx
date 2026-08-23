"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { useCartStore } from "@/store/cart";
import { formatLKR } from "@/lib/utils-app";
import Navbar from "@/components/customer/Navbar";
import { SessionProvider } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Store, MessageSquare, CreditCard, ShoppingBag, AlertCircle } from "lucide-react";
import Link from "next/link";
import { toast } from "@/components/ui/use-toast";

function CheckoutContent() {
  const router = useRouter();
  const { data: session } = useSession();
  const { items, subtotal, clearCart } = useCartStore();
  const [notes, setNotes] = useState("");
  const [loading, setLoading] = useState(false);

  const total = subtotal();

  if (!session) {
    return (
      <div className="text-center py-20">
        <AlertCircle className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-700 mb-2">Please login to checkout</h2>
        <Link href="/login?callbackUrl=/checkout">
          <Button className="mt-4 bg-green-700 hover:bg-green-800">Login</Button>
        </Link>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="text-center py-20">
        <ShoppingBag className="h-12 w-12 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-500 mb-2">Your cart is empty</h2>
        <Link href="/products">
          <Button className="mt-4 bg-green-700 hover:bg-green-800">Browse Products</Button>
        </Link>
      </div>
    );
  }

  async function handlePlaceOrder() {
    setLoading(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: items.map((i) => ({ productId: i.id, quantity: i.quantity })),
          notes,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast({ title: "Error", description: data.error, variant: "destructive" });
        return;
      }

      clearCart();
      router.push(`/order-success?orderNumber=${data.orderNumber}&total=${data.total}&orderId=${data.orderId}`);
    } catch {
      toast({ title: "Error", description: "Failed to place order. Please try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid md:grid-cols-3 gap-6">
      {/* Left: Details */}
      <div className="md:col-span-2 space-y-6">
        {/* Customer Info */}
        <Card>
          <CardContent className="p-6">
            <h2 className="font-bold text-lg text-gray-900 mb-4">Your Details</h2>
            <div className="grid sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-500">Name</p>
                <p className="font-medium text-gray-900">{session.user?.name}</p>
              </div>
              <div>
                <p className="text-gray-500">Phone</p>
                <p className="font-medium text-gray-900">{session.user?.phone}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Collection Method */}
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <Store className="h-6 w-6 text-green-700 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-bold text-lg text-green-900 mb-1">Store Pickup</h2>
                <p className="text-green-700 text-sm">
                  Your order will be prepared by Chamlee Grocery. Please visit the store and collect
                  it using your Order Number. We will send you an SMS when your order is ready.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Payment */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <CreditCard className="h-6 w-6 text-gray-500 mt-0.5 shrink-0" />
              <div>
                <h2 className="font-bold text-lg text-gray-900 mb-1">Payment</h2>
                <p className="text-gray-600 text-sm">
                  <span className="font-semibold">Pay at Store – Cash on Collection</span>
                  <br />
                  No online payment required. Pay when you collect your order at the shop.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Notes */}
        <Card>
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <MessageSquare className="h-6 w-6 text-gray-500 mt-0.5 shrink-0" />
              <div className="flex-1">
                <h2 className="font-bold text-lg text-gray-900 mb-2">
                  Special Notes <span className="text-sm font-normal text-gray-400">(Optional)</span>
                </h2>
                <Textarea
                  placeholder="Any special requests or notes for the shop staff..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  rows={3}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Right: Order Summary */}
      <div>
        <Card className="sticky top-24">
          <CardContent className="p-6">
            <h2 className="font-bold text-lg text-gray-900 mb-4">Order Summary</h2>

            <div className="space-y-2 text-sm mb-4">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-gray-600">
                  <span className="truncate mr-2">{item.name} ×{item.quantity}</span>
                  <span className="shrink-0">{formatLKR(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t pt-3 mb-2">
              <div className="flex justify-between text-sm text-gray-600">
                <span>Subtotal</span>
                <span>{formatLKR(total)}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-600 mt-1">
                <span>Delivery</span>
                <span className="text-green-700 font-medium">Free (Collect in store)</span>
              </div>
            </div>

            <div className="border-t pt-3 mb-6">
              <div className="flex justify-between font-bold text-gray-900 text-lg">
                <span>Total</span>
                <span>{formatLKR(total)}</span>
              </div>
            </div>

            <Button
              className="w-full bg-green-700 hover:bg-green-800 text-white font-bold h-12"
              onClick={handlePlaceOrder}
              disabled={loading}
            >
              {loading ? "Placing Order..." : "Place Order"}
            </Button>

            <p className="text-xs text-gray-400 text-center mt-3">
              By placing this order, you agree to collect it at Chamlee Grocery
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Checkout</h1>
          <CheckoutContent />
        </div>
      </div>
    </SessionProvider>
  );
}
