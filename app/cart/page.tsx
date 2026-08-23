"use client";

import { useCartStore } from "@/store/cart";
import { formatLKR } from "@/lib/utils-app";
import Navbar from "@/components/customer/Navbar";
import { SessionProvider } from "next-auth/react";
import { Trash2, Plus, Minus, ShoppingCart, ArrowRight, Store } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Link from "next/link";
import Image from "next/image";

export default function CartPage() {
  const { items, removeItem, updateQuantity, subtotal } = useCartStore();
  const total = subtotal();

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-4xl mx-auto px-4 py-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">Your Cart</h1>

          {items.length === 0 ? (
            <div className="text-center py-20">
              <ShoppingCart className="h-16 w-16 text-gray-300 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-500 mb-2">Your cart is empty</h2>
              <p className="text-gray-400 mb-6">Add some products to get started</p>
              <Link href="/products">
                <Button className="bg-green-700 hover:bg-green-800">
                  Browse Products
                </Button>
              </Link>
            </div>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {/* Items list */}
              <div className="md:col-span-2 space-y-3">
                {items.map((item) => (
                  <Card key={item.id}>
                    <CardContent className="p-4 flex items-center gap-4">
                      {/* Image */}
                      <div className="relative h-16 w-16 bg-gray-100 rounded-lg overflow-hidden shrink-0">
                        {item.imageUrl ? (
                          <Image src={item.imageUrl} alt={item.name} fill className="object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full text-gray-300 text-2xl">🛒</div>
                        )}
                      </div>

                      {/* Name & price */}
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-gray-900 truncate">{item.name}</p>
                        <p className="text-green-700 font-semibold text-sm">{formatLKR(item.price)}</p>
                      </div>

                      {/* Quantity controls */}
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="h-8 w-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="w-8 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="h-8 w-8 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-100 transition-colors"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>

                      {/* Subtotal */}
                      <p className="font-bold text-gray-900 w-24 text-right">
                        {formatLKR(item.price * item.quantity)}
                      </p>

                      {/* Remove */}
                      <button
                        onClick={() => removeItem(item.id)}
                        className="text-red-400 hover:text-red-600 transition-colors"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </CardContent>
                  </Card>
                ))}

                <Link href="/products" className="text-sm text-green-700 hover:underline">
                  ← Continue Shopping
                </Link>
              </div>

              {/* Order Summary */}
              <div className="md:col-span-1">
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

                    <div className="border-t pt-3 mb-4">
                      <div className="flex justify-between font-bold text-gray-900">
                        <span>Total</span>
                        <span>{formatLKR(total)}</span>
                      </div>
                    </div>

                    {/* Collection notice */}
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3 mb-4">
                      <div className="flex items-start gap-2">
                        <Store className="h-4 w-4 text-green-700 mt-0.5 shrink-0" />
                        <div>
                          <p className="text-xs font-semibold text-green-800">Store Pickup</p>
                          <p className="text-xs text-green-700">
                            Visit Chamlee Grocery to collect your order. No delivery.
                          </p>
                        </div>
                      </div>
                    </div>

                    <Link href="/checkout">
                      <Button className="w-full bg-green-700 hover:bg-green-800">
                        Proceed to Checkout
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}
        </div>
      </div>
    </SessionProvider>
  );
}
