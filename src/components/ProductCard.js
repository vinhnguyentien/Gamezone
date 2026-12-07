"use client";

import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { getCategory } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import ProductImage from "./ProductImage";

export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const discount =
    product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
  const inStock = product.stock > 0;

  return (
    <div className="card group flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-white p-3">
        <ProductImage product={product} className="transition duration-300 group-hover:scale-105" />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col gap-2 border-t border-gray-100 p-4">
        <div className="flex flex-wrap gap-1">
          <span className="rounded bg-brand-soft px-1.5 py-0.5 text-[10px] font-bold uppercase text-brand">
            {getCategory(product.category).name}
          </span>
          <span className="rounded bg-gray-100 px-1.5 py-0.5 text-[10px] font-bold uppercase text-gray-500">{product.brand}</span>
        </div>
        <Link href={`/products/${product.id}`} className="line-clamp-2 text-sm font-semibold leading-snug hover:text-brand">
          {product.name}
        </Link>
        {product.description && <p className="muted line-clamp-2 text-xs leading-relaxed">{product.description}</p>}
        <div className="mt-auto flex items-end justify-between gap-2 pt-1">
          <div>
            <p className="text-lg font-extrabold text-price">{formatPrice(product.price)}</p>
            {discount > 0 && <p className="text-xs text-gray-400 line-through">{formatPrice(product.oldPrice)}</p>}
          </div>
          <button
            onClick={() => addItem(product)}
            disabled={!inStock}
            aria-label={inStock ? "Thêm vào giỏ" : "Hết hàng"}
            title={inStock ? "Thêm vào giỏ" : "Hết hàng"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand text-white shadow-sm transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-gray-300"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M3 4h2l2.4 11.2a1 1 0 0 0 1 .8h8.9a1 1 0 0 0 1-.8L20 8H6.2" />
              <circle cx="9" cy="20" r="1.3" /><circle cx="17" cy="20" r="1.3" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
