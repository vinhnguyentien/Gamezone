"use client";

import { useEffect, useState } from "react";

const two = (n) => String(n).padStart(2, "0");

/** Đồng hồ đếm ngược dd : hh : mm : ss tới mốc thời gian `to` (ms). Hết giờ thì gọi onEnd. */
export default function CountdownTimer({ to, onEnd, compact = false, className = "" }) {
  const [now, setNow] = useState(null); // null khi chưa chạy ở trình duyệt (tránh lệch giờ server)

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, []);

  const left = now === null ? null : Math.max(0, to - now);
  useEffect(() => {
    if (left === 0) onEnd?.();
  }, [left === 0]); // eslint-disable-line react-hooks/exhaustive-deps

  if (left === null) return <span className={className}>&nbsp;</span>;
  const s = Math.floor(left / 1000);
  const parts = [
    [Math.floor(s / 86400), "ngày"],
    [Math.floor((s % 86400) / 3600), "giờ"],
    [Math.floor((s % 3600) / 60), "phút"],
    [s % 60, "giây"],
  ];
  const label = `Còn ${parts.map(([v, u]) => `${v} ${u}`).join(" ")}`;

  if (compact) {
    return (
      <span className={`font-mono font-bold tabular-nums ${className}`} aria-label={label}>
        {parts[0][0] > 0 && `${parts[0][0]}d `}
        {two(parts[1][0])}:{two(parts[2][0])}:{two(parts[3][0])}
      </span>
    );
  }
  return (
    <span className={`inline-flex items-center gap-1 ${className}`} aria-label={label} role="timer">
      {parts.map(([v, u], i) => (
        <span key={u} className="inline-flex items-center gap-1">
          <span className="min-w-9 rounded-lg bg-ink px-1.5 py-1 text-center font-mono text-sm font-bold tabular-nums text-white">
            {two(v)}
          </span>
          {i < 3 && <span className="font-bold text-ink">:</span>}
        </span>
      ))}
    </span>
  );
}
