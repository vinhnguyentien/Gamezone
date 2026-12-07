"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseEnabled } from "@/lib/firebase";

/** Form dùng chung cho Đăng nhập (mode="login") và Đăng ký (mode="register"). */
export default function AuthForm({ mode }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const params = useSearchParams();
  const next = params.get("next") || "/";
  const { login, register } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function onSubmit(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      if (isLogin) await login(form.email.trim(), form.password);
      else await register(form.name.trim(), form.email.trim(), form.password);
      router.push(next.startsWith("/") ? next : "/");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={onSubmit} className="card space-y-4 p-8">
        <h1 className="text-center text-2xl font-extrabold">
          {isLogin ? "Đăng nhập" : "Tạo tài khoản"}
        </h1>
        {!isFirebaseEnabled && (
          <p className="rounded-lg border-2 border-gray-200 bg-white p-3 text-xs">
            Chế độ demo: nhập email bất kỳ là đăng nhập được, mật khẩu không được
            kiểm tra. Dùng <b>admin@gamezone.vn</b> để vào trang Quản trị.
          </p>
        )}
        {!isLogin && (
          <div>
            <label className="label">Họ và tên</label>
            <input required value={form.name} onChange={set("name")} className="input" />
          </div>
        )}
        <div>
          <label className="label">Email</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={set("email")}
            className="input"
          />
        </div>
        <div>
          <label className="label">Mật khẩu</label>
          <input
            required
            type="password"
            minLength={6}
            value={form.password}
            onChange={set("password")}
            className="input"
          />
        </div>
        {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}
        <button disabled={busy} className="btn-primary w-full">
          {busy ? "Đang xử lý..." : isLogin ? "Đăng nhập" : "Đăng ký"}
        </button>
        <p className="text-center text-sm">
          {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
          <Link
            href={`${isLogin ? "/register" : "/login"}?next=${encodeURIComponent(next)}`}
            className="font-semibold text-brand hover:underline"
          >
            {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
          </Link>
        </p>
      </form>
    </div>
  );
}
