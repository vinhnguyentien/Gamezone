import { formatDate, formatPrice, ORDER_STATUS, PAYMENT_METHODS } from "@/lib/format";

export default function OrderCard({ order, children }) {
  const status = ORDER_STATUS[order.status] ?? ORDER_STATUS.pending;
  return (
    <div className="card p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="font-bold">Đơn #{order.id}</p>
          <p className="muted text-xs">{formatDate(order.createdAt)}</p>
        </div>
        <span className={`rounded-full border-2 border-white px-3 py-1 text-xs font-bold ${status.color}`}>
          {status.label}
        </span>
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
          <p>{PAYMENT_METHODS[order.paymentMethod]}</p>
        </div>
        <p className="text-lg font-extrabold text-price">{formatPrice(order.total)}</p>
      </div>
      {children}
    </div>
  );
}
