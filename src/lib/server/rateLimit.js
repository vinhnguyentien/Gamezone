// Giới hạn số lần gọi API theo từng người dùng (lưu bộ đếm trong Firestore để mọi máy chủ
// Vercel dùng chung). Bộ sưu tập rateLimits không có quy tắc cho trình duyệt nên khách không đọc/sửa được.
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";

/**
 * @param {string} key    ví dụ "order:<uid>"
 * @param {number} max    số lần tối đa trong 1 khoảng thời gian
 * @param {number} windowMs độ dài khoảng thời gian (ms)
 */
export async function rateLimit(key, max, windowMs) {
  const db = adminDb();
  const ref = db.collection("rateLimits").doc(key.replace(/[^\w:-]/g, "_").slice(0, 200));
  const allowed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    const now = Date.now();
    const data = snap.exists ? snap.data() : null;
    if (!data || data.resetAt <= now) {
      tx.set(ref, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (data.count >= max) return false;
    tx.update(ref, { count: data.count + 1 });
    return true;
  });
  if (!allowed) {
    throw new HttpError(429, `Bạn thao tác quá nhanh, vui lòng thử lại sau ${Math.round(windowMs / 60000)} phút.`);
  }
}
