"use client";

import { useState } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import ProductImage from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";
import { useLists } from "@/context/ListsContext";
import { getCategory } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { warrantyFor } from "@/lib/sale";
import { useProducts } from "@/lib/useProducts";

export default function ComparePage() {
  const { compare, toggleCompare, clearCompare } = useLists();
  const { products, loading } = useProducts();
  const { addItem } = useCart();
  const [onlyDiff, setOnlyDiff] = useState(false);
  const chosen = compare.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  // Gộp tất cả tên thông số của các sản phẩm đang so sánh
  const labels = [...new Set(chosen.flatMap((p) => (p.specs ?? []).map((s) => s.label)))];
  const rows = [
    ["Giá bán", (p) => formatPrice(p.price), true],
    ["Thương hiệu", (p) => p.brand],
    ["Danh mục", (p) => getCategory(p.category).name],
    ["Bảo hành", (p) => warrantyFor(p)],
    ["Tình trạng", (p) => (p.stock > 0 ? `Còn hàng (${p.stock})` : "Tạm hết hàng")],
    ...labels.map((label) => [label, (p) => p.specs?.find((s) => s.label === label)?.value ?? "—"]),
    ["Quà tặng", (p) => (p.gifts?.length ? p.gifts.join(", ") : "—")],
  ];
  const differs = (fn) => new Set(chosen.map(fn)).size > 1;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: "So sánh sản phẩm" }]} />
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-3xl font-extrabold">So sánh sản phẩm</h1>
        {chosen.length > 1 && (
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 text-sm font-semibold">
              <input type="checkbox" checked={onlyDiff} onChange={(e) => setOnlyDiff(e.target.checked)} className="accent-brand" />
              Chỉ hiện điểm khác nhau
            </label>
            <button onClick={clearCompare} className="btn-outline text-sm">Xóa tất cả</button>
          </div>
        )}
      </div>

      {loading ? (
        <p className="mt-6">Đang tải...</p>
      ) : chosen.length < 2 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-lg font-semibold">Hãy chọn ít nhất 2 sản phẩm để so sánh.</p>
          <p className="muted mt-1 text-sm">Tích ô “Thêm vào so sánh” ở thẻ sản phẩm (tối đa 3 sản phẩm).</p>
          <Link href="/products" className="btn-primary mt-4">Chọn sản phẩm</Link>
        </div>
      ) : (
        <div className="card mt-6 overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr>
                <th className="w-44 p-3" />
                {chosen.map((p) => (
                  <th key={p.id} className="p-3 align-top font-normal">
                    <div className="mx-auto aspect-square w-36 overflow-hidden rounded-xl bg-white">
                      <ProductImage product={p} />
                    </div>
                    <Link href={`/products/${p.id}`} className="mt-2 line-clamp-2 block font-bold hover:text-brand">{p.name}</Link>
                    <div className="mt-2 flex justify-center gap-2">
                      <button disabled={p.stock <= 0} onClick={() => addItem(p, 1, { open: true })} className="btn-primary px-3 py-1 text-xs">
                        Thêm giỏ
                      </button>
                      <button onClick={() => toggleCompare(p)} className="btn-outline px-3 py-1 text-xs">Bỏ</button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows
                .filter(([, fn]) => !onlyDiff || differs(fn))
                .map(([label, fn, strong]) => {
                  const diff = differs(fn);
                  return (
                    <tr key={label} className="border-t border-gray-100">
                      <td className="bg-gray-50 p-3 font-semibold">{label}</td>
                      {chosen.map((p) => (
                        <td key={p.id} className={`p-3 text-center ${strong ? "font-extrabold text-price" : ""} ${diff && !strong ? "bg-amber-50/60" : ""}`}>
                          {fn(p)}
                        </td>
                      ))}
                    </tr>
                  );
                })}
            </tbody>
          </table>
          <p className="muted p-3 text-xs">Ô nền vàng: thông số khác nhau giữa các sản phẩm.</p>
        </div>
      )}
    </div>
  );
}
