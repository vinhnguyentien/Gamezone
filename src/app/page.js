"use client";

import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES } from "@/lib/categories";
import { useProducts } from "@/lib/useProducts";

export default function HomePage() {
  const { products, loading, error } = useProducts();
  const featured = products.filter((p) => p.featured && p.category !== "dia-game").slice(0, 8);
  const games = products.filter((p) => p.category === "dia-game").slice(0, 4);
  const deals = products
    .filter((p) => p.oldPrice > p.price)
    .sort((a, b) => b.oldPrice - b.price - (a.oldPrice - a.price))
    .slice(0, 4);

  return (
    <>
      <HeroSlider />

      <div className="mx-auto max-w-7xl px-4">
        {/* Danh mục: mỗi nền tảng một màu */}
        <section className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-7">
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className={`${c.tile} group flex flex-col items-center gap-3 rounded-2xl px-3 py-6 text-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg`}
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white/15 text-2xl transition group-hover:scale-110">
                {c.icon}
              </span>
              <span className="text-center text-xs font-bold uppercase tracking-wider">{c.name}</span>
            </Link>
          ))}
        </section>

        {error && <p className="card mt-10 p-4 text-brand-dark">Lỗi tải sản phẩm: {error}</p>}

        <ProductSection title="Sản phẩm nổi bật" items={featured} loading={loading} href="/products" />
        <ProductSection title="Đĩa game PS5" items={games} loading={loading} href="/products?category=dia-game" />
        <ProductSection title="Giảm giá sâu" items={deals} loading={loading} href="/products" />
      </div>
    </>
  );
}

function ProductSection({ title, items, loading, href }) {
  if (!loading && items.length === 0) return null;
  return (
    <section className="mt-14">
      <div className="flex items-end justify-between">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">{title}</h2>
          <span className="mt-2 block h-1 w-14 rounded-full bg-brand" />
        </div>
        <Link href={href} className="text-sm font-semibold text-brand hover:underline">
          Xem tất cả →
        </Link>
      </div>
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-80 animate-pulse" />)
          : items.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
