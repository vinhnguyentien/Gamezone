"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import HeroSlider from "@/components/HeroSlider";
import ProductCard from "@/components/ProductCard";
import CountdownTimer from "@/components/CountdownTimer";
import { CATEGORIES } from "@/lib/categories";
import { useProducts } from "@/lib/useProducts";
import { getLatestReviews } from "@/lib/store";
import { POSTS, formatPostDate } from "@/lib/posts";
import { SHOWROOMS, mapEmbedUrl } from "@/lib/showrooms";
import { flashInfo } from "@/lib/sale";

export default function HomePage() {
  const { products, loading, error } = useProducts();
  const featured = products.filter((p) => p.featured && p.category !== "dia-game");
  const games = products.filter((p) => p.category === "dia-game");
  const deals = products
    .filter((p) => p.oldPrice > p.price)
    .sort((a, b) => b.oldPrice - b.price - (a.oldPrice - a.price));
  // Flash sale đang chạy (có giới hạn suất) – đếm ngược tới đợt kết thúc sớm nhất
  const flashEnd = Math.min(...products.filter((p) => p.saleEnd && flashInfo(p)).map((p) => p.saleEnd));

  return (
    <>
      <HeroSlider />

      <div className="mx-auto max-w-7xl px-4">
        {/* Danh mục: mỗi nền tảng một màu */}
        <section className="mt-10 grid grid-cols-3 gap-4 sm:grid-cols-5 lg:grid-cols-9">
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
        <ProductSection
          title="Giảm giá sâu"
          items={deals}
          loading={loading}
          href="/products?sort=discount"
          extra={
            Number.isFinite(flashEnd) && (
              <span className="flex items-center gap-2 text-sm font-semibold">
                ⚡ Flash sale kết thúc sau <CountdownTimer to={flashEnd} />
              </span>
            )
          }
        />

        {/* ----- Các mục thêm mới ở cuối trang ----- */}
        <StudentBanner />
        <NewsSection />
        <ReviewsSection products={products} />
        <ShowroomSection />
      </div>
    </>
  );
}

/** Mục sản phẩm + tab lọc hãng + "Xem tất cả". */
function ProductSection({ title, items, loading, href, extra }) {
  const [brand, setBrand] = useState("all");
  if (!loading && items.length === 0) return null;
  const brands = [...new Set(items.map((p) => p.brand))].slice(0, 6);
  const shown = (brand === "all" ? items : items.filter((p) => p.brand === brand)).slice(0, 8);
  return (
    <section className="mt-14">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-black uppercase tracking-tight">{title}</h2>
          <span className="mt-2 block h-1 w-14 rounded-full bg-brand" />
        </div>
        {extra}
        <Link href={href} className="text-sm font-semibold text-brand hover:underline">
          Xem tất cả →
        </Link>
      </div>
      {brands.length > 1 && (
        <div className="mt-4 flex gap-2 overflow-x-auto" role="tablist" aria-label={`Lọc ${title} theo hãng`}>
          {["all", ...brands].map((b) => (
            <button
              key={b}
              role="tab"
              aria-selected={brand === b}
              onClick={() => setBrand(b)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs font-semibold transition ${
                brand === b ? "border-brand bg-brand text-white" : "border-gray-200 bg-white text-gray-600 hover:border-brand hover:text-brand"
              }`}
            >
              {b === "all" ? "Tất cả" : b}
            </button>
          ))}
        </div>
      )}
      <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <div key={i} className="card h-80 animate-pulse" />)
          : shown.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}

function SectionTitle({ title, href }) {
  return (
    <div className="flex items-end justify-between">
      <div>
        <h2 className="text-2xl font-black uppercase tracking-tight">{title}</h2>
        <span className="mt-2 block h-1 w-14 rounded-full bg-brand" />
      </div>
      {href && (
        <Link href={href} className="text-sm font-semibold text-brand hover:underline">
          Xem tất cả →
        </Link>
      )}
    </div>
  );
}

function StudentBanner() {
  return (
    <section className="mt-14 flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-dashed border-brand/40 bg-brand-soft px-6 py-5">
      <div>
        <p className="text-lg font-extrabold text-brand">🎓 Giảm thêm cho Học sinh – Sinh viên</p>
        <p className="text-sm text-gray-700">Giảm thêm 3% (tối đa 500.000đ) cho laptop, PC và linh kiện khi xuất trình thẻ HSSV lúc nhận hàng.</p>
      </div>
      <Link href="/chinh-sach/mua-hang" className="btn-primary">Xem điều kiện</Link>
    </section>
  );
}

function NewsSection() {
  return (
    <section className="mt-14">
      <SectionTitle title="Tin tức & Review" href="/tin-tuc" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {POSTS.slice(0, 3).map((post) => (
          <Link key={post.slug} href={`/tin-tuc/${post.slug}`} className="card group overflow-hidden transition hover:-translate-y-1 hover:shadow-lg">
            <div className={`${post.tile} flex h-36 items-center justify-center text-6xl`}>
              <span className="transition group-hover:scale-110">{post.cover}</span>
            </div>
            <div className="p-4">
              <p className="text-xs font-bold uppercase text-brand">
                {post.category} · {formatPostDate(post.date)}
              </p>
              <h3 className="mt-1 line-clamp-2 font-bold group-hover:text-brand">{post.title}</h3>
              <p className="muted mt-1 line-clamp-2 text-sm">{post.excerpt}</p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function ReviewsSection({ products }) {
  const [reviews, setReviews] = useState(null);
  useEffect(() => {
    getLatestReviews(6)
      .then((list) => setReviews(list.filter((r) => r.rating >= 4)))
      .catch(() => setReviews([]));
  }, []);
  if (!reviews?.length) return null;
  const nameOf = (id) => products.find((p) => p.id === id)?.name;
  return (
    <section className="mt-14">
      <SectionTitle title="Khách hàng nói gì" />
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {reviews.slice(0, 3).map((r) => (
          <figure key={r.id} className="card flex flex-col gap-2 p-5">
            <p className="text-amber-400" aria-label={`${r.rating} sao`}>{"★".repeat(r.rating)}<span className="text-gray-200">{"★".repeat(5 - r.rating)}</span></p>
            <blockquote className="line-clamp-4 flex-1 text-sm leading-relaxed">“{r.comment}”</blockquote>
            <figcaption className="text-xs">
              <b>{r.userName}</b>
              {nameOf(r.productId) && (
                <>
                  {" "}đã mua{" "}
                  <Link href={`/products/${r.productId}`} className="font-semibold text-brand hover:underline">{nameOf(r.productId)}</Link>
                </>
              )}
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

function ShowroomSection() {
  const [active, setActive] = useState(SHOWROOMS[0]);
  return (
    <section className="mt-14">
      <SectionTitle title="Hệ thống showroom" href="/showroom" />
      <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_2fr]">
        <ul className="card divide-y divide-gray-100">
          {SHOWROOMS.map((s) => (
            <li key={s.id}>
              <button
                onClick={() => setActive(s)}
                className={`w-full px-5 py-3 text-left ${active.id === s.id ? "bg-brand-soft" : "hover:bg-gray-50"}`}
              >
                <p className={`font-bold ${active.id === s.id ? "text-brand" : ""}`}>📍 {s.name}</p>
                <p className="muted text-sm">{s.address}</p>
                <p className="muted text-xs">🕘 {s.hours} · ☎ {s.phone}</p>
              </button>
            </li>
          ))}
        </ul>
        <div className="card overflow-hidden">
          <iframe
            key={active.id}
            title={`Bản đồ ${active.name}`}
            src={mapEmbedUrl(active)}
            loading="lazy"
            className="h-72 w-full border-0 lg:h-full lg:min-h-80"
          />
        </div>
      </div>
    </section>
  );
}
