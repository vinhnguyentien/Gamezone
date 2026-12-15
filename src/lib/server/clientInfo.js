// Thông tin người gọi API không bắt buộc đăng nhập (chatbox, tra cứu đơn).
import { requireUser } from "./http";

/** Địa chỉ IP của khách (Vercel đặt ở x-forwarded-for) – dùng để giới hạn số lần gọi. */
export function clientIp(request) {
  return (request.headers.get("x-forwarded-for") || "").split(",")[0].trim() || "unknown";
}

/** Người dùng nếu có gửi token hợp lệ, không có thì null (không báo lỗi). */
export async function optionalUser(request) {
  if (!request.headers.get("authorization")) return null;
  try {
    return await requireUser(request);
  } catch {
    return null;
  }
}
