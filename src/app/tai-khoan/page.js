"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseEnabled } from "@/lib/firebase";
import { PHONE_RE } from "@/lib/shop";
import { getProfile, saveProfile } from "@/lib/store";

export default function AccountPage() {
  const router = useRouter();
  const { user, loading, updateName, resetPassword } = useAuth();
  const [form, setForm] = useState(null);
  const [msg, setMsg] = useState({ type: "", text: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/tai-khoan");
      return;
    }
    getProfile(user.uid)
      .catch(() => ({}))
      .then((p) => setForm({ name: user.name.includes("@") ? "" : user.name, phone: p.phone ?? "", address: p.address ?? "" }));
  }, [loading, user, router]);

  async function onSave(e) {
    e.preventDefault();
    if (form.phone && !PHONE_RE.test(form.phone.trim())) {
      setMsg({ type: "error", text: "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0." });
      return;
    }
    setBusy(true);
    setMsg({ type: "", text: "" });
    try {
      if (form.name.trim() && form.name.trim() !== user.name) await updateName(form.name);
      await saveProfile(user.uid, form);
      setMsg({ type: "ok", text: "Đã lưu thông tin." });
    } catch (err) {
      setMsg({ type: "error", text: err.message || "Không lưu được, vui lòng thử lại." });
    } finally {
      setBusy(false);
    }
  }

  async function onReset() {
    try {
      await resetPassword(user.email);
      setMsg({ type: "ok", text: `Đã gửi email đặt lại mật khẩu tới ${user.email}.` });
    } catch (err) {
      setMsg({ type: "error", text: err.message });
    }
  }

  if (!form) return <p className="p-10 text-center">Đang tải...</p>;
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Tài khoản của tôi</h1>
      <form onSubmit={onSave} className="card mt-6 space-y-4 p-6">
        <div>
          <label className="label">Email</label>
          <input disabled value={user.email} className="input opacity-70" />
        </div>
        <div>
          <label className="label">Họ và tên</label>
          <input maxLength={60} value={form.name} onChange={set("name")} className="input" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label">Số điện thoại</label>
            <input inputMode="numeric" maxLength={10} value={form.phone} onChange={set("phone")} placeholder="09xxxxxxxx" className="input" />
          </div>
          <div>
            <label className="label">Địa chỉ nhận hàng mặc định</label>
            <input maxLength={250} value={form.address} onChange={set("address")} className="input" />
          </div>
        </div>
        {msg.text && (
          <p className={`rounded-lg p-3 text-sm ${msg.type === "ok" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
            {msg.text}
          </p>
        )}
        <div className="flex flex-wrap gap-3">
          <button disabled={busy} className="btn-primary">
            {busy ? "Đang lưu..." : "Lưu thông tin"}
          </button>
          {isFirebaseEnabled && (
            <button type="button" onClick={onReset} className="btn-outline">
              Đổi mật khẩu qua email
            </button>
          )}
          <Link href="/orders" className="btn-outline">
            Đơn hàng của tôi
          </Link>
        </div>
      </form>
    </div>
  );
}
