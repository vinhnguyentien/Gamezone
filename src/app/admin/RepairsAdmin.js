"use client";

// Tab "Sửa chữa" của quản trị viên / nhân viên: xem yêu cầu sửa chữa/bảo hành, ảnh/video khách gửi,
// xác nhận lịch, báo giá và nhắn cho khách (khách nhận thông báo + email).
import { useCallback, useEffect, useState } from "react";
import { getAllRepairs, updateRepairRequest } from "@/lib/repairs";
import { REPAIR_STATUS } from "@/lib/repair";
import { ROLE_LABEL } from "@/lib/roles";
import { RepairCard } from "@/app/ho-tro-sua-chua/RepairCenter";

export default function RepairsAdmin() {
  const [list, setList] = useState(null);
  const [filter, setFilter] = useState("open");
  const [error, setError] = useState("");
  const load = useCallback(() => getAllRepairs().then(setList).catch((e) => setError(e.message)), []);
  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <p className="card p-4 text-brand-dark">
        Lỗi: {error.includes("permission") ? "Chưa có quyền đọc – hãy dán firestore.rules mới vào Firebase Console." : error}
      </p>
    );
  }
  if (!list) return <p>Đang tải...</p>;

  const shown = list.filter((r) =>
    filter === "all" ? true : filter === "open" ? !["done", "cancelled"].includes(r.status) : r.status === filter
  );
  const counts = (k) => list.filter((r) => r.status === k).length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[["open", "Đang xử lý"], ...Object.entries(REPAIR_STATUS).map(([k, s]) => [k, `${s.label} (${counts(k)})`]), ["all", "Tất cả"]].map(
          ([k, label]) => (
            <button key={k} onClick={() => setFilter(k)} className={filter === k ? "btn-primary text-sm" : "btn-outline text-sm"}>
              {label}
            </button>
          )
        )}
      </div>
      {shown.length === 0 ? (
        <p className="card p-6 text-center">Không có yêu cầu.</p>
      ) : (
        shown.map((r) => (
          <RepairCard key={r.id} repair={r} showContact>
            <RepairEditor repair={r} onSaved={load} />
          </RepairCard>
        ))
      )}
    </div>
  );
}

function RepairEditor({ repair, onSaved }) {
  const [status, setStatus] = useState(repair.status);
  const [quote, setQuote] = useState(repair.quote ?? "");
  const [note, setNote] = useState(repair.staffNote ?? "");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");

  async function save() {
    setBusy(true);
    setMsg("");
    try {
      await updateRepairRequest(repair.id, { status, quote: quote === "" ? null : Number(quote), staffNote: note });
      setMsg("✓ Đã lưu và báo cho khách");
      await onSaved();
    } catch (err) {
      setMsg(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex w-full flex-wrap items-end gap-2 text-sm">
      <label>
        <span className="block text-xs font-semibold">Trạng thái</span>
        <select value={status} onChange={(e) => setStatus(e.target.value)} className="input w-auto">
          {Object.entries(REPAIR_STATUS).map(([k, s]) => (
            <option key={k} value={k}>
              {s.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        <span className="block text-xs font-semibold">Báo giá sửa (đ)</span>
        <input type="number" min={0} step={10000} value={quote} onChange={(e) => setQuote(e.target.value)} className="input w-36" placeholder="Chưa báo" />
      </label>
      <label className="min-w-48 flex-1">
        <span className="block text-xs font-semibold">Lời nhắn cho khách</span>
        <input value={note} maxLength={500} onChange={(e) => setNote(e.target.value)} className="input" placeholder="Ví dụ: Đã xác nhận, kỹ thuật viên Nam sẽ đến lúc 9h" />
      </label>
      <button onClick={save} disabled={busy} className="btn-primary">
        {busy ? "Đang lưu..." : "Lưu"}
      </button>
      {repair.updatedBy && (
        <p className="muted w-full text-xs">
          Cập nhật gần nhất bởi <b>{repair.updatedBy.name}</b> ({ROLE_LABEL[repair.updatedBy.role] ?? repair.updatedBy.role}) lúc{" "}
          {new Date(repair.updatedBy.at).toLocaleString("vi-VN")}
        </p>
      )}
      {msg && <p className="w-full text-right text-xs">{msg}</p>}
    </div>
  );
}
