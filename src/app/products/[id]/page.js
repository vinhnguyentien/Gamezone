"use client";

import { Suspense, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import Breadcrumb, { jsonLdString } from "@/components/Breadcrumb";
import CountdownTimer from "@/components/CountdownTimer";
import ProductCard, { FlashProgress, HeartButton, discountOf } from "@/components/ProductCard";
import ProductImage from "@/components/ProductImage";
import ImageCredit from "@/components/ImageCredit";
import Reviews from "@/components/Reviews";
import ProductQA from "@/components/ProductQA";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useLists } from "@/context/ListsContext";
import { describeSale, formatDateTime, saleStatus, warrantyFor } from "@/lib/sale";
import { getCategory } from "@/lib/categories";
import { formatPrice } from "@/lib/format";
import { getProduct, getProducts, getReviews } from "@/lib/store";
import { SHIPPING_FREE_FROM } from "@/lib/shop";
import { SITE_URL } from "@/lib/site";

// useParams cần được bọc trong Suspense
export default function ProductDetailPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <ProductDetail />
    </Suspense>
  );
}

/** Mã video YouTube từ link (youtube.com/watch?v=..., youtu.be/...). */
function youtubeId(url) {
  const m = String(url ?? "").match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
  return m ? m[1] : null;
}

function ProductDetail() {
  const { id } = useParams();
  const router = useRouter();
  const { addItem, items: cartItems } = useCart();
  const { isAdmin } = useAuth();
  const { isCompared, toggleCompare, addRecent, recent } = useLists();
  const [product, setProduct] = useState(undefined); // undefined = đang tải
  const [all, setAll] = useState([]);
  const [qty, setQty] = useState(1);
  const [tab, setTab] = useState("desc");
  const [media, setMedia] = useState(0);
  const [rating, setRating] = useState(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      const p = await getProduct(id);
      if (!alive) return;
      setProduct(p);
      setMedia(0);
      if (p) {
        addRecent(p.id);
        const list = await getProducts();
        if (alive) setAll(list);
        const reviews = await getReviews(p.id).catch(() => []);
        if (alive && reviews.length) {
          setRating({ value: reviews.reduce((s, r) => s + r.rating, 0) / reviews.length, count: reviews.length });
        }
      }
    })();
    return () => {
      alive = false;
    };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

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
  const discount = discountOf(product);
  const inStock = product.stock > 0;
  const byId = Object.fromEntries(all.map((p) => [p.id, p]));
  const related = all.filter((x) => x.category === product.category && x.id !== product.id).slice(0, 10);
  const recentList = recent.filter((rid) => rid !== product.id).map((rid) => byId[rid]).filter(Boolean).slice(0, 8);
  const bundles = (product.bundles ?? []).map((b) => ({ ...b, p: byId[b.id] })).filter((b) => b.p);
  const gallery = [product.image, ...(product.images ?? [])].filter(Boolean);
  const video = youtubeId(product.video);
  const mediaCount = Math.max(1, gallery.length) + (video ? 1 : 0);
  const showingVideo = video && media === mediaCount - 1;

  const buyNow = () => {
    addItem(product, qty);
    router.push("/checkout");
  };

  // Dữ liệu có cấu trúc schema.org cho Google (Product + Offer + đánh giá)
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    sku: product.id,
    brand: { "@type": "Brand", name: product.brand },
    category: cat.name,
    description: product.description,
    image: gallery.map((g) => (g.startsWith("/") ? SITE_URL + g : g)),
    offers: {
      "@type": "Offer",
      priceCurrency: "VND",
      price: product.price,
      availability: inStock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      url: `${SITE_URL}/products/${product.id}`,
      ...(product.saleEnd ? { priceValidUntil: new Date(product.saleEnd).toISOString().slice(0, 10) } : {}),
    },
    ...(rating ? { aggregateRating: { "@type": "AggregateRating", ratingValue: rating.value.toFixed(1), reviewCount: rating.count } } : {}),
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-28 lg:pb-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      <Breadcrumb
        items={[
          { label: "Sản phẩm", href: "/products" },
          { label: cat.name, href: `/products?category=${cat.slug}` },
          { label: product.name },
        ]}
      />

      <div className="mt-6 grid gap-8 lg:grid-cols-2">
        {/* Thư viện ảnh + video */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
            {showingVideo ? (
              <iframe
                title={`Video ${product.name}`}
                src={`https://www.youtube-nocookie.com/embed/${video}`}
                allow="accelerometer; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="h-full w-full rounded-xl"
              />
            ) : gallery.length > 1 ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={gallery[media]} alt={`${product.name} – ảnh ${media + 1}`} className="h-full w-full object-contain" />
            ) : (
              <ProductImage product={product} />
            )}
            <HeartButton product={product} className="absolute right-4 top-4" />
          </div>
          {mediaCount > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((src, i) => (
                <button
                  key={src + i}
                  onClick={() => setMedia(i)}
                  aria-label={`Xem ảnh ${i + 1}`}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 bg-white p-1 ${media === i ? "border-brand" : "border-gray-100"}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt="" className="h-full w-full object-contain" />
                </button>
              ))}
              {video && (
                <button
                  onClick={() => setMedia(mediaCount - 1)}
                  className={`flex h-16 w-20 shrink-0 items-center justify-center rounded-lg border-2 bg-ink text-xl text-white ${showingVideo ? "border-brand" : "border-gray-100"}`}
                  aria-label="Xem video"
                >
                  ▶
                </button>
              )}
            </div>
          )}
          <ImageCredit credit={product.imageCredit} className="mt-2 text-right" />
        </div>

        <div className="card p-6">
          <p className="muted text-sm font-semibold uppercase">{product.brand}</p>
          <h1 className="mt-1 text-3xl font-extrabold">{product.name}</h1>
          {rating && (
            <a href="#tabs" onClick={() => setTab("reviews")} className="mt-1 inline-block text-sm text-amber-500 hover:underline">
              {"★".repeat(Math.round(rating.value))} <span className="text-gray-500">({rating.count} đánh giá)</span>
            </a>
          )}

          <div className="mt-4 flex flex-wrap items-end gap-3">
            <span className="text-3xl font-extrabold text-price">{formatPrice(product.price)}</span>
            {discount > 0 && (
              <>
                <span className="muted text-lg line-through">{formatPrice(product.oldPrice)}</span>
                <span className="rounded-md bg-brand px-2 py-0.5 text-sm font-bold text-white">-{discount}%</span>
              </>
            )}
          </div>

          {product.saleEnd && (
            <div className="mt-3 space-y-2 rounded-xl bg-brand-soft p-3">
              <p className="flex flex-wrap items-center gap-2 text-sm font-semibold text-brand">
                🔥 Đang {describeSale(product.sale)} – kết thúc sau <CountdownTimer to={product.saleEnd} />
              </p>
              <FlashProgress product={product} />
            </div>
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

          <p className={`mt-3 text-sm font-semibold ${inStock ? "text-green-700" : "text-brand-dark"}`}>
            {inStock ? `Còn hàng (${product.stock} sản phẩm)` : "Tạm hết hàng"}
          </p>

          {product.gifts?.length > 0 && (
            <div className="mt-4 rounded-xl border border-green-200 bg-green-50 p-3">
              <p className="text-sm font-bold text-green-800">🎁 Quà tặng kèm</p>
              <ul className="mt-1 list-inside list-disc text-sm text-green-900">
                {product.gifts.map((g) => (
                  <li key={g}>{g}</li>
                ))}
              </ul>
            </div>
          )}

          {inStock && (
            <div className="mt-5 flex flex-wrap items-center gap-3">
              <div className="flex items-center rounded-lg border-2 border-gray-200 bg-white">
                <button onClick={() => setQty((v) => Math.max(1, v - 1))} className="px-3 py-2 text-lg font-bold hover:text-brand" aria-label="Giảm số lượng">
                  −
                </button>
                <span className="w-10 text-center font-semibold">{qty}</span>
                <button onClick={() => setQty((v) => Math.min(product.stock, v + 1))} className="px-3 py-2 text-lg font-bold hover:text-brand" aria-label="Tăng số lượng">
                  +
                </button>
              </div>
              <button onClick={() => addItem(product, qty, { open: true })} className="btn-outline">
                Thêm vào giỏ
              </button>
              <button onClick={buyNow} className="btn-primary">
                Mua ngay
              </button>
            </div>
          )}
          <div className="mt-3 flex flex-wrap gap-2 text-sm">
            <Link href="/tra-gop" className="btn-outline px-3 py-1.5 text-sm">💳 Trả góp</Link>
            <button onClick={() => toggleCompare(product)} className={`btn-outline px-3 py-1.5 text-sm ${isCompared(product.id) ? "border-brand text-brand" : ""}`}>
              ⇄ {isCompared(product.id) ? "Đang so sánh" : "So sánh"}
            </button>
          </div>

          <ul className="mt-5 grid gap-2 text-sm sm:grid-cols-3">
            <li className="rounded-xl bg-gray-50 p-3">🛡️ Bảo hành <b>{warrantyFor(product)}</b></li>
            <li className="rounded-xl bg-gray-50 p-3">🔁 1 đổi 1 trong <b>15 ngày</b> nếu lỗi</li>
            <li className="rounded-xl bg-gray-50 p-3">🚚 Miễn phí ship đơn từ <b>{formatPrice(SHIPPING_FREE_FROM)}</b></li>
          </ul>
        </div>
      </div>

      {/* Mua kèm giá ưu đãi */}
      {bundles.length > 0 && (
        <section className="card mt-8 p-6">
          <h2 className="text-xl font-bold">🔗 Mua kèm giá ưu đãi</h2>
          <p className="muted text-sm">Thêm cùng {product.name} trong một đơn để được giảm giá.</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2">
            {bundles.map(({ p, discount: off }) => (
              <div key={p.id} className="flex items-center gap-3 rounded-xl border border-gray-100 p-3">
                <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg bg-white">
                  <ProductImage product={p} />
                </div>
                <div className="min-w-0 flex-1">
                  <Link href={`/products/${p.id}`} className="line-clamp-1 text-sm font-semibold hover:text-brand">{p.name}</Link>
                  <p className="text-sm">
                    <b className="text-price">{formatPrice(Math.max(0, p.price - off))}</b>{" "}
                    <span className="text-xs text-gray-400 line-through">{formatPrice(p.price)}</span>
                  </p>
                </div>
                <button
                  disabled={p.stock <= 0 || !inStock}
                  onClick={() => {
                    // Món mua kèm cần có sản phẩm chính trong giỏ
                    if (!cartItems.some((i) => i.id === product.id && !i.with)) addItem(product, 1);
                    addItem(p, 1, { with: product, open: true });
                  }}
                  className="btn-primary shrink-0 px-3 py-1.5 text-xs"
                >
                  Mua kèm
                </button>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Mô tả · Thông số · Đánh giá · Hỏi đáp */}
      <section id="tabs" className="card mt-8 scroll-mt-32 p-6">
        <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-gray-100">
          {[
            ["desc", "Mô tả"],
            ["specs", "Thông số kỹ thuật"],
            ["reviews", "Đánh giá"],
            ["qa", "Hỏi đáp"],
          ].map(([key, label]) => (
            <button
              key={key}
              role="tab"
              aria-selected={tab === key}
              onClick={() => setTab(key)}
              className={`whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-bold ${tab === key ? "border-brand text-brand" : "border-transparent text-gray-600 hover:text-brand"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="pt-5" role="tabpanel">
          {tab === "desc" && <p className="leading-relaxed">{product.description || "Chưa có mô tả."}</p>}
          {tab === "specs" &&
            (product.specs?.length ? (
              <table className="w-full max-w-2xl text-sm">
                <tbody>
                  {product.specs.map((s, i) => (
                    <tr key={i} className="border-b-2 border-gray-100 last:border-0">
                      <td className="w-1/3 py-2 pr-4 font-semibold">{s.label}</td>
                      <td className="py-2">{s.value}</td>
                    </tr>
                  ))}
                  <tr>
                    <td className="py-2 pr-4 font-semibold">Bảo hành</td>
                    <td className="py-2">{warrantyFor(product)}</td>
                  </tr>
                </tbody>
              </table>
            ) : (
              <p className="muted">Chưa có thông số.</p>
            ))}
          {tab === "reviews" && <Reviews productId={product.id} />}
          {tab === "qa" && <ProductQA productId={product.id} />}
        </div>
      </section>

      <Carousel title="Sản phẩm liên quan" items={related} />
      <Carousel title="Sản phẩm đã xem gần đây" items={recentList} />

      {/* Thanh mua nhanh trên điện thoại */}
      {inStock && (
        <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-gray-200 bg-white px-4 py-3 pr-24 shadow-[0_-6px_20px_rgba(0,0,0,0.08)] lg:hidden">
          <div className="min-w-0 flex-1">
            <p className="line-clamp-1 text-xs">{product.name}</p>
            <p className="font-extrabold text-price">{formatPrice(product.price)}</p>
          </div>
          <button onClick={buyNow} className="btn-primary shrink-0">Mua ngay</button>
        </div>
      )}
    </div>
  );
}

/** Dải sản phẩm cuộn ngang có nút trái/phải. */
function Carousel({ title, items }) {
  const ref = useRef(null);
  if (!items.length) return null;
  const scroll = (dir) => ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="mt-10">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold">{title}</h2>
        <div className="flex gap-2">
          <button onClick={() => scroll(-1)} aria-label="Cuộn trái" className="btn-outline h-9 w-9 p-0">‹</button>
          <button onClick={() => scroll(1)} aria-label="Cuộn phải" className="btn-outline h-9 w-9 p-0">›</button>
        </div>
      </div>
      <div ref={ref} className="mt-4 flex snap-x gap-4 overflow-x-auto pb-2">
        {items.map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
