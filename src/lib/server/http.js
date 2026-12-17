// Tiện ích cho API route: trả JSON, xác thực người dùng bằng Firebase ID token.
import { ADMIN_EMAILS, isAdminConfigured } from "./firebaseAdmin";
import { verifyIdToken } from "./verifyToken";

export class HttpError extends Error {
  /** @param {string} [code] mã lỗi cho trình duyệt xử lý riêng, ví dụ "otp_required" */
  constructor(status, message, code) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

export function json(data, status = 200) {
  return Response.json(data, { status, headers: { "Cache-Control": "no-store" } });
}

/** Bọc handler: bắt lỗi và trả về thông báo gọn gàng, không lộ chi tiết nội bộ. */
export function handle(fn) {
  return async (request, ctx) => {
    try {
      if (!isAdminConfigured) {
        throw new HttpError(503, "Máy chủ chưa được cấu hình khóa Firebase Admin (xem README).");
      }
      return await fn(request, ctx);
    } catch (err) {
      if (err instanceof HttpError) return json({ error: err.message, ...(err.code && { code: err.code }) }, err.status);
      console.error(err);
      return json({ error: "Có lỗi xảy ra ở máy chủ, vui lòng thử lại." }, 500);
    }
  };
}

/** Đọc "Authorization: Bearer <idToken>" và xác minh với Firebase. */
export async function requireUser(request) {
  const header = request.headers.get("authorization") || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : null;
  if (!token) throw new HttpError(401, "Bạn cần đăng nhập.");
  try {
    const decoded = await verifyIdToken(token);
    return {
      uid: decoded.uid,
      email: decoded.email ?? "",
      emailVerified: decoded.email_verified,
      provider: decoded.provider,
      // Quản trị viên: email nằm trong danh sách VÀ đã được xác minh (chống đăng ký giả email quản trị)
      isAdmin: Boolean(
        decoded.email && decoded.email_verified && ADMIN_EMAILS.includes(decoded.email.toLowerCase())
      ),
    };
  } catch {
    throw new HttpError(401, "Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.");
  }
}

/** Chỉ cho đặt hàng/thanh toán khi email đã được xác minh. */
export function requireVerifiedEmail(user) {
  if (!user.emailVerified) {
    throw new HttpError(403, "Vui lòng xác minh email trước khi đặt hàng (kiểm tra hộp thư của bạn).");
  }
}

export async function readJson(request) {
  try {
    return await request.json();
  } catch {
    throw new HttpError(400, "Dữ liệu gửi lên không hợp lệ.");
  }
}
