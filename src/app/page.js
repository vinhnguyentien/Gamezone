"use client";

import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/categories";
import { useProducts } from "@/lib/useProducts";

export default function HomePage() {
  const { products, loading, error } = useProducts();
  const featured = products.filter((p) => p.featured).slice(0, 8);
  const deals = products
    .filter((p) => p.oldPrice > p.price)
    .sort((a, b) => b.oldPrice - b.price - (a.oldPrice - a.price))
    .slice(0, 4);

  return (
    <div className="mx-auto max-w-7xl px-4">
      {/* Banner */}
      <section className="mt-8 overflow-hidden rounded-3xl border-4 border-white bg-brand p-8 text-white shadow-xl sm:p-12">
        <p className="text-sm font-semibold uppercase tracking-widest opacity-90">
          Mùa săn sale cuối năm
        </p>
        <h1 className="mt-3 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">
          PC Gaming & Máy chơi game chính hãng
        </h1>
        <p className="mt-4 max-w-xl text-lg opacity-95">
          PlayStation 5, Xbox Series, Nintendo Switch 2 và PC lắp sẵn. Trả góp
          0%, giao nhanh 2 giờ nội thành.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link
            href="/products"
            className="rounded-lg border-2 border-white bg-white px-5 py-2.5 font-bold text-brand hover:bg-brand-soft"
          >
            Mua ngay
          </Link>
          <Link
            href="/products?category=pc-gaming"
            className="rounded-lg border-2 border-white px-5 py-2.5 font-bold hover:bg-white/20"
          >
            Xem PC Gaming
          </Link>
        </div>
      </section>

      {/* Danh mục */}
      <section className="mt-10">
        <h2 className="text-2xl font-bold">Danh mục</h2>
        <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className={`tile flex flex-col items-center gap-2 rounded-2xl border-2 border-white p-5 text-white shadow-md transition hover:-translate-y-1`}
            >
              <span className="text-4xl">{c.icon}</span>
              <span className="font-semibold">{c.name}</span>
            </Link>
          ))}
        </div>
      </section>

      {error && (
        <p className="card mt-10 p-4 text-brand-dark">Lỗi tải sản phẩm: {error}</p>
      )}

      <ProductSection title="🔥 Sản phẩm nổi bật" items={featured} loading={loading} />
      <ProductSection title="💸 Giảm giá sâu" items={deals} loading={loading} />
    </div>
  );
}

function ProductSection({ title, items, loading }) {
  return (
    <section className="mt-12">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <Link href="/products" className="text-sm font-semibold text-brand hover:underline">
          Xem tất cả →
        </Link>
      </div>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="card h-80 animate-pulse" />
            ))
          : items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
