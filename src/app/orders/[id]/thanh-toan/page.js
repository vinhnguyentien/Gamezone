"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { doc, onSnapshot } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { useAuth } from "@/context/AuthContext";
import { createQrPayment } from "@/lib/store";
import { formatPrice } from "@/lib/format";

// Trang quét mã VietQR cho đơn chọn "Chuyển khoản QR". Mã QR có sẵn số tiền + mã thanh toán.
// Trang theo dõi đơn theo thời gian thực: SePay báo tiền vào -> máy chủ đánh dấu đã thanh toán -> trang tự chuyển.
export default function QrPaymentPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <QrPayment />
    </Suspense>
  );
}

function QrPayment() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [info, setInfo] = useState(null);
  const [error, setError] = useState("");
  const [order, setOrder] = useState(null);
  const [now, setNow] = useState(() => Date.now());
  const [copied, setCopied] = useState("");

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/orders/${id}/thanh-toan`)}`);
      return;
    }
    createQrPayment(String(id))
      .then(setInfo)
      .catch((err) => setError(err.message));
    return onSnapshot(
      doc(db, "orders", String(id)),
      (snap) => setOrder(snap.exists() ? snap.data() : null),
      () => {}
    );
  }, [loading, user, id, router]);

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const paid = info?.paid || order?.paymentStatus === "paid";
  useEffect(() => {
    if (!paid) return;
    window.dispatchEvent(new Event("gz-notifications"));
    const t = setTimeout(() => router.replace(`/orders?payment=success#don-${id}`), 2500);
    return () => clearTimeout(t);
  }, [paid, id, router]);

  async function copy(text, key) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      setTimeout(() => setCopied(""), 1500);
    } catch {}
  }

  if (paid) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <div className="card p-8">
          <p className="text-6xl">✅</p>
          <h1 className="mt-3 text-2xl font-extrabold">Đã nhận được tiền!</h1>
          <p className="muted mt-2">Cảm ơn bạn. Đơn hàng đã được xác nhận thanh toán, đang chuyển về trang đơn hàng...</p>
        </div>
      </div>
    );
  }
  if (error || order?.status === "cancelled") {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="card p-8">{order?.status === "cancelled" ? "Đơn hàng đã bị hủy (quá hạn thanh toán hoặc đã hủy)." : error}</p>
        <Link href="/orders" className="btn-outline mt-4">
          ← Về đơn hàng của tôi
        </Link>
      </div>
    );
  }
  if (!info) return <p className="p-10 text-center">Đang tạo mã QR...</p>;

  const left = Math.max(0, info.expireAt - now);
  const mm = String(Math.floor(left / 60000)).padStart(2, "0");
  const ss = String(Math.floor((left % 60000) / 1000)).padStart(2, "0");
  const partly = order?.qrPaidAmount > 0 ? order.qrPaidAmount : 0;

  const rows = [
    ["Ngân hàng", info.bank],
    ["Số tài khoản", info.accountNumber, "acc"],
    ...(info.accountName ? [["Chủ tài khoản", info.accountName]] : []),
    ["Số tiền", formatPrice(info.amount), "amount", String(info.amount)],
    ["Nội dung", info.content, "content"],
  ];

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Thanh toán bằng mã QR</h1>
      <p className="muted mt-1">Mở app ngân hàng bất kỳ, chọn Quét QR. Số tiền và nội dung đã được điền sẵn.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[300px_1fr]">
        <div className="card p-4 text-center">
          {left > 0 ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={info.qrUrl} alt={`Mã QR chuyển ${formatPrice(info.amount)}`} className="mx-auto w-full max-w-[280px]" />
          ) : (
            <p className="grid aspect-square place-items-center rounded-xl bg-gray-100 p-6 text-sm">Mã QR đã hết hạn. Đơn sẽ tự hủy.</p>
          )}
          <p className={`mt-3 font-bold ${left < 5 * 60000 ? "text-brand" : ""}`}>⏰ Hết hạn sau {mm}:{ss}</p>
          <p className="mt-2 flex items-center justify-center gap-2 text-sm text-gray-600">
            <span className="h-2 w-2 animate-pulse rounded-full bg-green-500" /> Đang chờ ngân hàng báo tiền vào...
          </p>
        </div>

        <div className="card p-5">
          <h2 className="font-bold">Hoặc chuyển khoản thủ công</h2>
          <dl className="mt-3 space-y-2 text-sm">
            {rows.map(([label, value, key, raw]) => (
              <div key={label} className="flex items-center justify-between gap-2 border-b border-gray-100 pb-2">
                <dt className="muted">{label}</dt>
                <dd className="flex items-center gap-2 text-right font-semibold">
                  <span className={key === "amount" ? "text-lg text-price" : key === "content" ? "text-lg text-brand" : ""}>{value}</span>
                  {key && (
                    <button type="button" onClick={() => copy(raw ?? value, key)} className="rounded-md border border-gray-200 px-2 py-0.5 text-xs hover:border-brand">
                      {copied === key ? "Đã chép" : "Chép"}
                    </button>
                  )}
                </dd>
              </div>
            ))}
          </dl>
          {partly > 0 && (
            <p className="mt-3 rounded-lg bg-amber-100 p-3 text-sm font-semibold text-amber-800">
              Đã nhận {formatPrice(partly)}, còn thiếu {formatPrice(info.amount - partly)}. Vui lòng chuyển thêm với cùng nội dung.
            </p>
          )}
          <ul className="mt-4 list-inside list-disc space-y-1 text-xs text-gray-600">
            <li>
              Giữ nguyên nội dung <b>{info.content}</b> để hệ thống tự nhận ra đơn của bạn.
            </li>
            <li>Chuyển đúng số tiền. Đơn được xác nhận tự động sau vài giây đến 1 phút.</li>
            <li>Kiểm tra tên chủ tài khoản trong app ngân hàng trước khi xác nhận chuyển.</li>
            <li>Có vấn đề? Gọi hotline hoặc nhắn chatbox kèm mã đơn.</li>
          </ul>
          <Link href={`/orders#don-${id}`} className="btn-outline mt-4 text-sm">
            Xem đơn hàng
          </Link>
        </div>
      </div>
    </div>
  );
}
