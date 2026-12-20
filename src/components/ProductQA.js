"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/format";
import { answerQuestion, askQuestion, deleteQuestion, getQuestions } from "@/lib/store";

/** Hỏi đáp về sản phẩm: khách hỏi, quản trị viên trả lời ngay trên trang. */
export default function ProductQA({ productId }) {
  const { user, isAdmin, isTeam, profile } = useAuth();
  const [list, setList] = useState(null);
  const [text, setText] = useState("");
  const [drafts, setDrafts] = useState({});
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const load = useCallback(() => getQuestions(productId).catch(() => []).then(setList), [productId]);
  useEffect(() => {
    load();
  }, [load]);

  async function run(action) {
    setBusy(true);
    setError("");
    try {
      await action();
      await load();
    } catch (err) {
      setError(err.message?.includes("permission") ? "Bạn không có quyền thực hiện thao tác này." : err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      {user ? (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            run(async () => {
              await askQuestion(user, profile?.username, productId, text);
              setText("");
            });
          }}
          className="flex flex-col gap-2 sm:flex-row"
        >
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            maxLength={500}
            placeholder="Bạn có thắc mắc gì về sản phẩm này?"
            className="input flex-1"
            aria-label="Câu hỏi của bạn"
          />
          <button disabled={busy || text.trim().length < 5} className="btn-primary">Gửi câu hỏi</button>
        </form>
      ) : (
        <p className="text-sm">
          <Link href={`/login?next=/products/${productId}`} className="font-semibold text-brand hover:underline">Đăng nhập</Link> để đặt câu hỏi.
        </p>
      )}
      {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}

      {list === null ? (
        <p className="muted text-sm">Đang tải...</p>
      ) : list.length === 0 ? (
        <p className="muted text-sm">Chưa có câu hỏi nào. Hãy là người đầu tiên!</p>
      ) : (
        <ul className="space-y-4">
          {list.map((q) => (
            <li key={q.id} className="rounded-xl border border-gray-100 p-4">
              <p className="text-sm">
                <b>{q.userName}</b> <span className="muted text-xs">· {formatDate(q.createdAt)}</span>
              </p>
              <p className="mt-1">❓ {q.question}</p>
              {q.answer ? (
                <div className="mt-3 rounded-lg bg-gray-50 p-3 text-sm">
                  <p className="font-semibold text-brand">💬 GameZone trả lời:</p>
                  <p className="mt-1 whitespace-pre-line">{q.answer}</p>
                </div>
              ) : (
                <p className="muted mt-2 text-xs">Đang chờ cửa hàng trả lời…</p>
              )}
              <div className="mt-2 flex flex-wrap gap-3 text-xs">
                {isTeam && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      run(() => answerQuestion(q.id, drafts[q.id] ?? q.answer));
                    }}
                    className="flex w-full gap-2"
                  >
                    <input
                      value={drafts[q.id] ?? q.answer ?? ""}
                      onChange={(e) => setDrafts({ ...drafts, [q.id]: e.target.value })}
                      placeholder="Trả lời (cửa hàng)"
                      className="input flex-1 text-sm"
                    />
                    <button disabled={busy} className="btn-outline text-xs">Lưu trả lời</button>
                  </form>
                )}
                {(isAdmin || q.userId === user?.uid) && (
                  <button onClick={() => confirm("Xóa câu hỏi này?") && run(() => deleteQuestion(q.id))} className="font-semibold text-brand-dark hover:underline">
                    Xóa
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
