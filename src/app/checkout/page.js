"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { formatPrice, PAYMENT_METHODS } from "@/lib/format";
import { createOrder } from "@/lib/store";

const SHIPPING_FREE_FROM = 2_000_000;
const SHIPPING_FEE = 30_000;

export default function CheckoutPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const { items, loaded, total, clearCart } = useCart();
  const [form, setForm] = useState({
    name: null, // null = dùng tên của tài khoản đang đăng nhập
    phone: "",
    address: "",
    note: "",
    paymentMethod: "cod",
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState(null);

  // Phải đăng nhập mới đặt hàng được
  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/checkout");
  }, [loading, user, router]);

  const shipping = total >= SHIPPING_FREE_FROM ? 0 : SHIPPING_FEE;

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!/^0\d{9}$/.test(form.phone.trim())) {
      setError("Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.");
      return;
    }
    setSubmitting(true);
    try {
      const id = await createOrder({
        userId: user.uid,
        email: user.email,
        customer: {
          name: (form.name ?? user.name).trim(),
          phone: form.phone.trim(),
          address: form.address.trim(),
          note: form.note.trim(),
        },
        paymentMethod: form.paymentMethod,
        items: items.map(({ id, name, price, qty }) => ({ id, name, price, qty })),
        subtotal: total,
        shipping,
        total: total + shipping,
      });
      clearCart();
      setDoneId(id);
    } catch (err) {
      setError("Không đặt được hàng: " + err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (doneId) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="card p-8">
          <p className="text-6xl">🎉</p>
          <h1 className="mt-4 text-2xl font-extrabold">Đặt hàng thành công!</h1>
          <p className="muted mt-2">
            Mã đơn hàng: <b className="text-ink">{doneId}</b>
          </p>
          <p className="mt-2">Chúng tôi sẽ gọi điện xác nhận trong ít phút.</p>
          <div className="mt-6 flex justify-center gap-3">
            <Link href="/orders" className="btn-primary">
              Xem đơn hàng
            </Link>
            <Link href="/products" className="btn-outline">
              Mua tiếp
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !user || !loaded) return <p className="p-10 text-center">Đang tải...</p>;

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <h1 className="text-2xl font-bold">Giỏ hàng đang trống</h1>
        <Link href="/products" className="btn-primary mt-6">
          Đi mua sắm
        </Link>
      </div>
    );
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Thanh toán</h1>
      <form onSubmit={onSubmit} className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="card space-y-4 p-6 lg:col-span-2">
          <h2 className="text-xl font-bold">Thông tin giao hàng</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label">Họ và tên</label>
              <input required value={form.name ?? user.name} onChange={set("name")} className="input" />
            </div>
            <div>
              <label className="label">Số điện thoại</label>
              <input
                required
                value={form.phone}
                onChange={set("phone")}
                placeholder="09xxxxxxxx"
                className="input"
              />
            </div>
          </div>
          <div>
            <label className="label">Địa chỉ nhận hàng</label>
            <input
              required
              value={form.address}
              onChange={set("address")}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
              className="input"
            />
          </div>
          <div>
            <label className="label">Ghi chú (không bắt buộc)</label>
            <textarea value={form.note} onChange={set("note")} rows={3} className="input" />
          </div>

          <h2 className="pt-2 text-xl font-bold">Phương thức thanh toán</h2>
          <div className="space-y-2">
            {Object.entries(PAYMENT_METHODS).map(([value, label]) => (
              <label
                key={value}
                className={`flex cursor-pointer items-center gap-3 rounded-lg border-2 p-3 ${
                  form.paymentMethod === value ? "border-brand bg-white" : "border-gray-200 bg-white"
                }`}
              >
                <input
                  type="radio"
                  name="paymentMethod"
                  value={value}
                  checked={form.paymentMethod === value}
                  onChange={set("paymentMethod")}
                  className="accent-brand"
                />
                {label}
              </label>
            ))}
          </div>
          {form.paymentMethod === "bank" && (
            <p className="rounded-lg border-2 border-gray-200 bg-gray-50 p-3 text-sm">
              Sau khi đặt hàng, vui lòng chuyển khoản với nội dung là{" "}
              <b>mã đơn hàng</b>. (Thông tin tài khoản do cửa hàng cung cấp.)
            </p>
          )}
        </div>

        <aside className="card h-fit space-y-3 p-6">
          <h2 className="text-xl font-bold">Đơn hàng ({items.length} sản phẩm)</h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span>
                  {i.name} <b>×{i.qty}</b>
                </span>
                <span className="shrink-0">{formatPrice(i.price * i.qty)}</span>
              </li>
            ))}
          </ul>
          <div className="space-y-1 border-t-2 border-gray-100 pt-3 text-sm">
            <div className="flex justify-between">
              <span>Tạm tính</span>
              <span>{formatPrice(total)}</span>
            </div>
            <div className="flex justify-between">
              <span>Vận chuyển</span>
              <span>{shipping ? formatPrice(shipping) : "Miễn phí"}</span>
            </div>
          </div>
          <div className="flex justify-between border-t-2 border-gray-100 pt-3 text-lg font-extrabold">
            <span>Tổng cộng</span>
            <span className="text-price">{formatPrice(total + shipping)}</span>
          </div>
          {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}
          <button disabled={submitting} className="btn-primary w-full">
            {submitting ? "Đang đặt hàng..." : "Đặt hàng"}
          </button>
        </aside>
      </form>
    </div>
  );
}
