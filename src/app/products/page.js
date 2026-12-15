"use client";

import { Suspense, useMemo } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import Breadcrumb from "@/components/Breadcrumb";
import CountdownTimer from "@/components/CountdownTimer";
import ProductCard from "@/components/ProductCard";
import { CATEGORIES, getCategory, isUsed } from "@/lib/categories";
import { PRICE_RANGES, SORTS, sortProducts, specFacets, specGroup } from "@/lib/filters";
import { formatPrice } from "@/lib/format";
import { searchProducts } from "@/lib/search";
import { useProducts } from "@/lib/useProducts";

const PAGE_SIZE = 12;

// useSearchParams cần được bọc trong Suspense
export default function ProductsPage() {
  return (
    <Suspense fallback={<p className="p-8 text-center">Đang tải...</p>}>
      <ProductList />
    </Suspense>
  );
}

/**
 * Mọi bộ lọc nằm trên địa chỉ trang (?category=&brand=&price=&sort=&page=&f_CPU=...)
 * nên có thể gửi link cho người khác, bấm Quay lại vẫn giữ bộ lọc.
 */
function ProductList() {
  const params = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const category = params.get("category") ?? "";
  const q = params.get("q") ?? "";
  const brand = params.get("brand") ?? "all";
  const price = params.get("price") ?? "all";
  const sort = params.get("sort") ?? "popular";
  const used = params.get("used") === "1";
  const min = Number(params.get("min")) || 0;
  const max = Number(params.get("max")) || Infinity;
  const showAll = params.get("all") === "1";
  const page = Math.max(1, Number(params.get("page")) || 1);
  const specSel = useMemo(() => {
    const out = {};
    for (const [k, v] of params) if (k.startsWith("f_")) (out[k.slice(2)] ??= []).push(v);
    return out;
  }, [params]);

  const { products, loading } = useProducts();

  /** Đổi tham số trên địa chỉ trang (về trang 1 khi đổi bộ lọc). */
  function update(changes, { keepPage = false } = {}) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      next.delete(k);
      if (Array.isArray(v)) v.forEach((x) => next.append(k, x));
      else if (v !== null && v !== undefined && v !== "" && v !== "all") next.set(k, v);
    }
    if (!keepPage) next.delete("page");
    router.replace(`${pathname}?${next}`, { scroll: keepPage });
  }

  const base = useMemo(() => {
    let list = products;
    if (category) list = list.filter((p) => p.category === category);
    if (used) list = list.filter(isUsed);
    if (q) {
      const found = new Set(searchProducts(q, list).map((p) => p.id));
      list = list.filter((p) => found.has(p.id));
    }
    return list;
  }, [products, category, used, q]);

  const brands = [...new Set(base.map((p) => p.brand))].sort();
  const facets = useMemo(() => specFacets(base), [base]);

  const shown = useMemo(() => {
    const range = PRICE_RANGES.find((r) => r.value === price) ?? PRICE_RANGES[0];
    const list = base.filter(
      (p) =>
        (brand === "all" || p.brand === brand) &&
        p.price >= range.min &&
        p.price < range.max &&
        p.price >= min &&
        p.price <= max &&
        Object.entries(specSel).every(([label, values]) => values.includes(specGroup(p, label)))
    );
    if (q && sort === "popular") {
      const order = searchProducts(q, list).map((p) => p.id);
      return order.map((id) => list.find((p) => p.id === id));
    }
    return sortProducts(list, sort);
  }, [base, brand, price, min, max, specSel, sort, q]);

  const pages = Math.max(1, Math.ceil(shown.length / PAGE_SIZE));
  const visible = showAll ? shown : shown.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  // Banner khuyến mãi: đợt giảm giá sắp kết thúc sớm nhất trong danh mục
  const promo = base.filter((p) => p.saleEnd).sort((a, b) => a.saleEnd - b.saleEnd)[0];

  const title = used ? "Hàng cũ giá tốt" : category ? getCategory(category).name : q ? "Kết quả tìm kiếm" : "Tất cả sản phẩm";
  const crumbs = category
    ? [{ label: "Sản phẩm", href: "/products" }, { label: getCategory(category).name }]
    : [{ label: title }];
  const activeCount = (brand !== "all") + (price !== "all") + Object.keys(specSel).length + (min > 0 || max < Infinity);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={crumbs} />
      <h1 className="mt-3 text-3xl font-extrabold">{title}</h1>
      {q && <p className="muted mt-1">Kết quả tìm kiếm cho “{q}”</p>}
      {(min > 0 || max < Infinity) && (
        <p className="muted mt-1 text-sm">
          Ngân sách: {min > 0 ? `từ ${formatPrice(min)} ` : ""}
          {max < Infinity ? `đến ${formatPrice(max)}` : ""}{" "}
          <button onClick={() => update({ min: null, max: null })} className="font-semibold text-brand hover:underline">
            Bỏ
          </button>
        </p>
      )}

      {promo && (
        <Link
          href={`/products/${promo.id}`}
          className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-gradient-to-r from-brand to-brand-dark px-5 py-4 text-white shadow-sm"
        >
          <div>
            <p className="text-xs font-bold uppercase tracking-wider opacity-90">⚡ Đang giảm giá</p>
            <p className="font-extrabold">
              {promo.name} – chỉ {formatPrice(promo.price)}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-semibold">Kết thúc sau</span>
            <span className="rounded-xl bg-white px-2 py-1">
              <CountdownTimer to={promo.saleEnd} />
            </span>
            <span className="hidden font-bold sm:inline">CHỚP DEAL NGAY ›</span>
          </div>
        </Link>
      )}

      {/* Tab hãng */}
      {brands.length > 1 && (
        <div className="mt-5 flex gap-2 overflow-x-auto pb-1" role="tablist" aria-label="Lọc theo hãng">
          {["all", ...brands].map((b) => (
            <button
              key={b}
              role="tab"
              aria-selected={brand === b}
              onClick={() => update({ brand: b })}
              className={`shrink-0 rounded-full border px-4 py-1.5 text-sm font-semibold transition ${
                brand === b ? "border-brand bg-brand text-white" : "border-gray-200 bg-white text-gray-700 hover:border-brand hover:text-brand"
              }`}
            >
              {b === "all" ? "Tất cả hãng" : b}
            </button>
          ))}
        </div>
      )}

      <div className="mt-5 flex flex-col gap-6 lg:flex-row">
        {/* Bộ lọc */}
        <aside className="card h-fit space-y-5 p-5 lg:w-64 lg:shrink-0">
          <div>
            <p className="label">Danh mục</p>
            <div className="flex flex-col gap-1 text-sm">
              <FilterLink href="/products" active={!category && !used}>
                Tất cả
              </FilterLink>
              {CATEGORIES.map((c) => (
                <FilterLink key={c.slug} href={`/products?category=${c.slug}`} active={category === c.slug}>
                  {c.icon} {c.name}
                </FilterLink>
              ))}
              <FilterLink href="/products?used=1" active={used}>
                ♻️ Hàng cũ giá tốt
              </FilterLink>
            </div>
          </div>
          <div>
            <p className="label">Khoảng giá</p>
            <div className="flex flex-col gap-1 text-sm">
              {PRICE_RANGES.map((r) => (
                <label key={r.value} className="flex cursor-pointer items-center gap-2">
                  <input type="radio" name="price" checked={price === r.value} onChange={() => update({ price: r.value })} className="accent-brand" />
                  {r.label}
                </label>
              ))}
            </div>
          </div>
          {facets.map((f) => (
            <details key={f.label} open={Boolean(specSel[f.label])} className="group">
              <summary className="label cursor-pointer list-none">
                {f.label} <span className="text-gray-400 group-open:hidden">+</span>
              </summary>
              <div className="flex flex-col gap-1 text-sm">
                {f.options.map((o) => {
                  const checked = specSel[f.label]?.includes(o.value) ?? false;
                  return (
                    <label key={o.value} className="flex cursor-pointer items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          const cur = specSel[f.label] ?? [];
                          update({ [`f_${f.label}`]: checked ? cur.filter((x) => x !== o.value) : [...cur, o.value] });
                        }}
                        className="accent-brand"
                      />
                      <span className="flex-1">{o.value}</span>
                      <span className="text-xs text-gray-400">{o.count}</span>
                    </label>
                  );
                })}
              </div>
            </details>
          ))}
          {activeCount > 0 && (
            <button
              onClick={() =>
                update({ brand: null, price: null, min: null, max: null, ...Object.fromEntries(Object.keys(specSel).map((l) => [`f_${l}`, null])) })
              }
              className="btn-outline w-full text-sm"
            >
              Xóa bộ lọc ({activeCount})
            </button>
          )}
        </aside>

        {/* Danh sách */}
        <div className="flex-1">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <p className="muted text-sm">{loading ? "Đang tải..." : `${shown.length} sản phẩm`}</p>
            <div className="flex flex-wrap gap-1" role="group" aria-label="Sắp xếp">
              {SORTS.map((s) => (
                <button
                  key={s.value}
                  onClick={() => update({ sort: s.value === "popular" ? null : s.value })}
                  aria-pressed={sort === s.value}
                  className={`rounded-lg px-3 py-1 text-xs font-semibold ${
                    sort === s.value ? "bg-brand-soft text-brand" : "text-gray-600 hover:text-brand"
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          {loading ? (
            <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="card h-80 animate-pulse" />
              ))}
            </div>
          ) : shown.length === 0 ? (
            <div className="card p-10 text-center">
              <p className="text-lg font-semibold">Không tìm thấy sản phẩm phù hợp.</p>
              <Link href="/products" className="btn-primary mt-4">
                Xem tất cả sản phẩm
              </Link>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-4 md:grid-cols-3 xl:grid-cols-4">
                {visible.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
              {pages > 1 && !showAll && (
                <nav aria-label="Phân trang" className="mt-8 flex flex-wrap items-center justify-center gap-2">
                  {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      onClick={() => update({ page: n === 1 ? null : n }, { keepPage: true })}
                      aria-current={n === page ? "page" : undefined}
                      className={`h-10 min-w-10 rounded-xl px-3 text-sm font-bold ${
                        n === page ? "bg-brand text-white" : "border border-gray-200 bg-white hover:border-brand hover:text-brand"
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                  <button onClick={() => update({ all: "1" })} className="btn-outline text-sm">
                    Xem tất cả ({shown.length})
                  </button>
                </nav>
              )}
            </>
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
      className={`rounded-lg px-3 py-1.5 ${
        active ? "bg-brand-soft font-semibold text-brand" : "text-gray-700 hover:bg-gray-50 hover:text-brand"
      }`}
    >
      {children}
    </Link>
  );
}
