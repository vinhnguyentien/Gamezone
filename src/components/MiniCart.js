"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";
import { SHIPPING_FREE_FROM, shippingFor } from "@/lib/shop";
import ProductImage from "./ProductImage";

/** Giỏ hàng nhanh trượt từ bên phải. */
export default function MiniCart() {
  const { items, total, drawerOpen, closeDrawer, updateQty, removeItem } = useCart();
  const panelRef = useRef(null);

  // Đưa con trỏ bàn phím vào giỏ khi mở, khóa cuộn trang phía sau
  useEffect(() => {
    if (!drawerOpen) return;
    panelRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [drawerOpen]);

  const shipping = shippingFor(total);
  const missing = SHIPPING_FREE_FROM - total;

  return (
    <div className={`fixed inset-0 z-[70] ${drawerOpen ? "" : "pointer-events-none"}`} aria-hidden={!drawerOpen}>
      <div
        onClick={closeDrawer}
        className={`absolute inset-0 bg-black/40 transition-opacity ${drawerOpen ? "opacity-100" : "opacity-0"}`}
      />
      <aside
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label="Giỏ hàng"
        className={`absolute right-0 top-0 flex h-full w-full max-w-md flex-col bg-white shadow-2xl outline-none transition-transform duration-300 ${
          drawerOpen ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-gray-100 px-5 py-4">
          <h2 className="text-lg font-extrabold">🛒 Giỏ hàng ({items.reduce((s, i) => s + i.qty, 0)})</h2>
          <button onClick={closeDrawer} aria-label="Đóng giỏ hàng" className="text-xl text-gray-400 hover:text-brand">
            ✕
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 p-8 text-center">
            <p className="text-6xl">🛒</p>
            <p className="text-lg font-bold">Giỏ hàng trống</p>
            <Link href="/products" onClick={closeDrawer} className="btn-primary">
              Tiếp tục mua sắm
            </Link>
          </div>
        ) : (
          <>
            {missing > 0 && (
              <p className="bg-brand-soft px-5 py-2 text-xs font-semibold text-brand">
                Mua thêm {formatPrice(missing)} để được miễn phí vận chuyển
              </p>
            )}
            <ul className="flex-1 divide-y divide-gray-100 overflow-y-auto px-5">
              {items.map((i) => (
                <li key={i.key} className="flex gap-3 py-3">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-gray-100 bg-white p-1">
                    <ProductImage product={i} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Link href={`/products/${i.id}`} onClick={closeDrawer} className="line-clamp-2 text-sm font-semibold hover:text-brand">
                      {i.name}
                    </Link>
                    {i.with && <p className="text-[11px] font-semibold text-green-700">Mua kèm giá ưu đãi</p>}
                    <div className="mt-1 flex items-center justify-between gap-2">
                      <div className="flex items-center rounded-lg border border-gray-200">
                        <button onClick={() => updateQty(i.key, i.qty - 1)} className="px-2 font-bold hover:text-brand" aria-label="Giảm số lượng">−</button>
                        <span className="w-6 text-center text-sm font-semibold">{i.qty}</span>
                        <button onClick={() => updateQty(i.key, i.qty + 1)} className="px-2 font-bold hover:text-brand" aria-label="Tăng số lượng">+</button>
                      </div>
                      <span className="text-sm font-bold text-price">{formatPrice(i.price * i.qty)}</span>
                    </div>
                  </div>
                  <button onClick={() => removeItem(i.key)} aria-label={`Xóa ${i.name}`} className="self-start text-gray-400 hover:text-brand">
                    🗑
                  </button>
                </li>
              ))}
            </ul>
            <div className="space-y-3 border-t border-gray-100 p-5">
              <div className="flex justify-between text-sm">
                <span>Phí vận chuyển</span>
                <span>{shipping ? formatPrice(shipping) : "Miễn phí"}</span>
              </div>
              <div className="flex justify-between text-lg font-extrabold">
                <span>Tổng cộng</span>
                <span className="text-price">{formatPrice(total + shipping)}</span>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <Link href="/cart" onClick={closeDrawer} className="btn-outline">
                  Xem giỏ hàng
                </Link>
                <Link href="/checkout" onClick={closeDrawer} className="btn-primary">
                  Đặt hàng
                </Link>
              </div>
              <button onClick={closeDrawer} className="w-full text-center text-sm font-semibold text-brand hover:underline">
                ← Tiếp tục mua sắm
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
