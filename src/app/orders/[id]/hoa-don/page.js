"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { getOrder } from "@/lib/store";
import { formatDate, formatPrice, ORDER_STATUS, PAYMENT_METHODS, PAYMENT_STATUS } from "@/lib/format";
import { amountInWords, invoiceNumber } from "@/lib/invoice";
import { CONTACT } from "@/lib/contact";
import { SITE_NAME, SITE_URL } from "@/lib/site";

// Hóa đơn bán hàng của một đơn. Chỉ chủ đơn hoặc quản trị viên / nhân viên xem được (luật Firestore kiểm tra).
// Nút "In / Lưu PDF" dùng hộp thoại in của trình duyệt; khi in chỉ còn phần hóa đơn (xem globals.css).
export default function InvoicePage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <Invoice />
    </Suspense>
  );
}

function Invoice() {
  const { id } = useParams();
  const router = useRouter();
  const { user, loading, isTeam } = useAuth();
  const [order, setOrder] = useState(undefined); // undefined = đang tải, null = không có / không có quyền

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace(`/login?next=${encodeURIComponent(`/orders/${id}/hoa-don`)}`);
      return;
    }
    getOrder(String(id)).then(setOrder);
  }, [loading, user, id, router]);

  if (order === undefined) return <p className="p-10 text-center">Đang tải...</p>;
  if (!order) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <p className="card p-8">Không tìm thấy hóa đơn, hoặc bạn không có quyền xem đơn này.</p>
        <Link href="/orders" className="btn-outline mt-4">
          ← Về đơn hàng của tôi
        </Link>
      </div>
    );
  }

  const status = ORDER_STATUS[order.status] ?? ORDER_STATUS.pending;
  const pay = PAYMENT_STATUS[order.paymentStatus] ?? PAYMENT_STATUS.unpaid;
  const subtotal = order.subtotal ?? order.items.reduce((s, i) => s + i.price * i.qty, 0);
  const shipping = order.shipping ?? 0;
  const cancelled = order.status === "cancelled";

  return (
    <div className="mx-auto max-w-3xl px-4 py-8">
      <div className="no-print mb-4 flex flex-wrap items-center justify-between gap-2">
        <Link href={isTeam && order.userId !== user.uid ? "/admin?tab=orders" : `/orders#don-${order.id}`} className="btn-outline text-sm">
          ← Quay lại
        </Link>
        <button onClick={() => window.print()} className="btn-primary text-sm">
          🖨️ In / Lưu PDF
        </button>
      </div>

      <article className="print-area relative overflow-hidden rounded-2xl border-2 border-gray-200 bg-white p-6 text-sm text-gray-900 sm:p-10">
        {cancelled && (
          <p className="pointer-events-none absolute inset-0 flex rotate-[-20deg] items-center justify-center text-7xl font-black text-red-500/15">
            ĐÃ HỦY
          </p>
        )}

        <header className="flex flex-wrap items-start justify-between gap-4 border-b-2 border-gray-200 pb-5">
          <div>
            <p className="text-2xl font-black text-brand">{SITE_NAME}</p>
            <p className="text-gray-600">PC gaming · Laptop · Máy chơi game · Phụ kiện</p>
            <p className="text-gray-600">Hotline: {CONTACT.phoneDisplay}</p>
            <p className="text-gray-600">Email: {CONTACT.email}</p>
            <p className="text-gray-600">{SITE_URL.replace(/^https?:\/\//, "")}</p>
          </div>
          <div className="text-right">
            <h1 className="text-2xl font-extrabold uppercase">Hóa đơn bán hàng</h1>
            <p className="mt-1">
              Số: <b>{invoiceNumber(order)}</b>
            </p>
            <p>Ngày lập: {formatDate(order.createdAt)}</p>
            <p className="text-gray-600">Mã đơn: {order.id}</p>
          </div>
        </header>

        <section className="grid gap-4 border-b-2 border-gray-200 py-5 sm:grid-cols-2">
          <div>
            <p className="font-bold uppercase text-gray-500">Người mua</p>
            <p className="font-semibold">{order.customer?.name}</p>
            <p>SĐT: {order.customer?.phone}</p>
            {order.email && <p>Email: {order.email}</p>}
            <p>Giao đến: {order.customer?.address}</p>
            {order.customer?.note && <p>Ghi chú: {order.customer.note}</p>}
          </div>
          <div>
            <p className="font-bold uppercase text-gray-500">Thanh toán</p>
            <p>{PAYMENT_METHODS[order.paymentMethod] ?? order.paymentMethod}</p>
            <p>
              Tình trạng: <b>{order.paymentMethod === "cod" && order.paymentStatus !== "paid" ? "Thu tiền khi giao hàng" : pay.label}</b>
            </p>
            {order.paidAt && <p>Thanh toán lúc: {formatDate(order.paidAt)}</p>}
            {order.vnpayTransactionNo && <p>Mã giao dịch VNPay: {order.vnpayTransactionNo}</p>}
            {order.payCode && <p>Nội dung chuyển khoản: {order.payCode}</p>}
            {order.bankReference && <p>Mã giao dịch ngân hàng: {order.bankReference}</p>}
            <p>
              Trạng thái đơn: <b>{status.label}</b>
            </p>
          </div>
        </section>

        <table className="mt-5 w-full border-collapse">
          <thead>
            <tr className="border-b-2 border-gray-300 text-left text-xs uppercase text-gray-500">
              <th className="py-2 pr-2">#</th>
              <th className="py-2 pr-2">Sản phẩm</th>
              <th className="py-2 pr-2">Bảo hành</th>
              <th className="py-2 pr-2 text-right">SL</th>
              <th className="py-2 pr-2 text-right">Đơn giá</th>
              <th className="py-2 text-right">Thành tiền</th>
            </tr>
          </thead>
          <tbody>
            {order.items.map((i, idx) => (
              <tr key={`${i.id}-${idx}`} className="border-b border-gray-100 align-top">
                <td className="py-2 pr-2">{idx + 1}</td>
                <td className="py-2 pr-2">
                  {i.name}
                  {i.bundleOf && <span className="block text-xs text-gray-500">Mua kèm ưu đãi</span>}
                </td>
                <td className="py-2 pr-2 whitespace-nowrap">{i.warranty ?? "—"}</td>
                <td className="py-2 pr-2 text-right">{i.qty}</td>
                <td className="py-2 pr-2 text-right whitespace-nowrap">{formatPrice(i.price)}</td>
                <td className="py-2 text-right whitespace-nowrap">{formatPrice(i.price * i.qty)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="mt-4 ml-auto w-full max-w-xs space-y-1">
          <p className="flex justify-between">
            <span>Tạm tính</span>
            <span>{formatPrice(subtotal)}</span>
          </p>
          <p className="flex justify-between">
            <span>Phí vận chuyển</span>
            <span>{shipping > 0 ? formatPrice(shipping) : "Miễn phí"}</span>
          </p>
          <p className="flex justify-between border-t-2 border-gray-300 pt-2 text-base font-extrabold">
            <span>Tổng cộng</span>
            <span className="text-price">{formatPrice(order.total)}</span>
          </p>
        </div>
        <p className="mt-3 italic">Bằng chữ: {amountInWords(order.total)}.</p>

        <footer className="mt-8 border-t-2 border-gray-200 pt-4 text-xs text-gray-500">
          <p>Giá đã bao gồm khuyến mãi tại thời điểm đặt hàng. Vui lòng giữ hóa đơn này để được bảo hành.</p>
          <p>
            Đây là hóa đơn bán hàng do website tạo tự động, không phải hóa đơn giá trị gia tăng (VAT). Cần hóa đơn VAT, vui
            lòng liên hệ hotline {CONTACT.phoneDisplay}.
          </p>
          <p className="mt-2 text-center font-semibold text-gray-700">Cảm ơn quý khách đã mua hàng!</p>
        </footer>
      </article>
    </div>
  );
}
