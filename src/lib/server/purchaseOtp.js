// Xác nhận mua hàng bằng mã 6 số gửi qua email – chỉ cho phiên đăng nhập bằng email + mật khẩu
// (đăng nhập Google đã có bảo mật của Google). Nhập đúng mã thì trong 1 giờ mua tiếp không phải
// xác nhận lại; quá 1 giờ phải xác nhận lần nữa.
// Mã chỉ lưu dạng băm trong bộ sưu tập purchaseOtps – không có quy tắc cho trình duyệt nên khách
// không đọc/sửa được, chỉ máy chủ (firebase-admin) truy cập.
import { createHash, randomInt, timingSafeEqual } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";
import { isEmailConfigured, sendPurchaseCodeEmail } from "./notify";
import { rateLimit } from "./rateLimit";

export const PURCHASE_TRUST_MS = 60 * 60 * 1000; // xác nhận xong được mua tự do trong 1 giờ
const CODE_TTL_MS = 10 * 60 * 1000; // mỗi mã dùng được 10 phút
const MAX_ATTEMPTS = 5; // nhập sai 5 lần thì mã bị hủy
const RESEND_COOLDOWN_MS = 60 * 1000; // gửi lại mã cách nhau ít nhất 1 phút

const hashCode = (uid, code) => createHash("sha256").update(`${uid}:${code}`).digest("hex");

function maskEmail(email) {
  const [name, domain] = email.split("@");
  return `${name.slice(0, 2)}***@${domain}`;
}

/** Phiên này có phải xác nhận bằng mã không. */
function needsConfirmation(user) {
  return user.provider === "password" && isEmailConfigured;
}

/**
 * Tạo mã mới, lưu bản băm rồi gửi email.
 * @param {boolean} force true = khách bấm "Gửi lại mã" (bỏ mã cũ dù còn hạn)
 * @returns {Promise<boolean>} false nếu mã cũ còn hạn nên không gửi mã mới
 */
async function issueCode(user, force) {
  const db = adminDb();
  const ref = db.collection("purchaseOtps").doc(user.uid);
  const code = String(randomInt(0, 1_000_000)).padStart(6, "0");
  const now = Date.now();

  const decision = await db.runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data() ?? {};
    const live = d.codeHash && d.codeExpiresAt > now && (d.attempts ?? 0) < MAX_ATTEMPTS;
    if (live && !force) return "keep";
    if (d.sentAt > now - RESEND_COOLDOWN_MS) return "cooldown";
    tx.set(ref, { codeHash: hashCode(user.uid, code), codeExpiresAt: now + CODE_TTL_MS, attempts: 0, sentAt: now });
    return "send";
  });
  if (decision === "keep") return false;
  if (decision === "cooldown") {
    throw new HttpError(429, "Vui lòng đợi 1 phút rồi bấm gửi lại mã.", "otp_cooldown");
  }

  try {
    await rateLimit(`otp:${user.uid}`, 5, 60 * 60 * 1000); // tối đa 5 email mã / giờ
    await sendPurchaseCodeEmail(user.email, code, CODE_TTL_MS / 60000);
  } catch (err) {
    // Không gửi được thì bỏ mã vừa tạo, để lần sau tạo mã mới
    await ref.update({ codeExpiresAt: 0, sentAt: 0 });
    if (err instanceof HttpError) throw err;
    console.error("Không gửi được mã xác nhận:", err.message);
    throw new HttpError(503, "Không gửi được email mã xác nhận, vui lòng thử lại sau ít phút.");
  }
  return true;
}

/** Báo cho trình duyệt hiện ô nhập mã. */
function otpRequired(user, sent) {
  const where = maskEmail(user.email);
  return new HttpError(
    428,
    sent
      ? `Mã xác nhận gồm 6 chữ số vừa được gửi tới ${where}. Nhập mã để hoàn tất đặt hàng.`
      : `Mã xác nhận đã được gửi tới ${where}. Nhập mã để hoàn tất đặt hàng.`,
    "otp_required"
  );
}

/**
 * Gọi trước khi tạo đơn. Không trả lỗi = được phép đặt hàng.
 * @param {string|null} code mã khách nhập (null nếu chưa nhập)
 */
export async function requirePurchaseConfirmation(user, code) {
  if (!needsConfirmation(user)) return;
  const db = adminDb();
  const ref = db.collection("purchaseOtps").doc(user.uid);
  const now = Date.now();

  if (!code) {
    const d = (await ref.get()).data() ?? {};
    if (d.verifiedUntil > now) return; // đã xác nhận trong vòng 1 giờ
    throw otpRequired(user, await issueCode(user, false));
  }

  if (!/^\d{6}$/.test(code)) throw new HttpError(400, "Mã xác nhận gồm 6 chữ số.", "otp_invalid");

  const result = await db.runTransaction(async (tx) => {
    const d = (await tx.get(ref)).data() ?? {};
    if (d.verifiedUntil > now) return "ok"; // vừa xác nhận ở yêu cầu khác (bấm 2 lần)
    if (!d.codeHash || d.codeExpiresAt <= now || (d.attempts ?? 0) >= MAX_ATTEMPTS) return "expired";
    const match = timingSafeEqual(Buffer.from(d.codeHash, "hex"), Buffer.from(hashCode(user.uid, code), "hex"));
    if (!match) {
      tx.update(ref, { attempts: FieldValue.increment(1) });
      return MAX_ATTEMPTS - (d.attempts ?? 0) - 1;
    }
    // Đúng mã: xóa mã, mở khóa mua hàng 1 giờ
    tx.set(ref, { verifiedUntil: now + PURCHASE_TRUST_MS, sentAt: d.sentAt ?? 0 });
    return "ok";
  });

  if (result === "ok") return;
  if (result === "expired" || result <= 0) {
    throw new HttpError(400, "Mã đã hết hạn hoặc nhập sai quá nhiều lần. Bấm \"Gửi lại mã\" để nhận mã mới.", "otp_expired");
  }
  throw new HttpError(400, `Mã xác nhận không đúng (còn ${result} lần thử).`, "otp_invalid");
}

/** Khách bấm "Gửi lại mã". */
export async function resendPurchaseCode(user) {
  if (!needsConfirmation(user)) throw new HttpError(400, "Tài khoản này không cần mã xác nhận.");
  await issueCode(user, true);
  return { message: `Đã gửi mã mới tới ${maskEmail(user.email)}.` };
}
