export const dynamic = "force-dynamic";

import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
  Clock,
  CheckCircle,
  DollarSign,
  ShoppingBag,
  Timer,
  MapPin,
  ArrowRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import ProductCard from "@/components/customer/ProductCard";
import Navbar from "@/components/customer/Navbar";
import { SessionProvider } from "next-auth/react";

async function getFeaturedData() {
  const [categories, featuredProducts] = await Promise.all([
    prisma.category.findMany({
      where: { isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 6,
    }),
    prisma.product.findMany({
      where: { isActive: true },
      include: { category: { select: { id: true, name: true, slug: true } } },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);
  return { categories, featuredProducts };
}

const BENEFITS = [
  {
    icon: Clock,
    title: "Save Time",
    description:
      "No more walking around the shop searching for products. Prepare your order at home and collect it ready-made.",
  },
  {
    icon: CheckCircle,
    title: "Check Availability",
    description:
      "See exactly which products are In Stock, Low Stock, or Out of Stock before making the trip.",
  },
  {
    icon: DollarSign,
    title: "Know Prices",
    description:
      "Check current prices for all products online. Know your approximate total before visiting the store.",
  },
  {
    icon: ShoppingBag,
    title: "Order in Advance",
    description:
      "Place your order and shop staff will prepare everything before you arrive.",
  },
  {
    icon: Timer,
    title: "Reduce Waiting",
    description:
      "Simply Come → Give Order Number → Collect. No queuing, no searching.",
  },
  {
    icon: MapPin,
    title: "Avoid Unnecessary Trips",
    description:
      "Know what's available before you travel. No more wasted journeys for out-of-stock items.",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Browse & Select",
    description: "Browse our products, check prices and stock availability from the comfort of your home.",
  },
  {
    step: "02",
    title: "Place Your Order",
    description: "Add items to cart, confirm your order, and receive your unique Order Number via SMS.",
  },
  {
    step: "03",
    title: "Come & Collect",
    description: "Visit Chamlee Grocery, show your Order Number, and collect your prepared order.",
  },
];

export default async function HomePage() {
  const { categories, featuredProducts: rawProducts } = await getFeaturedData();

  const featuredProducts = rawProducts.map((product) => ({
    ...product,
    price: Number(product.price),
    createdAt: product.createdAt.toISOString(),
    updatedAt: product.updatedAt.toISOString(),
  }));

  return (
    <SessionProvider>
      <div className="min-h-screen bg-gray-50">
        <Navbar />

        {/* Hero Section */}
        <section className="bg-gradient-to-br from-green-700 to-green-900 text-white py-20 px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h1 className="text-4xl md:text-5xl font-bold mb-4 leading-tight">
              Order Before You Come –{" "}
              <span className="text-yellow-300">Save Time at the Shop</span>
            </h1>
            <p className="text-lg md:text-xl text-green-100 mb-8 max-w-2xl mx-auto">
              Browse products, check prices, and place your grocery order online. Then simply visit
              Chamlee Grocery and collect your prepared order.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/products">
                <Button size="lg" className="bg-yellow-400 text-green-900 hover:bg-yellow-300 font-bold px-8">
                  <ShoppingBag className="mr-2 h-5 w-5" />
                  Browse Products
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline" className="border-white text-white hover:bg-green-600">
                  Create Account
                </Button>
              </Link>
            </div>
          </div>
        </section>

        {/* How It Works */}
        <section className="py-16 px-4 bg-white">
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">How It Works</h2>
            <p className="text-center text-gray-500 mb-10">Three simple steps to save your time</p>
            <div className="grid md:grid-cols-3 gap-8">
              {STEPS.map((s) => (
                <div key={s.step} className="text-center">
                  <div className="w-16 h-16 bg-green-700 text-white rounded-full flex items-center justify-center text-xl font-bold mx-auto mb-4">
                    {s.step}
                  </div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{s.title}</h3>
                  <p className="text-gray-500 text-sm">{s.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Benefits */}
        <section className="py-16 px-4 bg-gray-50">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl font-bold text-center text-gray-900 mb-2">Why Order Online?</h2>
            <p className="text-center text-gray-500 mb-10">
              Save time and shop smarter with Chamlee Grocery
            </p>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {BENEFITS.map((b) => (
                <Card key={b.title} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center mb-4">
                      <b.icon className="h-5 w-5 text-green-700" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{b.title}</h3>
                    <p className="text-sm text-gray-500">{b.description}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* Categories */}
        {categories.length > 0 && (
          <section className="py-16 px-4 bg-white">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Shop by Category</h2>
                  <p className="text-gray-500 mt-1">Find what you need quickly</p>
                </div>
                <Link href="/products" className="text-green-700 hover:underline flex items-center gap-1 text-sm font-medium">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {categories.map((cat) => (
                  <Link
                    key={cat.id}
                    href={`/products?category=${cat.slug}`}
                    className="bg-green-50 hover:bg-green-100 rounded-xl p-4 text-center transition-colors"
                  >
                    <div className="text-2xl mb-2">🛒</div>
                    <p className="text-sm font-medium text-green-900">{cat.name}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Featured Products */}
        {featuredProducts.length > 0 && (
          <section className="py-16 px-4 bg-gray-50">
            <div className="max-w-6xl mx-auto">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-3xl font-bold text-gray-900">Featured Products</h2>
                  <p className="text-gray-500 mt-1">Popular items at Chamlee Grocery</p>
                </div>
                <Link href="/products" className="text-green-700 hover:underline flex items-center gap-1 text-sm font-medium">
                  View All <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {featuredProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Footer */}
        <footer className="bg-green-900 text-green-100 py-10 px-4 text-center">
          <p className="font-bold text-lg text-white mb-1">Chamlee Grocery</p>
          <p className="text-sm mb-4">Order Before You Come – Save Time at the Shop</p>
          <p className="text-xs text-green-400">
            © {new Date().getFullYear()} Chamlee Grocery. All rights reserved.
          </p>
        </footer>
      </div>
    </SessionProvider>
  );
}
