"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import ImageCredit from "@/components/ImageCredit";
import Reviews from "@/components/Reviews";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { describeSale, formatDateTime, saleStatus } from "@/lib/sale";
import { getCategory } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { getProduct, getProducts } from "@/lib/store";

// useParams cần được bọc trong Suspense
export default function ProductDetailPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <ProductDetail />
    </Suspense>
  );
}

function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { addItem } = useCart();
  const { isAdmin } = useAuth();
  const [product, setProduct] = useState(undefined); // undefined = đang tải
  const [related, setRelated] = useState([]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    let alive = true;
    (async () => {
      const p = await getProduct(id);
      if (!alive) return;
      setProduct(p);
      if (p) {
        const all = await getProducts();
        if (alive) {
          setRelated(
            all.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)
          );
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]);

  if (product === undefined) {
    return <p className="p-10 text-center">Đang tải...</p>;
  }
  if (product === null) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <p className="text-xl font-bold">Không tìm thấy sản phẩm.</p>
        <Link href="/products" className="btn-primary mt-4">
          Quay lại cửa hàng
        </Link>
      </div>
    );
  }

  const cat = getCategory(product.category);
  const discount =
    product.oldPrice > product.price
      ? Math.round((1 - product.price / product.oldPrice) * 100)
      : 0;
  const inStock = product.stock > 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <nav className="muted text-sm">
        <Link href="/" className="hover:underline">Trang chủ</Link> /{" "}
        <Link href={`/products?category=${cat.slug}`} className="hover:underline">
          {cat.name}
        </Link>{" "}
        / <span className="text-ink">{product.name}</span>
      </nav>

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        <div>
          <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            <ProductImage product={product} />
          </div>
          <ImageCredit credit={product.imageCredit} className="mt-2 text-right" />
        </div>

        <div className="card p-6">
          <p className="muted text-sm font-semibold uppercase">{product.brand}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{product.name}</h1>

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <span className="text-3xl font-extrabold text-price">
              {formatPrice(product.price)}
            </span>
            {discount > 0 && (
              <>
                <span className="muted text-lg line-through">
                  {formatPrice(product.oldPrice)}
                </span>
                <span className="rounded-md bg-brand px-2 py-0.5 text-sm font-bold text-white">
                  -{discount}%
                </span>
              </>
            )}
          </div>

          {product.saleEnd && (
            <p className="mt-2 inline-block rounded-lg bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
              🔥 Đang {describeSale(product.sale)} – đến {formatDateTime(product.saleEnd)}
            </p>
          )}
          {saleStatus(product.sale) === "upcoming" && (
            <p className="mt-2 inline-block rounded-lg bg-amber-50 px-3 py-1 text-sm font-semibold text-amber-700">
              ⏰ Sắp {describeSale(product.sale)} từ {formatDateTime(product.sale.start)}
            </p>
          )}
          {isAdmin && (
            <Link href={`/admin?edit=${product.id}`} className="btn-outline mt-3 flex w-fit text-sm">
              ⚙️ Chỉnh giá / giảm giá (quản trị)
            </Link>
          )}

          <p className={`mt-2 text-sm font-semibold ${inStock ? "text-green-700" : "text-brand-dark"}`}>
            {inStock ? `Còn hàng (${product.stock} sản phẩm)` : "Tạm hết hàng"}
          </p>

          {inStock && (
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border-2 border-gray-200 bg-white">
                <button
                  onClick={() => setQty((v) => Math.max(1, v - 1))}
                  className="px-3 py-2 text-lg font-bold hover:text-brand"
                >
                  −
                </button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <button
                  onClick={() => setQty((v) => Math.min(product.stock, v + 1))}
                  className="px-3 py-2 text-lg font-bold hover:text-brand"
                >
                  +
                </button>
              </div>
              <button onClick={() => addItem(product, qty)} className="btn-outline">
                Thêm vào giỏ
              </button>
              <button
                onClick={() => {
                  addItem(product, qty);
                  router.push("/cart");
                }}
                className="btn-primary"
              >
                Mua ngay
              </button>
            </div>
          )}

          <ul className="mt-6 space-y-1 text-sm">
            <li>✅ Hàng chính hãng, bảo hành theo nhà sản xuất</li>
            <li>🚚 Giao nhanh 2 giờ nội thành, miễn phí đơn từ 2 triệu</li>
            <li>💳 Trả góp 0% qua thẻ tín dụng</li>
          </ul>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-5">
      {product.description && (
        <section className="card p-6 lg:col-span-3">
          <h2 className="text-xl font-bold">Mô tả sản phẩm</h2>
          <p className="mt-4 leading-relaxed">{product.description}</p>
        </section>
      )}

      {product.specs?.length > 0 && (
        <section className="card p-6 lg:col-span-2">
          <h2 className="text-xl font-bold">Thông số kỹ thuật</h2>
          <table className="mt-4 w-full text-sm">
            <tbody>
              {product.specs.map((s, i) => (
                <tr key={i} className="border-b-2 border-gray-100 last:border-0">
                  <td className="w-1/3 py-2 pr-4 font-semibold">{s.label}</td>
                  <td className="py-2">{s.value}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
      </div>

      <Reviews productId={product.id} />

      {related.length > 0 && (
        <section className="mt-10">
          <h2 className="text-2xl font-bold">Sản phẩm cùng loại</h2>
          <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
