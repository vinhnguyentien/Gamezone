"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { formatPrice } from "@/lib/format";
import { searchProducts } from "@/lib/search";
import { useProducts } from "@/lib/useProducts";
import ProductImage from "./ProductImage";

/** Ô tìm kiếm có gợi ý sản phẩm khi gõ (dùng phím ↑ ↓ Enter Esc). */
export default function SearchBar({ className = "" }) {
  const router = useRouter();
  const { products } = useProducts();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const boxRef = useRef(null);
  const listId = useId();

  const results = useMemo(() => (q.trim().length >= 2 ? searchProducts(q, products).slice(0, 6) : []), [q, products]);

  // Bấm ra ngoài thì đóng gợi ý
  useEffect(() => {
    const onDown = (e) => !boxRef.current?.contains(e.target) && setOpen(false);
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, []);

  function go(href) {
    setOpen(false);
    setActive(-1);
    router.push(href);
  }

  function onSubmit(e) {
    e.preventDefault();
    if (active >= 0 && results[active]) return go(`/products/${results[active].id}`);
    if (q.trim()) go(`/products?q=${encodeURIComponent(q.trim())}`);
  }

  function onKeyDown(e) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setOpen(true);
      setActive((a) => Math.min(a + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, -1));
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  }

  const show = open && q.trim().length >= 2;

  return (
    <div ref={boxRef} className={`relative ${className}`}>
      <form onSubmit={onSubmit} role="search">
        <input
          value={q}
          onChange={(e) => {
            setQ(e.target.value);
            setOpen(true);
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder="Bạn cần tìm gì?"
          role="combobox"
          aria-expanded={show}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          className="w-full rounded-full border-2 border-brand/70 bg-white py-2 pl-5 pr-12 text-sm outline-none transition focus:border-brand"
        />
        <button aria-label="Tìm kiếm" className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-brand hover:bg-brand-soft">
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
        </button>
      </form>

      {show && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl border border-gray-100 bg-white shadow-2xl">
          <ul id={listId} role="listbox" aria-label="Gợi ý sản phẩm">
            {results.length === 0 && <li className="muted px-4 py-3 text-sm">Không có sản phẩm nào khớp “{q}”.</li>}
            {results.map((p, i) => (
              <li key={p.id} id={`${listId}-${i}`} role="option" aria-selected={i === active}>
                <Link
                  href={`/products/${p.id}`}
                  onClick={() => setOpen(false)}
                  onMouseEnter={() => setActive(i)}
                  className={`flex items-center gap-3 px-4 py-2 ${i === active ? "bg-brand-soft" : "hover:bg-gray-50"}`}
                >
                  <div className="h-10 w-12 shrink-0 overflow-hidden rounded bg-white">
                    <ProductImage product={p} />
                  </div>
                  <span className="line-clamp-1 flex-1 text-sm font-semibold">{p.name}</span>
                  <span className="shrink-0 text-sm font-bold text-price">{formatPrice(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
          <button onClick={onSubmit} className="w-full border-t border-gray-100 px-4 py-2.5 text-left text-sm font-semibold text-brand hover:bg-brand-soft">
            Xem tất cả kết quả cho “{q.trim()}” →
          </button>
        </div>
      )}
    </div>
  );
}
