"use client";

import { useState } from "react";
import Breadcrumb from "@/components/Breadcrumb";
import { SHOWROOMS, mapEmbedUrl, mapLink } from "@/lib/showrooms";

export default function ShowroomPage() {
  const cities = [...new Set(SHOWROOMS.map((s) => s.city))];
  const [city, setCity] = useState("all");
  const [q, setQ] = useState("");
  const list = SHOWROOMS.filter(
    (s) => (city === "all" || s.city === city) && `${s.name} ${s.address}`.toLowerCase().includes(q.trim().toLowerCase())
  );
  const [active, setActive] = useState(SHOWROOMS[0].id);
  const current = SHOWROOMS.find((s) => s.id === active) ?? SHOWROOMS[0];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: "Hệ thống showroom" }]} />
      <h1 className="mt-3 text-3xl font-extrabold">📍 Hệ thống showroom</h1>
      <p className="muted mt-1">Địa chỉ minh họa cho đồ án thực tập – cửa hàng không có thật.</p>

      <div className="mt-6 grid gap-4 lg:grid-cols-[380px_1fr]">
        <div className="space-y-3">
          <div className="card space-y-2 p-4">
            <label className="label" htmlFor="find">Tìm chi nhánh</label>
            <input id="find" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nhập quận, thành phố..." className="input" />
            <div className="flex flex-wrap gap-2">
              {["all", ...cities].map((c) => (
                <button key={c} onClick={() => setCity(c)} className={city === c ? "btn-primary px-3 py-1 text-xs" : "btn-outline px-3 py-1 text-xs"}>
                  {c === "all" ? "Tất cả" : c}
                </button>
              ))}
            </div>
          </div>
          <ul className="card divide-y divide-gray-100">
            {list.length === 0 && <li className="muted p-4 text-sm">Không có showroom phù hợp.</li>}
            {list.map((s) => (
              <li key={s.id}>
                <button onClick={() => setActive(s.id)} className={`w-full px-5 py-3 text-left ${active === s.id ? "bg-brand-soft" : "hover:bg-gray-50"}`}>
                  <p className={`font-bold ${active === s.id ? "text-brand" : ""}`}>{s.name}</p>
                  <p className="muted text-sm">{s.address}</p>
                  <p className="muted text-xs">🕘 {s.hours} · ☎ {s.phone}</p>
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div className="card overflow-hidden">
          <iframe key={current.id} title={`Bản đồ ${current.name}`} src={mapEmbedUrl(current)} loading="lazy" className="h-[460px] w-full border-0" />
          <div className="flex items-center justify-between p-4">
            <p className="font-semibold">{current.name}</p>
            <a href={mapLink(current)} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-brand hover:underline">
              Mở bản đồ lớn ↗
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
