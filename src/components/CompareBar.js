"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { MAX_COMPARE, useLists } from "@/context/ListsContext";
import { useProducts } from "@/lib/useProducts";
import ProductImage from "./ProductImage";

/** Thanh so sánh nổi ở cuối màn hình khi khách đã chọn sản phẩm để so sánh. */
export default function CompareBar() {
  const { compare, toggleCompare, clearCompare } = useLists();
  const { products } = useProducts();
  const pathname = usePathname();
  if (compare.length === 0 || pathname === "/so-sanh") return null;
  const chosen = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white/95 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] backdrop-blur">
      <div className="mx-auto flex max-w-7xl items-center gap-3 px-4 py-2 pr-24">
        <p className="hidden shrink-0 text-sm font-bold sm:block">
          So sánh ({compare.length}/{MAX_COMPARE})
        </p>
        <div className="flex flex-1 gap-2 overflow-x-auto">
          {chosen.map((p) => (
            <div key={p.id} className="flex w-52 shrink-0 items-center gap-2 rounded-xl border border-gray-100 p-1.5">
              <div className="h-10 w-12 shrink-0 overflow-hidden rounded bg-white">
                <ProductImage product={p} />
              </div>
              <p className="line-clamp-2 flex-1 text-[11px] font-semibold">{p.name}</p>
              <button onClick={() => toggleCompare(p)} aria-label={`Bỏ ${p.name} khỏi so sánh`} className="text-gray-400 hover:text-brand">
                ✕
              </button>
            </div>
          ))}
        </div>
        <button onClick={clearCompare} className="hidden text-xs font-semibold text-gray-500 hover:text-brand sm:block">
          Xóa hết
        </button>
        <Link
          href="/so-sanh"
          aria-disabled={compare.length < 2}
          className={`btn-primary shrink-0 text-sm ${compare.length < 2 ? "pointer-events-none opacity-50" : ""}`}
        >
          So sánh ngay
        </Link>
      </div>
    </div>
  );
}
