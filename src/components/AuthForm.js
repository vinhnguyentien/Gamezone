"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import { isFirebaseEnabled } from "@/lib/firebase";

/** Chỉ cho chuyển hướng tới trang trong web (chặn "//trang-la.com"). */
function safeNext(value) {
  return value && value.startsWith("/") && !value.startsWith("//") && !value.startsWith("/\\") ? value : "/";
}

/** Form dùng chung cho Đăng nhập (mode="login") và Đăng ký (mode="register"). */
export default function AuthForm({ mode }) {
  const isLogin = mode === "login";
  const router = useRouter();
  const params = useSearchParams();
  const next = safeNext(params.get("next"));
  const { login, register, loginWithGoogle, resetPassword } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [showPass, setShowPass] = useState(false);
  const [forgot, setForgot] = useState(false);
  const [error, setError] = useState("");
  const [info, setInfo] = useState("");
  const [busy, setBusy] = useState(false);

  async function run(action) {
    setError("");
    setInfo("");
    setBusy(true);
    try {
      await action();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    run(async () => {
      if (forgot) {
        await resetPassword(form.email.trim());
        setInfo("Nếu email đã đăng ký, bạn sẽ nhận được thư hướng dẫn đặt lại mật khẩu trong vài phút (kiểm tra cả mục Spam).");
        return;
      }
      if (isLogin) await login(form.email.trim(), form.password);
      else await register(form.name.trim(), form.email.trim(), form.password);
      router.push(next);
    });
  }

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });
  const title = forgot ? "Quên mật khẩu" : isLogin ? "Đăng nhập" : "Tạo tài khoản";

  return (
    <div className="mx-auto max-w-md px-4 py-12">
      <form onSubmit={onSubmit} className="card space-y-4 p-8">
        <h1 className="text-center text-2xl font-extrabold">{title}</h1>
        {!isFirebaseEnabled && (
          <p className="rounded-lg border-2 border-gray-200 bg-white p-3 text-xs">
            Chế độ demo: nhập email bất kỳ là đăng nhập được, mật khẩu không được
            kiểm tra. Dùng <b>admin@gamezone.vn</b> để vào trang Quản trị; email được quản trị viên thêm ở tab
            “Nhân viên” sẽ vào được trang nhân viên.
          </p>
        )}
        {!isLogin && !forgot && (
          <div>
            <label className="label">Họ và tên</label>
            <input required maxLength={60} value={form.name} onChange={set("name")} className="input" />
          </div>
        )}
        <div>
          <label className="label">Email</label>
          <input required type="email" autoComplete="email" value={form.email} onChange={set("email")} className="input" />
        </div>
        {!forgot && (
          <div>
            <div className="flex items-center justify-between">
              <label className="label">Mật khẩu</label>
              {isLogin && isFirebaseEnabled && (
                <button type="button" onClick={() => setForgot(true)} className="mb-1 text-xs font-semibold text-brand hover:underline">
                  Quên mật khẩu?
                </button>
              )}
            </div>
            <div className="relative">
              <input
                required
                type={showPass ? "text" : "password"}
                autoComplete={isLogin ? "current-password" : "new-password"}
                minLength={isLogin ? 6 : 8}
                value={form.password}
                onChange={set("password")}
                className="input pr-16"
              />
              <button
                type="button"
                onClick={() => setShowPass((v) => !v)}
                className="absolute inset-y-0 right-2 text-xs font-semibold text-gray-500 hover:text-brand"
              >
                {showPass ? "Ẩn" : "Hiện"}
              </button>
            </div>
            {!isLogin && <p className="muted mt-1 text-xs">Ít nhất 8 ký tự.</p>}
          </div>
        )}
        {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}
        {info && <p className="rounded-lg bg-green-100 p-3 text-sm text-green-800">{info}</p>}
        <button disabled={busy} className="btn-primary w-full">
          {busy ? "Đang xử lý..." : forgot ? "Gửi email đặt lại mật khẩu" : isLogin ? "Đăng nhập" : "Đăng ký"}
        </button>

        {forgot ? (
          <button type="button" onClick={() => setForgot(false)} className="w-full text-center text-sm font-semibold text-brand hover:underline">
            ← Quay lại đăng nhập
          </button>
        ) : (
          <>
            {isFirebaseEnabled && (
              <>
                <div className="muted flex items-center gap-3 text-xs">
                  <span className="h-px flex-1 bg-gray-200" />
                  hoặc
                  <span className="h-px flex-1 bg-gray-200" />
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => run(async () => { await loginWithGoogle(); router.push(next); })}
                  className="btn-outline w-full"
                >
                  <span className="font-bold text-[#4285f4]">G</span> Tiếp tục với Google
                </button>
              </>
            )}
            <p className="text-center text-sm">
              {isLogin ? "Chưa có tài khoản? " : "Đã có tài khoản? "}
              <Link
                href={`${isLogin ? "/register" : "/login"}?next=${encodeURIComponent(next)}`}
                className="font-semibold text-brand hover:underline"
              >
                {isLogin ? "Đăng ký ngay" : "Đăng nhập"}
              </Link>
            </p>
          </>
        )}
      </form>
    </div>
  );
}
