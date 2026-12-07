"use client";

import { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, getCategory } from "@/lib/categories";
import { useProducts } from "@/lib/useProducts";

const PRICE_RANGES = [
  { value: "all", label: "Mọi mức giá", min: 0, max: Infinity },
  { value: "u5", label: "Dưới 5 triệu", min: 0, max: 5_000_000 },
  { value: "5-15", label: "5 – 15 triệu", min: 5_000_000, max: 15_000_000 },
  { value: "15-30", label: "15 – 30 triệu", min: 15_000_000, max: 30_000_000 },
  { value: "o30", label: "Trên 30 triệu", min: 30_000_000, max: Infinity },
];

// useSearchParams cần được bọc trong Suspense
export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Đang tải...</p>}>
      <ProductList />
    </Suspense>
  );
}

function ProductList() {
  const params = useSearchParams();
  const category = params.get("category") ?? "";
  const q = (params.get("q") ?? "").toLowerCase();

  const { products, loading } = useProducts();
  const [brand, setBrand] = useState("all");
  const [price, setPrice] = useState("all");
  const [sort, setSort] = useState("default");

  const inCategory = useMemo(
    () => products.filter((p) => !category || p.category === category),
    [products, category]
  );
  const brands = [...new Set(inCategory.map((p) => p.brand))].sort();

  const shown = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.value === price);
    const list = inCategory.filter(
      (p) =>
        (!q || `${p.name} ${p.brand}`.toLowerCase().includes(q)) &&
        (brand === "all" || p.brand === brand) &&
        p.price >= range.min &&
        p.price < range.max
    );
    if (sort === "asc") list.sort((a, b) => a.price - b.price);
    if (sort === "desc") list.sort((a, b) => b.price - a.price);
    if (sort === "name") list.sort((a, b) => a.name.localeCompare(b.name, "vi"));
    return list;
  }, [inCategory, q, brand, price, sort]);

  const title = category ? getCategory(category).name : "Tất cả sản phẩm";

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      {q && (
        <p className="muted mt-1">
          Kết quả tìm kiếm cho “{params.get("q")}”
        </p>
      )}

      <div className="mt-6 flex flex-col gap-6 lg:flex-row">
        {/* Bộ lọc */}
        <aside className="card h-fit space-y-5 p-5 lg:w-64 lg:shrink-0">
          <div>
            <p className="label">Danh mục</p>
            <div className="flex flex-col gap-1 text-sm">
              <FilterLink href="/products" active={!category}>
                Tất cả
              </FilterLink>
              {CATEGORIES.map((c) => (
                <FilterLink
                  key={c.slug}
                  href={`/products?category=${c.slug}`}
                  active={category === c.slug}
                >
                  {c.icon} {c.name}
                </FilterLink>
              ))}
            </div>
          </div>
          <div>
            <label className="label">Thương hiệu</label>
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input">
              <option value="all">Tất cả</option>
              {brands.map((b) => (
                <option key={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Khoảng giá</label>
            <select value={price} onChange={(e) => setPrice(e.target.value)} className="input">
              {PRICE_RANGES.map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label">Sắp xếp</label>
            <select value={sort} onChange={(e) => setSort(e.target.value)} className="input">
              <option value="default">Mặc định</option>
              <option value="asc">Giá tăng dần</option>
              <option value="desc">Giá giảm dần</option>
              <option value="name">Tên A → Z</option>
            </select>
          </div>
        </aside>

        {/* Danh sách */}
        <div className="flex-1">
          <p className="muted mb-3 text-sm">{loading ? "Đang tải..." : `${shown.length} sản phẩm`}</p>
          {!loading && shown.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-lg font-semibold">Không tìm thấy sản phẩm phù hợp.</p>
              <Link href="/products" className="btn-primary mt-4">
                Xem tất cả sản phẩm
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
              {shown.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function FilterLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`rounded-lg border-2 px-3 py-1.5 ${
        active
          ? "border-white bg-brand font-semibold text-white"
          : "border-transparent hover:bg-brand-soft"
      }`}
    >
      {children}
    </Link>
  );
}
