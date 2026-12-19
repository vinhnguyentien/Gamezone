"use client";

import { useEffect, useState } from "react";
import { loadRepairMedia } from "@/lib/repairs";

/** Nút "Xem ảnh/video" của một yêu cầu sửa chữa (chủ yêu cầu và quản trị viên). */
export default function RepairMedia({ repair }) {
  const [items, setItems] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const count = repair.media?.length ?? 0;

  // Giải phóng bộ nhớ của các đường dẫn blob: khi đóng
  useEffect(() => () => items?.forEach((i) => i.url && URL.revokeObjectURL(i.url)), [items]);

  if (!count) return null;

  async function open() {
    setBusy(true);
    setError("");
    try {
      setItems(await loadRepairMedia(repair));
    } catch (err) {
      setError(err.message.includes("permission") ? "Không có quyền xem file này." : err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!items) {
    return (
      <div>
        <button type="button" onClick={open} disabled={busy} className="text-sm font-semibold text-brand hover:underline">
          {busy ? "Đang tải..." : `📎 Xem ${count} ảnh/video đính kèm`}
        </button>
        {error && <p className="text-xs text-brand-dark">{error}</p>}
      </div>
    );
  }

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {items.map((m, idx) =>
          !m.url ? (
            <p key={idx} className="grid aspect-video place-items-center rounded-lg bg-gray-100 p-2 text-center text-xs text-gray-500">
              File chưa tải lên xong
            </p>
          ) : m.kind === "image" ? (
            <a key={idx} href={m.url} target="_blank" rel="noreferrer">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={m.url} alt={`Ảnh ${idx + 1}`} className="aspect-video w-full rounded-lg bg-gray-100 object-cover" />
            </a>
          ) : (
            <video key={idx} src={m.url} controls playsInline className="aspect-video w-full rounded-lg bg-black" />
          )
        )}
      </div>
      {items.some((m) => m.url && !m.complete) && <p className="mt-1 text-xs text-amber-700">Một số file tải lên chưa trọn vẹn.</p>}
      <button type="button" onClick={() => setItems(null)} className="mt-1 text-xs text-gray-500 hover:underline">
        Ẩn ảnh/video
      </button>
    </div>
  );
}
