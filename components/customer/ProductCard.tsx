"use client";

import { Product } from "@prisma/client";
import { ShoppingCart, PackageX } from "lucide-react";
import Image from "next/image";
import { useCartStore } from "@/store/cart";
import { formatLKR } from "@/lib/utils-app";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { toast } from "@/components/ui/use-toast";

interface ProductCardProps {
  product: Omit<Product, "price" | "createdAt" | "updatedAt"> & {
    price: number | string | any;
    createdAt: string | Date;
    updatedAt: string | Date;
    category: { name: string; slug: string };
  };
}

const STOCK_BADGE: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "outline" }> = {
  IN_STOCK: { label: "In Stock", variant: "default" },
  LOW_STOCK: { label: "Low Stock", variant: "secondary" },
  OUT_OF_STOCK: { label: "Out of Stock", variant: "destructive" },
};

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem } = useCartStore();
  const isOutOfStock = product.stockStatus === "OUT_OF_STOCK";
  const stock = STOCK_BADGE[product.stockStatus] ?? STOCK_BADGE.IN_STOCK;

  function handleAddToCart() {
    addItem({
      id: product.id,
      name: product.name,
      price: Number(product.price),
      quantity: 1,
      imageUrl: product.imageUrl,
      stockStatus: product.stockStatus,
    });
    toast({
      title: "Added to cart",
      description: `${product.name} has been added to your cart.`,
    });
  }

  return (
    <Card className="flex flex-col h-full hover:shadow-lg transition-shadow">
      {/* Product image */}
      <div className="relative h-44 w-full bg-gray-100 rounded-t-lg overflow-hidden">
        {product.imageUrl ? (
          <Image
            src={product.imageUrl}
            alt={product.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 50vw, 25vw"
          />
        ) : (
          <div className="flex items-center justify-center h-full text-gray-300">
            <PackageX className="h-12 w-12" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge variant={stock.variant} className="text-xs">
            {stock.label}
          </Badge>
        </div>
      </div>

      <CardContent className="flex-1 p-4">
        <p className="text-xs text-gray-500 mb-1">{product.category.name}</p>
        <h3 className="font-semibold text-gray-900 leading-tight line-clamp-2">{product.name}</h3>
        {product.description && (
          <p className="text-sm text-gray-500 mt-1 line-clamp-2">{product.description}</p>
        )}
        <p className="text-green-700 font-bold text-lg mt-2">{formatLKR(Number(product.price))}</p>
      </CardContent>

      <CardFooter className="p-4 pt-0">
        <Button
          className="w-full"
          onClick={handleAddToCart}
          disabled={isOutOfStock}
          variant={isOutOfStock ? "outline" : "default"}
        >
          {isOutOfStock ? (
            "Out of Stock"
          ) : (
            <>
              <ShoppingCart className="h-4 w-4 mr-2" />
              Add to Cart
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
