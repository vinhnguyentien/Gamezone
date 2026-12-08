"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { maskEmail } from "@/lib/profile";

/** Hộp nhắc xác minh email (cần xác minh mới được đặt hàng / vào trang quản trị). */
export default function VerifyEmailNotice({ reason = "đặt hàng" }) {
  const { user, sendVerification, refreshVerification } = useAuth();
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  async function run(fn) {
    setBusy(true);
    setMsg(null);
    try {
      await fn();
    } catch (err) {
      setMsg({ ok: false, text: err.message });
    } finally {
      setBusy(false);
    }
  }

  const resend = () =>
    run(async () => {
      await sendVerification();
      setMsg({ ok: true, text: `Đã gửi lại email xác minh tới ${maskEmail(user.email)}. Xem cả mục Thư rác (Spam).` });
    });
  const check = () =>
    run(async () => {
      const ok = await refreshVerification();
      if (!ok) setMsg({ ok: false, text: "Email vẫn chưa được xác minh. Hãy bấm vào link trong email rồi thử lại." });
    });

  return (
    <div className="card mx-auto max-w-lg space-y-3 p-6 text-center">
      <p className="text-5xl">📧</p>
      <h2 className="text-xl font-bold">Vui lòng xác minh email</h2>
      <p className="text-sm text-gray-700">
        Để bảo vệ tài khoản, bạn cần xác minh email <b>{maskEmail(user?.email)}</b> trước khi {reason}. Hãy mở hộp thư và
        bấm vào link xác minh, sau đó bấm <b>&quot;Tôi đã xác minh&quot;</b>.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button disabled={busy} onClick={check} className="btn-primary">
          Tôi đã xác minh
        </button>
        <button disabled={busy} onClick={resend} className="btn-outline">
          Gửi lại email
        </button>
      </div>
      {msg && <p className={`text-sm ${msg.ok ? "text-green-700" : "text-brand-dark"}`}>{msg.text}</p>}
    </div>
  );
}
