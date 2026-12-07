"use client";

import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useCart } from "@/context/CartContext";
import { formatPrice } from "@/lib/format";

const SHIPPING_FREE_FROM = 2_000_000;
const SHIPPING_FEE = 30_000;

export default function CartPage() {
  const { items, loaded, total, updateQty, removeItem } = useCart();
  const shipping = total >= SHIPPING_FREE_FROM || total === 0 ? 0 : SHIPPING_FEE;

  if (!loaded) return <p className="p-10 text-center">Đang tải...</p>;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-6xl">🛒</p>
        <h1 className="mt-4 text-2xl font-bold">Giỏ hàng đang trống</h1>
        <Link href="/products" className="btn-primary mt-6">
          Tiếp tục mua sắm
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Giỏ hàng</h1>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {items.map((item) => (
            <div key={item.id} className="card flex gap-4 p-4">
              <Link
                href={`/products/${item.id}`}
                className="h-24 w-32 shrink-0 overflow-hidden rounded-xl border-2 border-white"
              >
                <ProductImage product={item} />
              </Link>
              <div className="flex flex-1 flex-col">
                <Link href={`/products/${item.id}`} className="font-semibold hover:text-brand">
                  {item.name}
                </Link>
                <p className="font-bold text-price">{formatPrice(item.price)}</p>
                <div className="mt-auto flex items-center justify-between gap-2">
                  <div className="flex items-center rounded-lg border-2 border-gray-200 bg-white">
                    <button
                      onClick={() => updateQty(item.id, item.qty - 1)}
                      className="px-3 py-1 font-bold hover:text-brand"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-semibold">{item.qty}</span>
                    <button
                      onClick={() => updateQty(item.id, item.qty + 1)}
                      className="px-3 py-1 font-bold hover:text-brand"
                    >
                      +
                    </button>
                  </div>
                  <button
                    onClick={() => removeItem(item.id)}
                    className="text-sm font-semibold text-brand-dark hover:underline"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        <aside className="card h-fit space-y-3 p-6">
          <h2 className="text-xl font-bold">Tóm tắt đơn hàng</h2>
          <Row label="Tạm tính" value={formatPrice(total)} />
          <Row label="Phí vận chuyển" value={shipping ? formatPrice(shipping) : "Miễn phí"} />
          <div className="border-t-2 border-gray-100 pt-3">
            <Row label="Tổng cộng" value={formatPrice(total + shipping)} strong />
          </div>
          {shipping > 0 && (
            <p className="muted text-xs">
              Miễn phí vận chuyển cho đơn từ {formatPrice(SHIPPING_FREE_FROM)}.
            </p>
          )}
          <Link href="/checkout" className="btn-primary w-full">
            Tiến hành đặt hàng
          </Link>
        </aside>
      </div>
    </div>
  );
}

function Row({ label, value, strong }) {
  return (
    <div className={`flex justify-between ${strong ? "text-lg font-extrabold" : ""}`}>
      <span>{label}</span>
      <span className={strong ? "text-price" : ""}>{value}</span>
    </div>
  );
}
