"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { PRICE_RANGES } from "@/lib/filters";
import { formatPrice } from "@/lib/format";
import { useProducts } from "@/lib/useProducts";
import ProductImage from "./ProductImage";

// Mục thêm ở cuối thanh danh mục
const EXTRA = [
  { key: "/build-pc", label: "🧩 Build PC", href: "/build-pc" },
  { key: "used", label: "Hàng cũ", href: "/products?used=1" },
  { key: "/tin-tuc", label: "Tin tức", href: "/tin-tuc" },
];

/** Thanh danh mục; rê chuột (hoặc Tab bàn phím) vào 1 danh mục sẽ mở bảng hãng, mức giá, sản phẩm nổi bật. */
export default function MegaMenu({ active }) {
  const { products } = useProducts();
  const [open, setOpen] = useState(null);
  const timer = useRef(null);

  const enter = (slug) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(slug), 120);
  };
  const leave = () => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(null), 150);
  };

  const item = (key, label, href, hasPanel) => (
    <Link
      key={key}
      href={href}
      onMouseEnter={() => (hasPanel ? enter(key) : leave())}
      onFocus={() => hasPanel && setOpen(key)}
      onClick={() => setOpen(null)}
      aria-haspopup={hasPanel ? "true" : undefined}
      aria-expanded={hasPanel ? open === key : undefined}
      className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-bold uppercase tracking-wide transition ${
        active === key || open === key ? "border-brand text-brand" : "border-transparent text-gray-700 hover:text-brand"
      }`}
    >
      {label}
    </Link>
  );

  const cat = CATEGORIES.find((c) => c.slug === open);
  const inCat = cat ? products.filter((p) => p.category === cat.slug) : [];
  const brands = [...new Set(inCat.map((p) => p.brand))].sort();
  const top = [...inCat].sort((a, b) => (b.sold ?? 0) - (a.sold ?? 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0)).slice(0, 3);

  return (
    <div className="relative" onMouseLeave={leave}>
      <nav aria-label="Danh mục sản phẩm" className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2">
        {item("all", "Tất cả", "/products", false)}
        {CATEGORIES.map((c) => item(c.slug, c.name, `/products?category=${c.slug}`, true))}
        {EXTRA.map((e) => item(e.key, e.label, e.href, false))}
      </nav>

      {cat && (
        <div
          onMouseEnter={() => clearTimeout(timer.current)}
          className="absolute inset-x-0 top-full z-50 hidden border-t border-gray-100 bg-white shadow-xl lg:block"
          onKeyDown={(e) => e.key === "Escape" && setOpen(null)}
        >
          <div className="mx-auto grid max-w-7xl grid-cols-[1fr_1fr_2fr] gap-8 px-6 py-6">
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Thương hiệu</p>
              <ul className="mt-2 grid grid-cols-2 gap-1 text-sm">
                {brands.map((b) => (
                  <li key={b}>
                    <Link
                      href={`/products?category=${cat.slug}&brand=${encodeURIComponent(b)}`}
                      onClick={() => setOpen(null)}
                      className="block rounded-lg px-2 py-1 hover:bg-brand-soft hover:text-brand"
                    >
                      {b}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Mức giá</p>
              <ul className="mt-2 space-y-1 text-sm">
                {PRICE_RANGES.slice(1).map((r) => (
                  <li key={r.value}>
                    <Link
                      href={`/products?category=${cat.slug}&price=${r.value}`}
                      onClick={() => setOpen(null)}
                      className="block rounded-lg px-2 py-1 hover:bg-brand-soft hover:text-brand"
                    >
                      {r.label}
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={`/products?category=${cat.slug}`} onClick={() => setOpen(null)} className="mt-3 inline-block text-sm font-semibold text-brand hover:underline">
                Xem tất cả {cat.name} →
              </Link>
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-gray-400">Nổi bật</p>
              <div className="mt-2 grid grid-cols-3 gap-3">
                {top.map((p) => (
                  <Link key={p.id} href={`/products/${p.id}`} onClick={() => setOpen(null)} className="group rounded-xl border border-gray-100 p-2 hover:border-brand">
                    <div className="aspect-square overflow-hidden rounded-lg bg-white">
                      <ProductImage product={p} className="transition group-hover:scale-105" />
                    </div>
                    <p className="mt-1 line-clamp-2 text-xs font-semibold">{p.name}</p>
                    <p className="text-sm font-bold text-price">{formatPrice(p.price)}</p>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
