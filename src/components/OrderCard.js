import Link from "next/link";
import { formatDate, formatPrice, ORDER_STATUS, PAYMENT_METHODS, PAYMENT_STATUS, PREPAID_METHODS } from "@/lib/format";

export default function OrderCard({ order, children }) {
  const status = ORDER_STATUS[order.status] ?? ORDER_STATUS.pending;
  const showPayment = PREPAID_METHODS.includes(order.paymentMethod) || order.paymentStatus === "paid";
  const pay = PAYMENT_STATUS[order.paymentStatus] ?? PAYMENT_STATUS.unpaid;
  return (
    <div id={`don-${order.id}`} className="card scroll-mt-40 p-5 target:ring-2 target:ring-brand">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold">Đơn #{order.id}</p>
          <p className="muted text-xs">{formatDate(order.createdAt)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {showPayment && (
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${pay.color}`}>{pay.label}</span>
          )}
          <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.color}`}>{status.label}</span>
        </div>
      </div>
      <ul className="mt-3 space-y-1 border-t-2 border-gray-100 pt-3 text-sm">
        {order.items.map((i) => (
          <li key={i.id} className="flex justify-between gap-2">
            <span>
              {i.name} <b>×{i.qty}</b>
            </span>
            <span>{formatPrice(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex flex-wrap items-end justify-between gap-2 border-t-2 border-gray-100 pt-3 text-sm">
        <div className="muted">
          <p>
            {order.customer.name} · {order.customer.phone}
          </p>
          <p>{order.customer.address}</p>
          {order.customer.note && <p>Ghi chú: {order.customer.note}</p>}
          <p>{PAYMENT_METHODS[order.paymentMethod]}</p>
          {order.payCode && <p>Nội dung chuyển khoản: {order.payCode}</p>}
          {order.paymentStatus !== "paid" && order.qrPaidAmount > 0 && (
            <p className="font-semibold text-amber-700">
              Đã nhận {formatPrice(order.qrPaidAmount)} qua QR, còn thiếu {formatPrice(order.total - order.qrPaidAmount)}
            </p>
          )}
          {order.cancelReason === "expired" && <p className="text-amber-700">Tự hủy do quá hạn thanh toán</p>}
          {order.needsRefund && <p className="font-semibold text-brand">⚠️ Đã trả tiền sau khi đơn bị hủy – cần hoàn tiền</p>}
        </div>
        <div className="text-right">
          {order.shipping > 0 && <p className="muted text-xs">Gồm phí ship {formatPrice(order.shipping)}</p>}
          <p className="text-lg font-extrabold text-price">{formatPrice(order.total)}</p>
          <Link href={`/orders/${encodeURIComponent(order.id)}/hoa-don`} className="text-xs font-semibold text-brand hover:underline">
            🧾 Xem hóa đơn
          </Link>
        </div>
      </div>
      {children}
    </div>
  );
}
