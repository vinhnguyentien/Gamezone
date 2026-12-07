"use client";

import Link from "next/link";
import ImageCredit from "@/components/ImageCredit";
import ProductImage from "@/components/ProductImage";
import { HERO_CREDITS } from "@/components/HeroSlider";
import { useProducts } from "@/lib/useProducts";

export default function ImageSourcesPage() {
  const { products, loading } = useProducts();
  const withCredit = products.filter((p) => p.imageCredit);
  const drawn = products.filter((p) => !p.imageCredit && p.image?.startsWith("/products/"));

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Nguồn hình ảnh</h1>
      <div className="card mt-4 space-y-2 p-5 text-sm leading-relaxed">
        <p>
          Website là <b>đồ án thực tập</b>, không kinh doanh. Giá và tồn kho chỉ mang tính minh họa.
        </p>
        <p>
          Ảnh chụp sản phẩm được lấy từ{" "}
          <a href="https://commons.wikimedia.org" target="_blank" rel="noopener noreferrer" className="underline">
            Wikimedia Commons
          </a>{" "}
          theo các giấy phép tự do (Public domain, CC0, CC BY, CC BY-SA). Ảnh minh họa có thể khác mẫu
          sản phẩm thực tế. Tên và nhãn hiệu sản phẩm thuộc về chủ sở hữu tương ứng.
        </p>
        <p>
          Ảnh bìa đĩa game thuộc bản quyền của các nhà phát hành; website dùng bản độ phân giải thấp lấy từ
          Wikipedia theo nguyên tắc sử dụng hợp lý, chỉ để minh họa trong đồ án học tập.
        </p>
        {drawn.length > 0 && <p>Các ảnh dạng hình vẽ là ảnh minh họa do nhóm thực hiện ({drawn.length} sản phẩm).</p>}
      </div>

      <h2 className="mt-8 text-xl font-bold">Ảnh banner trang chủ ({HERO_CREDITS.length})</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {HERO_CREDITS.map((c) => (
          <li key={c.title} className="card flex gap-3 p-3">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={c.url} alt="" className="h-16 w-20 shrink-0 rounded-lg border border-gray-100 bg-white object-contain" />
            <div className="min-w-0">
              <p className="line-clamp-1 text-sm font-semibold">{c.title}</p>
              <ImageCredit credit={c} className="mt-1" />
            </div>
          </li>
        ))}
      </ul>

      <h2 className="mt-8 text-xl font-bold">Ảnh chụp ({withCredit.length})</h2>
      {loading ? (
        <p className="mt-4">Đang tải...</p>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {withCredit.map((p) => (
            <li key={p.id} className="card flex gap-3 p-3">
              <Link href={`/products/${p.id}`} className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 border-gray-100">
                <ProductImage product={p} />
              </Link>
              <div className="min-w-0">
                <Link href={`/products/${p.id}`} className="line-clamp-1 text-sm font-semibold hover:text-brand">
                  {p.name}
                </Link>
                <ImageCredit credit={p.imageCredit} className="mt-1" />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
