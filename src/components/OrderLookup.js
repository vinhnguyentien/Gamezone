"use client";

import { useState } from "react";
import Link from "next/link";
import Breadcrumb from "./Breadcrumb";
import { isFirebaseEnabled } from "@/lib/firebase";
import { formatDate, formatPrice } from "@/lib/format";
import { PHONE_RE } from "@/lib/shop";

const STEPS = ["pending", "shipping", "done"];
const STEP_LABEL = { pending: "Chờ xác nhận", shipping: "Đang giao", done: "Hoàn thành" };

/** Tra cứu đơn hàng (mode="order") hoặc bảo hành (mode="warranty") bằng mã đơn + số điện thoại. */
export default function OrderLookup({ mode }) {
  const warranty = mode === "warranty";
  const [form, setForm] = useState({ orderId: "", phone: "" });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setError("");
    setResult(null);
    if (!PHONE_RE.test(form.phone.trim())) {
      setError("Số điện thoại gồm 10 số, bắt đầu bằng 0.");
      return;
    }
    if (!isFirebaseEnabled) {
      setError("Chế độ demo: hãy đăng nhập và xem ở trang Đơn hàng của tôi.");
      return;
    }
    setBusy(true);
    try {
      const res = await fetch("/api/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: form.orderId.trim(), phone: form.phone.trim() }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || "Không tra cứu được, vui lòng thử lại.");
      setResult({ ...data, checkedAt: Date.now() });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const title = warranty ? "Tra cứu bảo hành" : "Tra cứu đơn hàng";
  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <Breadcrumb items={[{ label: title }]} />
      <h1 className="mt-3 text-3xl font-extrabold">{warranty ? "🛡️" : "📦"} {title}</h1>
      <p className="muted mt-1">
        Nhập mã đơn hàng (trong email/thông báo xác nhận) và số điện thoại đã dùng khi đặt hàng.
        {warranty && " Thời hạn bảo hành tính từ ngày đơn hàng hoàn thành."}
      </p>
      <form onSubmit={submit} className="card mt-6 grid gap-3 p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label className="label" htmlFor="oid">Mã đơn hàng</label>
          <input id="oid" required value={form.orderId} onChange={(e) => setForm({ ...form, orderId: e.target.value })} placeholder="VD: aB3dE5fG7hJ9kL1mN2pQ" className="input" />
        </div>
        <div>
          <label className="label" htmlFor="phone">Số điện thoại</label>
          <input id="phone" required inputMode="tel" maxLength={10} value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="09xxxxxxxx" className="input" />
        </div>
        <button disabled={busy} className="btn-primary">{busy ? "Đang tra..." : "Tra cứu"}</button>
      </form>
      {error && <p className="card mt-4 p-4 font-semibold text-brand-dark" role="alert">{error}</p>}

      {result && (
        <div className="card mt-6 space-y-5 p-6">
          <div className="flex flex-wrap justify-between gap-2">
            <div>
              <p className="font-bold">Đơn #{result.id}</p>
              <p className="muted text-sm">Đặt ngày {formatDate(result.createdAt)} · {result.customer}</p>
            </div>
            <div className="text-right text-sm">
              <p>Trạng thái: <b>{result.status}</b></p>
              <p>Thanh toán: <b>{result.payment}</b></p>
            </div>
          </div>

          {!warranty && result.statusKey !== "cancelled" && (
            <ol className="flex items-center gap-2" aria-label="Tiến trình đơn hàng">
              {STEPS.map((s, i) => {
                const reached = STEPS.indexOf(result.statusKey) >= i;
                return (
                  <li key={s} className="flex flex-1 items-center gap-2">
                    <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${reached ? "bg-brand text-white" : "bg-gray-100 text-gray-400"}`}>{i + 1}</span>
                    <span className={`text-sm ${reached ? "font-semibold" : "text-gray-400"}`}>{STEP_LABEL[s]}</span>
                    {i < STEPS.length - 1 && <span className={`h-0.5 flex-1 ${STEPS.indexOf(result.statusKey) > i ? "bg-brand" : "bg-gray-200"}`} />}
                  </li>
                );
              })}
            </ol>
          )}

          <table className="w-full text-sm">
            <thead className="border-b-2 border-gray-100 text-left">
              <tr>
                <th className="py-2">Sản phẩm</th>
                {warranty ? (
                  <>
                    <th className="py-2">Bảo hành</th>
                    <th className="py-2">Hết hạn</th>
                  </>
                ) : (
                  <th className="py-2 text-right">Thành tiền</th>
                )}
              </tr>
            </thead>
            <tbody>
              {result.items.map((i, idx) => {
                const active = i.warrantyUntil && i.warrantyUntil > result.checkedAt;
                return (
                  <tr key={idx} className="border-b border-gray-100">
                    <td className="py-2">{i.name} ×{i.qty}</td>
                    {warranty ? (
                      <>
                        <td className="py-2">{i.warranty}</td>
                        <td className="py-2">
                          {i.warrantyUntil ? (
                            <span className={active ? "font-semibold text-green-700" : "text-gray-500"}>
                              {formatDate(i.warrantyUntil)} {active ? "(còn bảo hành)" : "(đã hết)"}
                            </span>
                          ) : result.doneAt ? (
                            "—"
                          ) : (
                            <span className="text-gray-500">Tính từ khi nhận hàng</span>
                          )}
                        </td>
                      </>
                    ) : (
                      <td className="py-2 text-right">{formatPrice(i.price * i.qty)}</td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!warranty && <p className="text-right font-extrabold">Tổng: <span className="text-price">{formatPrice(result.total)}</span></p>}
          {warranty && (
            <p className="muted text-sm">
              Cần bảo hành? Mang sản phẩm tới <Link href="/showroom" className="font-semibold text-brand hover:underline">showroom</Link> gần nhất hoặc xem{" "}
              <Link href="/chinh-sach/bao-hanh-sua-chua" className="font-semibold text-brand hover:underline">chính sách bảo hành</Link>.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
