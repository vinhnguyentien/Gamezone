"use client";

// Tab "Nhân viên" (chỉ quản trị viên): cấp quyền nhân viên cho một email, đổi tên hiển thị, khóa / mở khóa, xóa.
// Người được cấp quyền đăng nhập bằng đúng email đó (đã xác minh) là vào được trang nhân viên.
import { useCallback, useEffect, useState } from "react";
import { formatDate } from "@/lib/format";
import { isFirebaseEnabled } from "@/lib/firebase";
import { getStaffList, removeStaffMember, saveStaffMember } from "@/lib/staff";
import { STAFF_NAME_MAX } from "@/lib/roles";

const permissionHint = (msg) =>
  /permission/i.test(msg) ? "Chưa có quyền – hãy dán firestore.rules mới vào Firebase Console > Rules rồi bấm Publish." : msg;

export default function StaffAdmin() {
  const [list, setList] = useState(null);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");
  const [form, setForm] = useState({ email: "", name: "" });
  const [busy, setBusy] = useState(false);
  const [editing, setEditing] = useState(null); // { email, name }

  const load = useCallback(
    () =>
      getStaffList()
        .then((l) => {
          setList(l);
          setError("");
        })
        .catch((e) => setError(permissionHint(e.message))),
    []
  );
  useEffect(() => {
    load();
  }, [load]);

  async function run(fn, done) {
    setBusy(true);
    setMsg("");
    setError("");
    try {
      await fn();
      setMsg(done);
      await load();
    } catch (err) {
      setError(permissionHint(err.message));
    } finally {
      setBusy(false);
    }
  }

  function onAdd(e) {
    e.preventDefault();
    run(async () => {
      const r = await saveStaffMember({ ...form, active: true });
      setForm({ email: "", name: "" });
      return r;
    }, `✓ Đã cấp quyền nhân viên cho ${form.email.trim().toLowerCase()}.`);
  }

  const toggle = (s) =>
    run(
      () => saveStaffMember({ ...s, active: !s.active }, { editing: true }),
      s.active ? `Đã khóa ${s.email}: người này mất quyền nhân viên ngay.` : `Đã mở khóa ${s.email}.`
    );

  const remove = (s) =>
    confirm(`Xóa nhân viên ${s.name} (${s.email})? Người này sẽ mất quyền vào trang nhân viên ngay.`) &&
    run(() => removeStaffMember(s.email), `Đã xóa ${s.email} khỏi danh sách nhân viên.`);

  function saveName(e) {
    e.preventDefault();
    const s = list.find((x) => x.email === editing.email);
    run(async () => {
      await saveStaffMember({ ...s, name: editing.name }, { editing: true });
      setEditing(null);
    }, "✓ Đã đổi tên hiển thị.");
  }

  return (
    <div className="space-y-4">
      <form onSubmit={onAdd} className="card grid gap-3 p-5 md:grid-cols-[1fr_1fr_auto] md:items-end">
        <h2 className="text-lg font-bold md:col-span-3">Cấp quyền nhân viên</h2>
        <div>
          <label className="label">Email đăng nhập của nhân viên</label>
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            placeholder="nhanvien@gmail.com"
            className="input"
            maxLength={100}
          />
        </div>
        <div>
          <label className="label">Tên hiển thị (khách thấy khi chat)</label>
          <input
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            placeholder="Ví dụ: Lan"
            className="input"
            maxLength={STAFF_NAME_MAX}
          />
        </div>
        <button disabled={busy} className="btn-primary">
          {busy ? "Đang lưu..." : "+ Cấp quyền"}
        </button>
        <div className="muted space-y-1 text-xs md:col-span-3">
          <p>
            Nhân viên đăng nhập bằng <b>đúng email này</b> (đăng ký mới nếu chưa có tài khoản, hoặc đăng nhập Google) và{" "}
            <b>xác minh email</b> là vào được trang nhân viên. Khóa hoặc xóa có hiệu lực ngay.
          </p>
          <p>
            Nhân viên được: chat hỗ trợ khách, xử lý đơn (chỉ chuyển bước tiếp theo, hủy đơn chưa thanh toán online), sửa chữa /
            bảo hành, trả lời hỏi đáp sản phẩm, xem báo cáo doanh thu. Nhân viên <b>không</b> được: sửa sản phẩm / giá, xem danh
            sách khách hàng, xóa đánh giá, quản lý nhân viên.
          </p>
          {!isFirebaseEnabled && <p>Chế độ demo: danh sách lưu trong trình duyệt này.</p>}
        </div>
      </form>

      {msg && <p className="rounded-xl bg-green-50 p-3 text-sm font-semibold text-green-800">{msg}</p>}
      {error && <p className="rounded-xl bg-red-50 p-3 text-sm font-semibold text-red-800">{error}</p>}

      <div className="card overflow-x-auto">
        <table className="w-full min-w-[640px] text-sm">
          <thead className="border-b-2 border-gray-100 text-left">
            <tr>
              <th className="p-3">Nhân viên</th>
              <th className="p-3">Trạng thái</th>
              <th className="p-3">Ngày cấp quyền</th>
              <th className="p-3"></th>
            </tr>
          </thead>
          <tbody>
            {list === null ? (
              <tr>
                <td colSpan={4} className="p-6 text-center">
                  {error ? "Không tải được danh sách." : "Đang tải..."}
                </td>
              </tr>
            ) : list.length === 0 ? (
              <tr>
                <td colSpan={4} className="p-6 text-center">
                  Chưa có nhân viên nào.
                </td>
              </tr>
            ) : (
              list.map((s) => (
                <tr key={s.email} className="border-b border-gray-100 last:border-0">
                  <td className="p-3">
                    {editing?.email === s.email ? (
                      <form onSubmit={saveName} className="flex gap-2">
                        <input
                          autoFocus
                          required
                          value={editing.name}
                          maxLength={STAFF_NAME_MAX}
                          onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                          className="input w-40 py-1"
                        />
                        <button disabled={busy} className="btn-primary px-3 py-1 text-xs">Lưu</button>
                        <button type="button" onClick={() => setEditing(null)} className="btn-outline px-3 py-1 text-xs">
                          Hủy
                        </button>
                      </form>
                    ) : (
                      <p className="font-semibold">
                        {s.name}{" "}
                        <button
                          onClick={() => setEditing({ email: s.email, name: s.name })}
                          className="text-xs font-normal text-brand hover:underline"
                        >
                          đổi tên
                        </button>
                      </p>
                    )}
                    <p className="muted text-xs">{s.email}</p>
                  </td>
                  <td className="p-3">
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                        s.active ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-500"
                      }`}
                    >
                      {s.active ? "Đang hoạt động" : "Đã khóa"}
                    </span>
                  </td>
                  <td className="p-3">{formatDate(s.addedAt)}</td>
                  <td className="whitespace-nowrap p-3 text-right">
                    <button disabled={busy} onClick={() => toggle(s)} className="mr-3 font-semibold text-brand hover:underline">
                      {s.active ? "Khóa" : "Mở khóa"}
                    </button>
                    <button disabled={busy} onClick={() => remove(s)} className="font-semibold text-ink hover:underline">
                      Xóa
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
