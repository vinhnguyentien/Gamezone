import { HttpError, handle, json, readJson, requireUser } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { HOLD_MS } from "@/lib/server/expire";
import { getOwnOrder } from "@/lib/server/orders";
import { isQrConfigured, qrInfo } from "@/lib/server/sepay";

// POST /api/qr/create { orderId } – thông tin chuyển khoản + mã VietQR (đúng số tiền, đúng mã đơn) cho đơn của mình
export const POST = handle(async (request) => {
  if (!isQrConfigured) throw new HttpError(503, "Cửa hàng chưa bật thanh toán QR.");
  const user = await requireUser(request);
  await rateLimit(`qr:${user.uid}`, 30, 10 * 60 * 1000);
  const { orderId } = await readJson(request);
  const order = await getOwnOrder(user, orderId);
  if (order.paymentMethod !== "qr" || !order.payCode) throw new HttpError(400, "Đơn này không chọn thanh toán QR.");
  if (order.paymentStatus === "paid") return json({ paid: true });
  if (order.status !== "pending") throw new HttpError(409, "Đơn không còn ở trạng thái chờ thanh toán.");
  // Ẩn mã QR 2 phút trước khi đơn tự hủy, để không có chuyện chuyển tiền cho đơn đã hủy
  const expireAt = (order.createdAt ?? 0) + HOLD_MS - 2 * 60 * 1000;
  if (expireAt <= Date.now()) throw new HttpError(409, "Đơn đã quá hạn thanh toán và sẽ tự hủy. Vui lòng đặt đơn mới.");
  return json({ ...qrInfo(order), expireAt });
});
