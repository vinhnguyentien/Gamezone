"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { useLists } from "@/context/ListsContext";
import { getCategory } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { flashInfo } from "@/lib/sale";
import ProductImage from "./ProductImage";

export function discountOf(product) {
  return product.oldPrice > product.price ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
}

/** Thanh tiến độ "Đã bán x/y suất" của flash sale. */
export function FlashProgress({ product, className = "" }) {
  const flash = product.saleEnd ? flashInfo(product) : null;
  if (!flash) return null;
  const pct = Math.round((flash.sold / flash.quota) * 100);
  return (
    <div className={className}>
      <div className="relative h-4 overflow-hidden rounded-full bg-brand-soft">
        <div className="h-full rounded-full bg-gradient-to-r from-amber-400 to-brand" style={{ width: `${Math.max(pct, 6)}%` }} />
        <span className="absolute inset-0 flex items-center justify-center text-[10px] font-bold text-ink">
          🔥 Đã bán {flash.sold}/{flash.quota} suất
        </span>
      </div>
    </div>
  );
}

export function HeartButton({ product, className = "" }) {
  const { isWished, toggleWish } = useLists();
  const on = isWished(product.id);
  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        toggleWish(product.id);
      }}
      aria-pressed={on}
      aria-label={on ? "Bỏ khỏi Yêu thích" : "Thêm vào Yêu thích"}
      title={on ? "Bỏ khỏi Yêu thích" : "Thêm vào Yêu thích"}
      className={`flex h-9 w-9 items-center justify-center rounded-full border border-gray-100 bg-white/95 shadow-sm transition hover:scale-110 ${className}`}
    >
      <svg viewBox="0 0 24 24" className={`h-5 w-5 ${on ? "fill-brand text-brand" : "fill-none text-gray-500"}`} stroke="currentColor" strokeWidth="2">
        <path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 5.3 3.1 1.7-1.9 3.2-3.1 5.3-3.1 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z" />
      </svg>
    </button>
  );
}

/**
 * Thẻ sản phẩm. Giữ nguyên giao diện cũ, bổ sung: yêu thích, so sánh, quà tặng, mua kèm,
 * tiến độ flash sale, xem nhanh thông số khi rê chuột.
 */
export default function ProductCard({ product }) {
  const { addItem } = useCart();
  const { isCompared, toggleCompare } = useLists();
  const [quick, setQuick] = useState(false);
  const discount = discountOf(product);
  const inStock = product.stock > 0;
  const compared = isCompared(product.id);
  const maxBundle = Math.max(0, ...(product.bundles ?? []).map((b) => Number(b.discount) || 0));

  return (
    <div className="card group relative flex flex-col overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
      <Link href={`/products/${product.id}`} className="relative block aspect-square overflow-hidden bg-white p-3">
        <ProductImage product={product} className="transition duration-300 group-hover:scale-105" />
        {discount > 0 && (
          <span className="absolute left-3 top-3 rounded-md bg-brand px-2 py-0.5 text-xs font-bold text-white">
            -{discount}%
          </span>
        )}
        {!inStock && (
          <span className="absolute bottom-3 left-3 rounded-md bg-gray-800/80 px-2 py-0.5 text-xs font-bold text-white">Tạm hết hàng</span>
        )}
        {/* Rê chuột: thông số nhanh */}
        {product.specs?.length > 0 && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden translate-y-full bg-white/95 p-3 text-[11px] leading-snug shadow-inner transition duration-300 group-hover:translate-y-0 md:block">
            {product.specs.slice(0, 4).map((s) => (
              <p key={s.label} className="truncate">
                <b>{s.label}:</b> {s.value}
              </p>
            ))}
          </div>
        )}
      </Link>
      <HeartButton product={product} className="absolute right-3 top-3" />
      <button
        type="button"
        onClick={() => setQuick(true)}
        className="absolute right-3 top-14 hidden rounded-full border border-gray-100 bg-white/95 px-2.5 py-1 text-[11px] font-bold text-gray-700 shadow-sm transition hover:text-brand group-hover:block"
      >
        👁 Xem nhanh
      </button>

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
        {product.gifts?.length > 0 && (
          <p className="line-clamp-1 text-xs text-green-700" title={product.gifts.join(", ")}>
            🎁 Tặng: {product.gifts[0]}
            {product.gifts.length > 1 && ` +${product.gifts.length - 1} quà`}
          </p>
        )}
        {maxBundle > 0 && <p className="text-xs font-semibold text-amber-700">🔗 Mua kèm giá ưu đãi: giảm đến {formatPrice(maxBundle)}</p>}
        <FlashProgress product={product} />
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
        <label className="flex cursor-pointer items-center gap-2 border-t border-gray-100 pt-2 text-xs font-semibold text-gray-600 hover:text-brand">
          <input type="checkbox" checked={compared} onChange={() => toggleCompare(product)} className="accent-brand" />
          {compared ? "Đang so sánh" : "Thêm vào so sánh"}
        </label>
      </div>

      {quick && <QuickView product={product} onClose={() => setQuick(false)} />}
    </div>
  );
}

/** Hộp xem nhanh: ảnh, giá, thông số, thêm giỏ – không cần rời trang. */
function QuickView({ product, onClose }) {
  const { addItem } = useCart();
  const discount = discountOf(product);
  useEffect(() => {
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Xem nhanh ${product.name}`}
        className="card grid max-h-[90vh] w-full max-w-3xl gap-6 overflow-y-auto p-6 md:grid-cols-2"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="aspect-square overflow-hidden rounded-xl bg-white">
          <ProductImage product={product} />
        </div>
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <h2 className="text-xl font-extrabold">{product.name}</h2>
            <button onClick={onClose} aria-label="Đóng" className="text-xl text-gray-400 hover:text-brand">✕</button>
          </div>
          <p className="flex items-end gap-2">
            <span className="text-2xl font-extrabold text-price">{formatPrice(product.price)}</span>
            {discount > 0 && <span className="text-sm text-gray-400 line-through">{formatPrice(product.oldPrice)}</span>}
          </p>
          <table className="w-full text-sm">
            <tbody>
              {(product.specs ?? []).map((s) => (
                <tr key={s.label} className="border-b border-gray-100">
                  <td className="w-2/5 py-1.5 pr-2 font-semibold">{s.label}</td>
                  <td className="py-1.5">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="mt-auto flex gap-2">
            <button
              disabled={product.stock <= 0}
              onClick={() => {
                addItem(product, 1, { open: true });
                onClose();
              }}
              className="btn-primary flex-1"
            >
              Thêm vào giỏ
            </button>
            <Link href={`/products/${product.id}`} className="btn-outline flex-1">
              Xem chi tiết
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
