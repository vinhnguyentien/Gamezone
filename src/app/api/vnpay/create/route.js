import { HttpError, handle, json, readJson, requireUser, requireVerifiedEmail } from "@/lib/server/http";
import { rateLimit } from "@/lib/server/rateLimit";
import { HOLD_MS } from "@/lib/server/expire";
import { getOwnOrder } from "@/lib/server/orders";
import { buildPaymentUrl, isVnpayConfigured } from "@/lib/server/vnpay";

// POST /api/vnpay/create { orderId } – tạo link thanh toán VNPay cho đơn của mình
export const POST = handle(async (request) => {
  if (!isVnpayConfigured) throw new HttpError(503, "Cửa hàng chưa bật thanh toán VNPay.");
  const user = await requireUser(request);
  requireVerifiedEmail(user);
  await rateLimit(`vnpay:${user.uid}`, 10, 10 * 60 * 1000);
  const { orderId } = await readJson(request);
  const order = await getOwnOrder(user, orderId);

  if (order.paymentMethod !== "vnpay") throw new HttpError(400, "Đơn này không chọn thanh toán VNPay.");
  if (order.status !== "pending") throw new HttpError(409, "Đơn không còn ở trạng thái chờ thanh toán.");
  if (order.paymentStatus === "paid") throw new HttpError(409, "Đơn đã được thanh toán.");

  // Link thanh toán hết hạn trước khi đơn bị tự hủy (để không có chuyện trả tiền cho đơn đã hủy)
  const expireAt = Math.min(Date.now() + 15 * 60 * 1000, (order.createdAt ?? 0) + HOLD_MS - 2 * 60 * 1000);
  if (expireAt - Date.now() < 2 * 60 * 1000) {
    throw new HttpError(409, "Đơn đã quá hạn thanh toán và sẽ tự hủy. Vui lòng đặt đơn mới.");
  }

  const origin = new URL(request.url).origin;
  const ipAddr = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const url = buildPaymentUrl({
    orderId: order.id,
    amount: order.total,
    ipAddr,
    returnUrl: `${origin}/api/vnpay/return`,
    expireAt,
  });
  return json({ url });
});
