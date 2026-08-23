"use client";

import Link from "next/link";
import { ShoppingCart, Menu, X, Store } from "lucide-react";
import { useCartStore } from "@/store/cart";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function Navbar() {
  const { itemCount } = useCartStore();
  const { data: session } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);
  const count = itemCount();

  return (
    <header className="sticky top-0 z-50 bg-green-700 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 font-bold text-xl">
          <Store className="h-6 w-6" />
          Chamlee Grocery
        </Link>

        {/* Desktop nav */}
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium">
          <Link href="/products" className="hover:text-green-200 transition-colors">
            Products
          </Link>
          {session ? (
            <>
              <Link href="/my-orders" className="hover:text-green-200 transition-colors">
                My Orders
              </Link>
              <button
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hover:text-green-200 transition-colors"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" className="hover:text-green-200 transition-colors">
                Login
              </Link>
              <Link href="/register">
                <Button size="sm" variant="secondary" className="text-green-800">
                  Register
                </Button>
              </Link>
            </>
          )}
          {/* Cart */}
          <Link href="/cart" className="relative hover:text-green-200 transition-colors">
            <ShoppingCart className="h-6 w-6" />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-yellow-400 text-green-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count > 99 ? "99+" : count}
              </span>
            )}
          </Link>
        </nav>

        {/* Mobile: cart + hamburger */}
        <div className="flex items-center gap-4 md:hidden">
          <Link href="/cart" className="relative">
            <ShoppingCart className="h-6 w-6" />
            {count > 0 && (
              <span className="absolute -top-2 -right-2 bg-yellow-400 text-green-900 text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <button onClick={() => setMobileOpen(!mobileOpen)}>
            {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-green-800 px-4 pb-4 flex flex-col gap-3 text-sm font-medium">
          <Link href="/products" onClick={() => setMobileOpen(false)} className="py-2 border-b border-green-700">
            Products
          </Link>
          {session ? (
            <>
              <Link href="/my-orders" onClick={() => setMobileOpen(false)} className="py-2 border-b border-green-700">
                My Orders
              </Link>
              <button
                onClick={() => { setMobileOpen(false); signOut({ callbackUrl: "/" }); }}
                className="py-2 text-left"
              >
                Sign Out
              </button>
            </>
          ) : (
            <>
              <Link href="/login" onClick={() => setMobileOpen(false)} className="py-2 border-b border-green-700">
                Login
              </Link>
              <Link href="/register" onClick={() => setMobileOpen(false)} className="py-2">
                Register
              </Link>
            </>
          )}
        </div>
      )}
    </header>
  );
}
