"use client";

import { useEffect, useMemo, useState } from "react";
import { formatDate, formatPrice } from "@/lib/format";
import { getAllOrders } from "@/lib/store";

/** Danh sách khách hàng, tổng hợp từ các đơn đã đặt. */
export default function CustomersAdmin() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  useEffect(() => {
    getAllOrders().then(setOrders).catch((e) => setError(e.message));
  }, []);

  const customers = useMemo(() => {
    if (!orders) return [];
    const map = new Map();
    for (const o of orders) {
      const c = map.get(o.userId) ?? {
        id: o.userId,
        email: o.email,
        name: o.customer.name,
        phone: o.customer.phone,
        orders: 0,
        spent: 0,
        last: 0,
      };
      c.orders += 1;
      if (o.status === "done") c.spent += o.total;
      if (o.createdAt > c.last) {
        c.last = o.createdAt;
        c.name = o.customer.name;
        c.phone = o.customer.phone;
      }
      map.set(o.userId, c);
    }
    return [...map.values()].sort((a, b) => b.spent - a.spent || b.orders - a.orders);
  }, [orders]);

  if (error) return <p className="card p-4 text-brand-dark">Lỗi: {error}</p>;
  if (!orders) return <p>Đang tải...</p>;

  const term = q.trim().toLowerCase();
  const shown = term
    ? customers.filter((c) => `${c.name} ${c.email} ${c.phone}`.toLowerCase().includes(term))
    : customers;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm theo tên, email, số điện thoại..."
          className="input max-w-sm"
        />
        <span className="muted text-sm">{shown.length} khách hàng đã đặt hàng</span>
      </div>
      <div className="card overflow-x-auto">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="border-b-2 border-gray-100 text-left">
            <tr>
              <th className="p-3">Khách hàng</th>
              <th className="p-3">Số điện thoại</th>
              <th className="p-3 text-right">Số đơn</th>
              <th className="p-3 text-right">Đã mua (hoàn thành)</th>
              <th className="p-3">Đơn gần nhất</th>
            </tr>
          </thead>
          <tbody>
            {shown.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-6 text-center">
                  Chưa có khách hàng nào.
                </td>
              </tr>
            ) : (
              shown.map((c) => (
                <tr key={c.id} className="border-b border-gray-100 last:border-0">
                  <td className="p-3">
                    <p className="font-semibold">{c.name}</p>
                    <p className="muted text-xs">{c.email}</p>
                  </td>
                  <td className="p-3">{c.phone}</td>
                  <td className="p-3 text-right">{c.orders}</td>
                  <td className="p-3 text-right font-semibold">{formatPrice(c.spent)}</td>
                  <td className="p-3">{formatDate(c.last)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
