"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import ProductImage from "./ProductImage";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const discount =
    product.oldPrice > product.price
      ? Math.round((1 - product.price / product.oldPrice) * 100)
      : 0;

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link
        href={`/products/${product.id}`}
        className="relative block aspect-[4/3] overflow-hidden border-b-2 border-gray-100"
      >
        <ProductImage
          product={product}
          className="transition duration-300 group-hover:scale-105"
        />
        {discount > 0 && (
          <span className="absolute left-2 top-2 rounded-md border-2 border-white bg-brand px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <p className="muted text-xs font-semibold uppercase">{product.brand}</p>
        <Link
          href={`/products/${product.id}`}
          className="line-clamp-2 font-semibold hover:text-brand"
        >
          {product.name}
        </Link>
        {product.description && (
          <p className="muted line-clamp-3 text-sm leading-relaxed">{product.description}</p>
        )}
        <div className="mt-auto pt-1">
          <p className="text-lg font-bold text-price">{formatPrice(product.price)}</p>
          {discount > 0 && (
            <p className="muted text-sm line-through">{formatPrice(product.oldPrice)}</p>
          )}
        </div>
        <button
          onClick={() => addItem(product)}
          disabled={product.stock <= 0}
          className="btn-primary w-full"
        >
          {product.stock > 0 ? "Thêm vào giỏ" : "Hết hàng"}
        </button>
      </div>
    </div>
  );
}
