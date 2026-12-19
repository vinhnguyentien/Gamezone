"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import VerifyEmailNotice from "@/components/VerifyEmailNotice";
import RepairMedia from "@/components/RepairMedia";
import { isFirebaseEnabled } from "@/lib/firebase";
import { getOrdersByUser, getProfile } from "@/lib/store";
import { createRepairRequest, getMyRepairs, prepareFile, updateRepairRequest, uploadRepairMedia } from "@/lib/repairs";
import { SHOWROOMS } from "@/lib/showrooms";
import { CONTACT } from "@/lib/contact";
import {
  BOOK_DAYS_MAX,
  DEVICE_TYPES,
  ISSUES,
  MAX_IMAGES,
  MAX_VIDEOS,
  MAX_VIDEO_BYTES,
  ONSITE_FEE,
  REPAIR_MODES,
  REPAIR_STATUS,
  TIME_SLOTS,
  estimateRepair,
  vnDate,
  vnd,
} from "@/lib/repair";

const EMPTY = {
  name: "",
  phone: "",
  deviceType: "",
  deviceName: "",
  orderId: "",
  issues: [],
  description: "",
  mode: "store",
  showroomId: SHOWROOMS[0].id,
  address: "",
  date: "",
  slot: "",
};

export default function RepairCenter() {
  const { user, loading } = useAuth();

  if (loading) return <p className="p-10 text-center">Đang tải...</p>;
  if (!isFirebaseEnabled) {
    return <p className="card mt-6 p-6">Chức năng này cần kết nối Firebase (không chạy ở chế độ demo).</p>;
  }
  if (!user) {
    return (
      <div className="card mt-6 p-8 text-center">
        <p className="text-5xl">🔐</p>
        <p className="mt-3 font-semibold">Đăng nhập để gửi yêu cầu và theo dõi tiến độ sửa chữa.</p>
        <Link href="/login?next=/ho-tro-sua-chua" className="btn-primary mt-4">
          Đăng nhập
        </Link>
        <p className="muted mt-4 text-sm">Cần hỗ trợ gấp? Gọi hotline {CONTACT.phoneDisplay}.</p>
      </div>
    );
  }
  if (!user.emailVerified) {
    return (
      <div className="mt-6">
        <VerifyEmailNotice reason="gửi yêu cầu sửa chữa" />
      </div>
    );
  }
  return <Center user={user} />;
}

function Center({ user }) {
  const [repairs, setRepairs] = useState(null);
  const load = useCallback(() => getMyRepairs(user.uid).then(setRepairs).catch(() => setRepairs([])), [user]);
  useEffect(() => {
    load();
  }, [load]);

  // Mở từ thông báo (/ho-tro-sua-chua#yc-xxx): cuộn tới đúng yêu cầu
  useEffect(() => {
    if (repairs && window.location.hash) document.getElementById(window.location.hash.slice(1))?.scrollIntoView({ block: "start" });
  }, [repairs]);

  return (
    <>
      <RepairForm user={user} onCreated={load} />
      <MyRepairs repairs={repairs} reload={load} />
    </>
  );
}

/* ===================== FORM GỬI YÊU CẦU ===================== */

function RepairForm({ user, onCreated }) {
  const [form, setForm] = useState(EMPTY);
  const [files, setFiles] = useState([]); // { blob, type, size, kind, name, preview }
  const [orders, setOrders] = useState([]);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(null);
  const [msg, setMsg] = useState(null);
  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  // Điền sẵn tên, SĐT, địa chỉ từ hồ sơ; lấy sản phẩm đã mua để chọn nhanh
  useEffect(() => {
    getProfile(user.uid)
      .then((p) =>
        setForm((f) => ({
          ...f,
          name: f.name || (user.name.includes("@") ? "" : user.name),
          phone: f.phone || p.phone || "",
          address: f.address || p.address || "",
        }))
      )
      .catch(() => {});
    getOrdersByUser(user.uid)
      .then((list) => setOrders(list.filter((o) => o.status !== "cancelled")))
      .catch(() => {});
  }, [user]);

  useEffect(() => () => files.forEach((f) => URL.revokeObjectURL(f.preview)), [files]);

  const purchased = useMemo(
    () => orders.flatMap((o) => o.items.map((i, idx) => ({ key: `${o.id}|${idx}`, orderId: o.id, name: i.name, warranty: i.warranty, at: o.createdAt }))),
    [orders]
  );
  const estimate = estimateRepair(form.issues, form.mode);

  function toggleIssue(id) {
    set("issues", form.issues.includes(id) ? form.issues.filter((x) => x !== id) : [...form.issues, id]);
  }

  function pickPurchased(key) {
    const item = purchased.find((p) => p.key === key);
    setForm((f) => ({ ...f, orderId: item?.orderId ?? "", deviceName: item ? item.name : f.deviceName }));
  }

  async function addFiles(list) {
    setMsg(null);
    const next = [...files];
    for (const file of list) {
      try {
        const prepared = await prepareFile(file);
        const count = next.filter((f) => f.kind === prepared.kind).length;
        if (prepared.kind === "image" && count >= MAX_IMAGES) throw new Error(`Tối đa ${MAX_IMAGES} ảnh.`);
        if (prepared.kind === "video" && count >= MAX_VIDEOS) throw new Error(`Tối đa ${MAX_VIDEOS} video.`);
        next.push({ ...prepared, preview: URL.createObjectURL(prepared.blob) });
      } catch (err) {
        setMsg({ ok: false, text: err.message });
      }
    }
    setFiles(next);
  }

  function removeFile(idx) {
    URL.revokeObjectURL(files[idx].preview);
    setFiles(files.filter((_, i) => i !== idx));
  }

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setMsg(null);
    let id = null;
    try {
      id = await createRepairRequest({
        contact: { name: form.name, phone: form.phone },
        device: { type: form.deviceType, name: form.deviceName, orderId: form.orderId },
        issues: form.issues,
        description: form.description,
        mode: form.mode,
        showroomId: form.showroomId,
        address: form.address,
        date: form.date,
        slot: form.slot,
        media: files.map((f) => ({ type: f.type, size: f.size })),
      });
      if (files.length) {
        setProgress(0);
        await uploadRepairMedia(id, files, setProgress);
      }
      setMsg({ ok: true, text: "Đã gửi yêu cầu! Nhân viên sẽ gọi điện xác nhận lịch hẹn. Bạn có thể theo dõi tiến độ ở bên dưới." });
      files.forEach((f) => URL.revokeObjectURL(f.preview));
      setFiles([]);
      setForm((f) => ({ ...EMPTY, name: f.name, phone: f.phone, address: f.address }));
      onCreated();
    } catch (err) {
      setMsg({
        ok: false,
        text: id ? `Đã gửi yêu cầu nhưng tải ảnh/video bị lỗi (${err.message}). Nhân viên sẽ liên hệ để bạn gửi lại.` : err.message,
      });
      if (id) onCreated();
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-6 lg:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {/* 1. Thiết bị */}
        <section className="card p-5">
          <h2 className="text-lg font-bold">1. Thiết bị cần hỗ trợ</h2>
          <div className="mt-3 flex flex-wrap gap-2">
            {DEVICE_TYPES.map((d) => (
              <button
                type="button"
                key={d.id}
                onClick={() => set("deviceType", d.id)}
                className={`rounded-xl border-2 px-3 py-2 text-sm font-semibold ${form.deviceType === d.id ? "border-brand bg-brand-soft text-brand" : "border-gray-200 hover:border-brand"}`}
              >
                {d.icon} {d.label}
              </button>
            ))}
          </div>
          {purchased.length > 0 && (
            <label className="mt-4 block text-sm">
              <span className="font-semibold">Sản phẩm đã mua tại cửa hàng (nếu có)</span>
              <select
                className="input mt-1"
                value={purchased.find((p) => p.orderId === form.orderId && p.name === form.deviceName)?.key ?? ""}
                onChange={(e) => pickPurchased(e.target.value)}
              >
                <option value="">— Không chọn —</option>
                {purchased.map((p) => (
                  <option key={p.key} value={p.key}>
                    {p.name} · mua {new Date(p.at).toLocaleDateString("vi-VN")}
                    {p.warranty ? ` · BH ${p.warranty}` : ""}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="mt-4 block text-sm">
            <span className="font-semibold">Tên thiết bị *</span>
            <input
              className="input mt-1"
              required
              maxLength={120}
              placeholder="Ví dụ: PS5 Slim, laptop ASUS TUF F15, tay cầm DualSense..."
              value={form.deviceName}
              onChange={(e) => setForm((f) => ({ ...f, deviceName: e.target.value, orderId: "" }))}
            />
          </label>
        </section>

        {/* 2. Lý do */}
        <section className="card p-5">
          <h2 className="text-lg font-bold">2. Tình trạng / lý do</h2>
          <p className="muted text-sm">Bấm chọn gợi ý (chọn được nhiều) hoặc tự mô tả bên dưới.</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {ISSUES.map((i) => {
              const on = form.issues.includes(i.id);
              return (
                <button
                  type="button"
                  key={i.id}
                  onClick={() => toggleIssue(i.id)}
                  aria-pressed={on}
                  className={`rounded-full border-2 px-3 py-1.5 text-sm ${on ? "border-brand bg-brand text-white" : "border-gray-200 hover:border-brand"}`}
                >
                  {on ? "✓ " : ""}
                  {i.label}
                </button>
              );
            })}
          </div>
          <textarea
            className="input mt-3 min-h-24"
            maxLength={1000}
            placeholder="Mô tả lỗi: xuất hiện khi nào, đã thử cách gì... (ví dụ: máy tự tắt sau 10 phút chơi game, quạt kêu to)"
            value={form.description}
            onChange={(e) => set("description", e.target.value)}
          />

          <div className="mt-4">
            <p className="text-sm font-semibold">Ảnh / video thiết bị hư hỏng</p>
            <p className="muted text-xs">
              Tối đa {MAX_IMAGES} ảnh và {MAX_VIDEOS} video (mỗi video ≤ {MAX_VIDEO_BYTES / 1048576} MB, khoảng 30 giây). Ảnh được tự nén
              cho nhẹ. Chỉ bạn và cửa hàng xem được.
            </p>
            <div className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
              {files.map((f, idx) => (
                <div key={f.preview} className="relative">
                  {f.kind === "image" ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={f.preview} alt={f.name} className="aspect-square w-full rounded-lg object-cover" />
                  ) : (
                    <video src={f.preview} muted playsInline className="aspect-square w-full rounded-lg bg-black object-cover" />
                  )}
                  <span className="absolute bottom-1 left-1 rounded bg-black/60 px-1 text-[10px] text-white">
                    {f.kind === "video" ? "🎬 " : ""}
                    {(f.size / 1048576).toFixed(1)} MB
                  </span>
                  <button
                    type="button"
                    onClick={() => removeFile(idx)}
                    aria-label="Bỏ file"
                    className="absolute right-1 top-1 grid h-6 w-6 place-items-center rounded-full bg-black/60 text-xs text-white"
                  >
                    ✕
                  </button>
                </div>
              ))}
              {files.length < MAX_IMAGES + MAX_VIDEOS && (
                <label className="grid aspect-square cursor-pointer place-items-center rounded-lg border-2 border-dashed border-gray-300 text-center text-xs text-gray-500 hover:border-brand hover:text-brand">
                  <span>
                    📷
                    <br />
                    Thêm ảnh/video
                  </span>
                  <input
                    type="file"
                    accept="image/*,video/mp4,video/webm,video/quicktime"
                    multiple
                    className="hidden"
                    onChange={(e) => {
                      addFiles([...e.target.files]);
                      e.target.value = "";
                    }}
                  />
                </label>
              )}
            </div>
          </div>
        </section>

        {/* 3. Lịch hẹn */}
        <section className="card p-5">
          <h2 className="text-lg font-bold">3. Hình thức & lịch hẹn</h2>
          <div className="mt-3 grid gap-3 sm:grid-cols-2">
            {Object.entries(REPAIR_MODES).map(([key, m]) => (
              <button
                type="button"
                key={key}
                onClick={() => set("mode", key)}
                className={`rounded-xl border-2 p-4 text-left ${form.mode === key ? "border-brand bg-brand-soft" : "border-gray-200 hover:border-brand"}`}
              >
                <p className="font-bold">
                  {m.icon} {m.label}
                </p>
                <p className="muted mt-1 text-xs">
                  {key === "store" ? "Không mất tiền công. Nhận lại máy tại cửa hàng." : "Kỹ thuật viên đến nhà kiểm tra và sửa."}
                </p>
                <p className={`mt-2 text-sm font-bold ${key === "onsite" ? "text-brand" : "text-green-700"}`}>
                  {key === "onsite" ? `Giá sửa + ${vnd(ONSITE_FEE)} tiền công` : "Giá sửa, không phụ phí"}
                </p>
              </button>
            ))}
          </div>

          {form.mode === "store" ? (
            <label className="mt-4 block text-sm">
              <span className="font-semibold">Cửa hàng</span>
              <select className="input mt-1" value={form.showroomId} onChange={(e) => set("showroomId", e.target.value)}>
                {SHOWROOMS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} – {s.address}
                  </option>
                ))}
              </select>
            </label>
          ) : (
            <label className="mt-4 block text-sm">
              <span className="font-semibold">Địa chỉ nhân viên đến *</span>
              <input
                className="input mt-1"
                required
                minLength={10}
                maxLength={250}
                placeholder="Số nhà, đường, phường/xã, quận/huyện, tỉnh/thành"
                value={form.address}
                onChange={(e) => set("address", e.target.value)}
              />
            </label>
          )}

          <div className="mt-4 grid gap-3 sm:grid-cols-[180px_1fr]">
            <label className="block text-sm">
              <span className="font-semibold">Ngày hẹn *</span>
              <input
                type="date"
                className="input mt-1"
                required
                min={vnDate(1)}
                max={vnDate(BOOK_DAYS_MAX)}
                value={form.date}
                onChange={(e) => set("date", e.target.value)}
              />
            </label>
            <div className="text-sm">
              <span className="font-semibold">Khung giờ *</span>
              <div className="mt-1 flex flex-wrap gap-2">
                {TIME_SLOTS.map((s) => (
                  <button
                    type="button"
                    key={s}
                    onClick={() => set("slot", s)}
                    className={`rounded-lg border-2 px-3 py-1.5 ${form.slot === s ? "border-brand bg-brand text-white" : "border-gray-200 hover:border-brand"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <label className="block text-sm">
              <span className="font-semibold">Họ tên *</span>
              <input className="input mt-1" required maxLength={60} value={form.name} onChange={(e) => set("name", e.target.value)} />
            </label>
            <label className="block text-sm">
              <span className="font-semibold">Số điện thoại *</span>
              <input
                className="input mt-1"
                required
                inputMode="numeric"
                pattern="0\d{9}"
                title="10 chữ số, bắt đầu bằng 0"
                value={form.phone}
                onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, 10))}
              />
            </label>
          </div>
        </section>
      </div>

      {/* Cột giá dự kiến */}
      <aside className="h-fit space-y-3 lg:sticky lg:top-40">
        <div className="card p-5">
          <h2 className="text-lg font-bold">💰 Chi phí dự kiến</h2>
          {estimate.lines.length === 0 ? (
            <p className="muted mt-2 text-sm">Chọn lý do ở mục 2 để xem giá tham khảo.</p>
          ) : (
            <ul className="mt-2 space-y-1.5 text-sm">
              {estimate.lines.map((l) => (
                <li key={l.id} className="flex justify-between gap-2">
                  <span>{l.label}</span>
                  <span className="shrink-0 text-right font-semibold">{l.text}</span>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-3 space-y-1 border-t-2 border-gray-100 pt-3 text-sm">
            <p className="flex justify-between">
              <span>Tiền công nhân viên</span>
              <span className="font-semibold">{estimate.fee ? vnd(estimate.fee) : "0đ (mang đến cửa hàng)"}</span>
            </p>
            {estimate.max > 0 && (
              <p className="flex justify-between text-base font-extrabold">
                <span>Tổng dự kiến</span>
                <span className="text-right text-price">
                  {vnd(estimate.min + estimate.fee)} – {vnd(estimate.max + estimate.fee)}
                </span>
              </p>
            )}
          </div>
          <ul className="muted mt-3 list-inside list-disc space-y-1 text-xs">
            {estimate.quoteAfter && estimate.lines.length > 0 && <li>Có hạng mục báo giá sau khi kiểm tra (kiểm tra miễn phí).</li>}
            {form.issues.includes("warranty") && <li>* Miễn phí nếu còn hạn bảo hành và lỗi do nhà sản xuất.</li>}
            {form.issues.includes("upgrade") && <li>Nâng cấp: giá trên là tiền công, chưa gồm linh kiện.</li>}
            <li>Giá tham khảo. Cửa hàng báo giá chính xác và chỉ sửa khi bạn đồng ý.</li>
          </ul>
        </div>

        {msg && <p className={`rounded-xl p-3 text-sm font-semibold ${msg.ok ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>{msg.text}</p>}
        {progress !== null && (
          <div>
            <p className="text-xs">Đang tải ảnh/video... {Math.round(progress * 100)}%</p>
            <div className="mt-1 h-2 overflow-hidden rounded-full bg-gray-200">
              <div className="h-full bg-brand transition-all" style={{ width: `${progress * 100}%` }} />
            </div>
          </div>
        )}
        <button
          type="submit"
          disabled={busy || !form.deviceType || !form.slot || (form.issues.length === 0 && form.description.trim().length < 10)}
          className="btn-primary w-full py-3"
        >
          {busy ? "Đang gửi..." : "Gửi yêu cầu hỗ trợ"}
        </button>
        <p className="muted text-center text-xs">
          {!form.deviceType
            ? "Chọn loại thiết bị ở mục 1."
            : form.issues.length === 0 && form.description.trim().length < 10
              ? "Chọn lý do hoặc mô tả lỗi ở mục 2."
              : !form.slot
                ? "Chọn khung giờ hẹn ở mục 3."
                : `Cần gấp? Gọi ${CONTACT.phoneDisplay}`}
        </p>
      </aside>
    </form>
  );
}

/* ===================== YÊU CẦU CỦA TÔI ===================== */

function MyRepairs({ repairs, reload }) {
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");

  async function cancel(r) {
    if (!confirm(`Hủy yêu cầu sửa "${r.device.name}"?`)) return;
    setBusy(r.id);
    setError("");
    try {
      await updateRepairRequest(r.id, { status: "cancelled" });
      await reload();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  return (
    <section className="mt-10">
      <h2 className="text-2xl font-extrabold">Yêu cầu của tôi</h2>
      {error && <p className="mt-3 rounded-xl bg-red-100 p-3 text-sm font-semibold text-red-800">{error}</p>}
      {repairs === null ? (
        <p className="mt-3">Đang tải...</p>
      ) : repairs.length === 0 ? (
        <p className="card mt-3 p-6 text-center text-sm">Bạn chưa gửi yêu cầu nào.</p>
      ) : (
        <div className="mt-3 space-y-3">
          {repairs.map((r) => (
            <RepairCard key={r.id} repair={r}>
              {r.status === "new" && (
                <button disabled={busy === r.id} onClick={() => cancel(r)} className="btn-outline text-sm">
                  Hủy yêu cầu
                </button>
              )}
            </RepairCard>
          ))}
        </div>
      )}
    </section>
  );
}

/** Thẻ hiển thị một yêu cầu (dùng chung cho khách và trang quản trị). */
export function RepairCard({ repair: r, children, showContact = false }) {
  const status = REPAIR_STATUS[r.status] ?? REPAIR_STATUS.new;
  const device = DEVICE_TYPES.find((d) => d.id === r.device?.type);
  const showroom = SHOWROOMS.find((s) => s.id === r.showroomId);
  const e = r.estimate ?? {};
  return (
    <div id={`yc-${r.id}`} className="card scroll-mt-40 p-5 target:ring-2 target:ring-brand">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-bold">
            {device?.icon} {r.device?.name}
          </p>
          <p className="muted text-xs">
            Mã #{r.id.slice(0, 8).toUpperCase()} · gửi lúc {new Date(r.createdAt).toLocaleString("vi-VN")}
          </p>
        </div>
        <span className={`rounded-full px-3 py-1 text-xs font-bold ${status.color}`}>{status.label}</span>
      </div>

      <div className="mt-3 grid gap-3 border-t-2 border-gray-100 pt-3 text-sm sm:grid-cols-2">
        <div className="space-y-1">
          {r.issueLabels?.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {r.issueLabels.map((l) => (
                <span key={l} className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">
                  {l}
                </span>
              ))}
            </div>
          )}
          {r.description && <p className="whitespace-pre-line">{r.description}</p>}
          {r.device?.orderId && (
            <Link href={`/orders/${r.device.orderId}/hoa-don`} className="text-xs text-brand hover:underline">
              🧾 Xem hóa đơn mua hàng
            </Link>
          )}
          <RepairMedia repair={r} />
        </div>
        <div className="space-y-1">
          <p>
            {REPAIR_MODES[r.mode]?.icon} <b>{REPAIR_MODES[r.mode]?.label}</b>
          </p>
          <p>
            📅 {r.slot}, {r.date?.split("-").reverse().join("/")}
          </p>
          <p className="muted">{r.mode === "onsite" ? `📍 ${r.address}` : `🏬 ${showroom?.name ?? ""}`}</p>
          {showContact && (
            <p>
              👤 {r.contact?.name} · <a href={`tel:${r.contact?.phone}`} className="font-semibold text-brand">{r.contact?.phone}</a> · {r.email}
            </p>
          )}
          <p>
            Dự kiến:{" "}
            <b>
              {e.max > 0 ? `${vnd(e.min)} – ${vnd(e.max)}` : e.quoteAfter ? "báo giá sau kiểm tra" : "0đ"}
              {e.fee ? ` + ${vnd(e.fee)} tiền công` : ""}
            </b>
          </p>
          {r.quote !== null && r.quote !== undefined && (
            <p className="text-base font-extrabold text-price">
              Báo giá: {vnd(r.quote)}
              {e.fee ? ` + ${vnd(e.fee)} = ${vnd(r.quote + e.fee)}` : ""}
            </p>
          )}
          {r.staffNote && <p className="rounded-lg bg-sky-50 p-2 text-sky-900">💬 Cửa hàng: {r.staffNote}</p>}
        </div>
      </div>
      {children && <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t-2 border-gray-100 pt-3">{children}</div>}
    </div>
  );
}
