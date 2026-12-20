"use client";

import { useEffect, useMemo, useState } from "react";
import { formatPrice, ORDER_STATUS } from "@/lib/format";
import { getAllOrders } from "@/lib/store";

const MONTHS = 6;

function monthKey(ts) {
  const d = new Date(ts);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function lastMonths(n) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => {
    const d = new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 1);
    return { key: monthKey(d.getTime()), label: `T${d.getMonth() + 1}/${String(d.getFullYear()).slice(2)}` };
  });
}

/** Mã và tên tháng hiện tại, ví dụ { key: "2026-12", label: "Tháng 12/2026" } */
function currentMonth() {
  const d = new Date();
  return { key: monthKey(d.getTime()), label: `Tháng ${d.getMonth() + 1}/${d.getFullYear()}` };
}

const short = (v) =>
  v >= 1e9 ? `${(v / 1e9).toFixed(1)} tỷ` : v >= 1e6 ? `${Math.round(v / 1e6)} tr` : v > 0 ? `${Math.round(v / 1e3)}k` : "0";

export default function ReportsAdmin() {
  const [orders, setOrders] = useState(null);
  const [error, setError] = useState("");
  const [hover, setHover] = useState(null);
  const [showTable, setShowTable] = useState(false);

  useEffect(() => {
    getAllOrders().then(setOrders).catch((e) => setError(e.message));
  }, []);

  const data = useMemo(() => {
    if (!orders) return null;
    const done = orders.filter((o) => o.status === "done");
    const active = orders.filter((o) => o.status !== "cancelled");
    const months = lastMonths(MONTHS).map((m) => {
      const inMonth = done.filter((o) => monthKey(o.createdAt) === m.key);
      return { ...m, revenue: inMonth.reduce((s, o) => s + o.total, 0), count: inMonth.length };
    });
    const byProduct = new Map();
    for (const o of active) {
      for (const i of o.items) {
        const cur = byProduct.get(i.id) ?? { name: i.name, qty: 0, revenue: 0 };
        cur.qty += i.qty;
        cur.revenue += i.qty * i.price;
        byProduct.set(i.id, cur);
      }
    }
    const revenue = done.reduce((s, o) => s + o.total, 0);
    // Tháng này: đơn đã hoàn thành (doanh thu thật) + tất cả đơn đặt trong tháng chưa hủy (kể cả đang xử lý)
    const cur = currentMonth();
    const placed = active.filter((o) => monthKey(o.createdAt) === cur.key);
    const now = months[months.length - 1];
    const prev = months[months.length - 2];
    return {
      thisMonth: {
        label: cur.label,
        revenue: now.revenue,
        doneCount: now.count,
        placedCount: placed.length,
        placedValue: placed.reduce((s, o) => s + o.total, 0),
        // So với tháng trước (null nếu tháng trước chưa có doanh thu)
        change: prev.revenue > 0 ? Math.round(((now.revenue - prev.revenue) / prev.revenue) * 100) : null,
      },
      months,
      revenue,
      avg: done.length ? revenue / done.length : 0,
      doneCount: done.length,
      byStatus: Object.keys(ORDER_STATUS).map((k) => ({ key: k, count: orders.filter((o) => o.status === k).length })),
      top: [...byProduct.values()].sort((a, b) => b.qty - a.qty).slice(0, 5),
    };
  }, [orders]);

  if (error) return <p className="card p-4 text-brand-dark">Lỗi: {error}</p>;
  if (!data) return <p>Đang tải...</p>;

  const max = Math.max(...data.months.map((m) => m.revenue), 1);
  const best = data.months.reduce((a, b) => (b.revenue > a.revenue ? b : a));

  const tm = data.thisMonth;
  return (
    <div className="space-y-6">
      <section className="card border-2 border-brand/30 p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-lg font-bold">📅 {tm.label}</h2>
          {tm.change !== null && (
            <span className={`text-sm font-semibold ${tm.change >= 0 ? "text-green-700" : "text-brand-dark"}`}>
              {tm.change >= 0 ? "▲" : "▼"} {Math.abs(tm.change)}% so với tháng trước
            </span>
          )}
        </div>
        <div className="mt-3 grid gap-4 sm:grid-cols-3">
          <div>
            <p className="muted text-sm">Đã bán được (đơn hoàn thành)</p>
            <p className="text-3xl font-extrabold text-price">{formatPrice(tm.revenue)}</p>
            <p className="muted text-xs">{tm.doneCount} đơn hoàn thành</p>
          </div>
          <div>
            <p className="muted text-sm">Đơn đặt trong tháng (chưa hủy)</p>
            <p className="text-3xl font-extrabold">{tm.placedCount}</p>
            <p className="muted text-xs">Tổng giá trị {formatPrice(tm.placedValue)}, gồm cả đơn đang xử lý</p>
          </div>
          <div>
            <p className="muted text-sm">Giá trị trung bình / đơn hoàn thành</p>
            <p className="text-3xl font-extrabold">{formatPrice(tm.doneCount ? tm.revenue / tm.doneCount : 0)}</p>
          </div>
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Tile label="Tổng doanh thu từ trước đến nay" value={formatPrice(data.revenue)} />
        <Tile label="Đơn hoàn thành" value={data.doneCount} />
        <Tile label="Giá trị trung bình / đơn" value={formatPrice(data.avg)} />
        <Tile label="Đơn đang chờ xác nhận" value={data.byStatus.find((s) => s.key === "pending")?.count ?? 0} />
      </div>

      <section className="card p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold">Doanh thu {MONTHS} tháng gần nhất</h2>
          <button onClick={() => setShowTable((v) => !v)} className="text-sm font-semibold text-brand hover:underline">
            {showTable ? "Xem biểu đồ" : "Xem dạng bảng"}
          </button>
        </div>
        <p className="muted text-xs">Chỉ tính đơn ở trạng thái “Hoàn thành”, theo tháng đặt hàng.</p>

        {showTable ? (
          <table className="mt-4 w-full text-sm">
            <thead className="border-b-2 border-gray-100 text-left">
              <tr>
                <th className="py-2">Tháng</th>
                <th className="py-2 text-right">Số đơn</th>
                <th className="py-2 text-right">Doanh thu</th>
              </tr>
            </thead>
            <tbody>
              {data.months.map((m) => (
                <tr key={m.key} className="border-b border-gray-100">
                  <td className="py-2">{m.label}</td>
                  <td className="py-2 text-right">{m.count}</td>
                  <td className="py-2 text-right font-semibold">{formatPrice(m.revenue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        ) : (
          <div className="relative mt-4">
            {/* Cột dọc theo tháng, đường kẻ nền mờ, nhãn chỉ ở tháng cao nhất */}
            <div className="flex h-56 items-end gap-3 border-b-2 border-gray-200 px-2">
              {data.months.map((m) => {
                const h = (m.revenue / max) * 100;
                return (
                  <div
                    key={m.key}
                    className="relative flex h-full flex-1 items-end justify-center"
                    onMouseEnter={() => setHover(m.key)}
                    onMouseLeave={() => setHover(null)}
                  >
                    {m.key === best.key && m.revenue > 0 && (
                      <span className="absolute text-xs font-semibold text-ink" style={{ bottom: `calc(${h}% + 4px)` }}>
                        {short(m.revenue)}
                      </span>
                    )}
                    <div
                      className={`w-full max-w-14 rounded-t transition ${hover && hover !== m.key ? "opacity-50" : ""} bg-brand`}
                      style={{ height: `${Math.max(h, m.revenue > 0 ? 2 : 0)}%` }}
                    />
                    {hover === m.key && (
                      <div className="pointer-events-none absolute bottom-full z-10 mb-2 whitespace-nowrap rounded-lg bg-ink px-3 py-2 text-xs text-white shadow-lg">
                        <b>{m.label}</b>
                        <br />
                        Doanh thu: {formatPrice(m.revenue)}
                        <br />
                        Số đơn: {m.count}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <div className="flex gap-3 px-2 pt-2">
              {data.months.map((m) => (
                <span key={m.key} className="muted flex-1 text-center text-xs">
                  {m.label}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      <div className="grid gap-6 lg:grid-cols-2">
        <section className="card p-5">
          <h2 className="text-lg font-bold">Top 5 sản phẩm bán chạy</h2>
          <p className="muted text-xs">Tính trên các đơn chưa hủy.</p>
          {data.top.length === 0 ? (
            <p className="muted mt-4 text-sm">Chưa có dữ liệu.</p>
          ) : (
            <table className="mt-3 w-full text-sm">
              <thead className="border-b-2 border-gray-100 text-left">
                <tr>
                  <th className="py-2">Sản phẩm</th>
                  <th className="py-2 text-right">Đã bán</th>
                  <th className="py-2 text-right">Doanh số</th>
                </tr>
              </thead>
              <tbody>
                {data.top.map((p) => (
                  <tr key={p.name} className="border-b border-gray-100">
                    <td className="py-2 pr-2">{p.name}</td>
                    <td className="py-2 text-right">{p.qty}</td>
                    <td className="py-2 text-right">{formatPrice(p.revenue)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>

        <section className="card p-5">
          <h2 className="text-lg font-bold">Đơn hàng theo trạng thái</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {data.byStatus.map((s) => (
              <li key={s.key} className="flex items-center justify-between">
                <span className={`rounded-full px-3 py-1 text-xs font-bold ${ORDER_STATUS[s.key].color}`}>
                  {ORDER_STATUS[s.key].label}
                </span>
                <b>{s.count}</b>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

function Tile({ label, value }) {
  return (
    <div className="card p-5">
      <p className="muted text-sm">{label}</p>
      <p className="mt-1 text-2xl font-extrabold">{value}</p>
    </div>
  );
}
