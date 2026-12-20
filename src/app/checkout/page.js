"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import VerifyEmailNotice from "@/components/VerifyEmailNotice";
import { useCart } from "@/context/CartContext";
import { CHECKOUT_METHODS, formatPrice, PAYMENT_METHODS } from "@/lib/format";
import { PHONE_RE, shippingFor } from "@/lib/shop";
import { createOrder, createVnpayPayment, getProfile, getServerConfig, resendPurchaseCode, saveProfile } from "@/lib/store";

const OTP_ERRORS = ["otp_required", "otp_invalid", "otp_expired", "otp_cooldown"];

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
  const [remember, setRemember] = useState(true);
  const [vnpayOn, setVnpayOn] = useState(false);
  const [qrOn, setQrOn] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [doneId, setDoneId] = useState(null);
  // Xác nhận đặt hàng bằng mã gửi qua email (máy chủ yêu cầu với tài khoản email + mật khẩu)
  const [otpPrompt, setOtpPrompt] = useState(null);
  const [otp, setOtp] = useState("");
  const [resendMsg, setResendMsg] = useState("");
  const [resending, setResending] = useState(false);

  // Phải đăng nhập mới đặt hàng được
  useEffect(() => {
    if (!loading && !user) router.replace("/login?next=/checkout");
  }, [loading, user, router]);

  // Tự điền SĐT, địa chỉ đã lưu; kiểm tra máy chủ có bật VNPay không
  useEffect(() => {
    if (!user) return;
    getProfile(user.uid)
      .then((p) => setForm((f) => ({ ...f, phone: f.phone || p.phone || "", address: f.address || p.address || "" })))
      .catch(() => {});
    getServerConfig().then((c) => {
      setVnpayOn(Boolean(c.vnpay));
      setQrOn(Boolean(c.qr));
    });
  }, [user]);

  const shipping = shippingFor(total);
  const methods = CHECKOUT_METHODS.filter((k) => (k !== "vnpay" || vnpayOn) && (k !== "qr" || qrOn)).map((k) => [k, PAYMENT_METHODS[k]]);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    if (!PHONE_RE.test(form.phone.trim())) {
      setError("Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.");
      return;
    }
    setSubmitting(true);
    try {
      const customer = {
        name: (form.name ?? user.name).trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),
        note: form.note.trim(),
      };
      const id = await createOrder({
        user,
        items,
        customer,
        paymentMethod: form.paymentMethod,
        otp: otpPrompt ? otp : undefined,
      });
      setOtpPrompt(null);
      if (remember) saveProfile(user.uid, customer).catch(() => {});
      clearCart();
      if (form.paymentMethod === "vnpay") {
        window.location.assign(await createVnpayPayment(id));
        return;
      }
      if (form.paymentMethod === "qr") {
        router.push(`/orders/${id}/thanh-toan`);
        return;
      }
      window.dispatchEvent(new Event("gz-notifications"));
      setDoneId(id);
    } catch (err) {
      if (OTP_ERRORS.includes(err.code)) {
        setOtpPrompt(err.message);
        setResendMsg("");
        if (err.code === "otp_invalid" || err.code === "otp_expired") setOtp("");
      } else {
        setError("Không đặt được hàng: " + err.message);
      }
    } finally {
      setSubmitting(false);
    }
  }

  async function onResend() {
    setResending(true);
    setResendMsg("");
    try {
      setResendMsg(await resendPurchaseCode());
      setOtp("");
    } catch (err) {
      setResendMsg(err.message);
    } finally {
      setResending(false);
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

  if (!user.emailVerified) {
    return (
      <div className="px-4 py-16">
        <VerifyEmailNotice reason="đặt hàng" />
      </div>
    );
  }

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
              <input required maxLength={80} value={form.name ?? user.name} onChange={set("name")} className="input" />
            </div>
            <div>
              <label className="label">Số điện thoại</label>
              <input
                required
                inputMode="numeric"
                maxLength={10}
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
              minLength={10}
              maxLength={250}
              value={form.address}
              onChange={set("address")}
              placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
              className="input"
            />
          </div>
          <div>
            <label className="label">Ghi chú (không bắt buộc)</label>
            <textarea maxLength={500} value={form.note} onChange={set("note")} rows={3} className="input" />
          </div>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="accent-brand" />
            Lưu số điện thoại và địa chỉ cho lần mua sau
          </label>

          <h2 className="pt-2 text-xl font-bold">Phương thức thanh toán</h2>
          <div className="space-y-2">
            {methods.map(([value, label]) => (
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
          {form.paymentMethod === "qr" && (
            <p className="rounded-lg border-2 border-gray-200 bg-gray-50 p-3 text-sm">
              Sau khi đặt hàng, bạn sẽ thấy <b>mã VietQR có sẵn đúng số tiền và mã đơn</b>. Quét bằng app ngân hàng bất kỳ, đơn được
              xác nhận tự động sau khi tiền vào tài khoản cửa hàng. Đây là <b>tiền thật</b>, mã có hiệu lực 28 phút.
            </p>
          )}
          {form.paymentMethod === "vnpay" && (
            <p className="rounded-lg border-2 border-gray-200 bg-gray-50 p-3 text-sm">
              Bạn sẽ được chuyển sang cổng <b>VNPay (môi trường thử nghiệm)</b> để thanh toán bằng thẻ test, không
              mất tiền thật.
            </p>
          )}
        </div>

        <aside className="card h-fit space-y-3 p-6">
          <h2 className="text-xl font-bold">Đơn hàng ({items.length} sản phẩm)</h2>
          <ul className="space-y-2 text-sm">
            {items.map((i) => (
              <li key={i.key} className="flex justify-between gap-2">
                <span>
                  {i.name} <b>×{i.qty}</b>
                  {i.with && <span className="block text-xs text-green-700">Mua kèm giá ưu đãi</span>}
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
          <p className="muted text-xs">Giá cuối cùng được máy chủ kiểm tra lại khi đặt hàng.</p>
          {otpPrompt && (
            <div className="space-y-2 rounded-lg border-2 border-brand bg-white p-3 text-sm">
              <p className="font-semibold">🔒 Xác nhận đặt hàng</p>
              <p>{otpPrompt}</p>
              <input
                required
                autoFocus
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="Mã 6 số"
                aria-label="Mã xác nhận 6 số"
                className="input text-center text-lg font-bold tracking-[0.5em]"
              />
              <div className="flex items-center justify-between gap-2">
                <button type="button" onClick={onResend} disabled={resending} className="font-semibold text-brand underline">
                  {resending ? "Đang gửi..." : "Gửi lại mã"}
                </button>
                <span className="muted text-xs">Xác nhận 1 lần, mua tiếp trong 1 giờ không cần mã</span>
              </div>
              {resendMsg && <p className="muted text-xs">{resendMsg}</p>}
            </div>
          )}
          {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}
          <button disabled={submitting} className="btn-primary w-full">
            {submitting
              ? "Đang xử lý..."
              : otpPrompt
                ? "Xác nhận và đặt hàng"
                : form.paymentMethod === "vnpay" || form.paymentMethod === "qr"
                  ? "Đặt hàng và thanh toán"
                  : "Đặt hàng"}
          </button>
        </aside>
      </form>
    </div>
  );
}
