"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/context/AuthContext";
import { formatDate } from "@/lib/format";
import { deleteReview, getReviews, saveReview } from "@/lib/store";
import { getPublicProfiles } from "@/lib/profile";
import Avatar from "@/components/Avatar";

function Stars({ value, size = "text-base" }) {
  return (
    <span className={`${size} tracking-tight text-amber-400`} aria-label={`${value} trên 5 sao`}>
      {"★★★★★".slice(0, Math.round(value))}
      <span className="text-gray-300">{"★★★★★".slice(Math.round(value))}</span>
    </span>
  );
}

export default function Reviews({ productId }) {
  const { user, isAdmin, profile } = useAuth();
  const [reviews, setReviews] = useState(null);
  const [people, setPeople] = useState({}); // uid -> hồ sơ công khai (username + ảnh)
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(
    () =>
      getReviews(productId)
        .catch(() => [])
        .then(async (list) => {
          setReviews(list);
          setPeople(await getPublicProfiles(list.map((r) => r.userId)).catch(() => ({})));
        }),
    [productId]
  );
  useEffect(() => {
    load();
  }, [load]);

  const mine = reviews?.find((r) => r.userId === user?.uid);
  const avg = reviews?.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;

  async function onSubmit(e) {
    e.preventDefault();
    if (comment.trim().length < 5) {
      setError("Nhận xét cần ít nhất 5 ký tự.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await saveReview({ ...user, name: profile?.username ?? "Khách" }, productId, rating, comment);
      setComment("");
      await load();
    } catch {
      setError("Không gửi được đánh giá, vui lòng thử lại.");
    } finally {
      setBusy(false);
    }
  }

  async function onDelete(id) {
    if (!confirm("Xóa đánh giá này?")) return;
    await deleteReview(id).catch(() => setError("Không xóa được đánh giá."));
    await load();
  }

  return (
    <section className="card mt-8 p-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-xl font-bold">Đánh giá sản phẩm</h2>
        {reviews?.length > 0 && (
          <span className="flex items-center gap-2 text-sm">
            <Stars value={avg} size="text-lg" />
            <b>{avg.toFixed(1)}/5</b>
            <span className="muted">({reviews.length} đánh giá)</span>
          </span>
        )}
      </div>

      {user ? (
        <form onSubmit={onSubmit} className="mt-4 space-y-3 rounded-xl border-2 border-gray-100 p-4">
          <p className="text-sm font-semibold">{mine ? "Sửa đánh giá của bạn" : "Viết đánh giá của bạn"}</p>
          <div className="flex gap-1" role="radiogroup" aria-label="Số sao">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => setRating(n)}
                aria-label={`${n} sao`}
                className={`text-2xl ${n <= rating ? "text-amber-400" : "text-gray-300"} hover:scale-110`}
              >
                ★
              </button>
            ))}
          </div>
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            rows={3}
            placeholder={mine ? mine.comment : "Sản phẩm dùng thế nào? Giao hàng có nhanh không?"}
            className="input"
          />
          {error && <p className="text-sm font-semibold text-brand-dark">{error}</p>}
          <button disabled={busy} className="btn-primary text-sm">
            {busy ? "Đang gửi..." : mine ? "Cập nhật đánh giá" : "Gửi đánh giá"}
          </button>
        </form>
      ) : (
        <p className="mt-4 text-sm">
          <Link href={`/login?next=/products/${productId}`} className="font-semibold text-brand hover:underline">
            Đăng nhập
          </Link>{" "}
          để viết đánh giá.
        </p>
      )}

      <div className="mt-5 space-y-4">
        {reviews === null ? (
          <p className="muted text-sm">Đang tải đánh giá...</p>
        ) : reviews.length === 0 ? (
          <p className="muted text-sm">Chưa có đánh giá nào. Hãy là người đầu tiên!</p>
        ) : (
          reviews.map((r) => (
            <div key={r.id} className="border-b-2 border-gray-100 pb-3 last:border-0">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                {/* Chỉ hiện username + ảnh đại diện, không bao giờ hiện email/họ tên thật */}
                <Avatar profile={people[r.userId] ?? { username: r.userName }} size={28} />
                <b>{people[r.userId]?.username ?? r.userName}</b>
                <Stars value={r.rating} />
                <span className="muted text-xs">{formatDate(r.createdAt)}</span>
                {(r.userId === user?.uid || isAdmin) && (
                  <button onClick={() => onDelete(r.id)} className="ml-auto text-xs font-semibold text-brand hover:underline">
                    Xóa
                  </button>
                )}
              </div>
              <p className="mt-1 whitespace-pre-line text-sm">{r.comment}</p>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
