import { HttpError, handle, json, readJson, requireUser } from "@/lib/server/http";
import { getOwnOrder } from "@/lib/server/orders";
import { buildPaymentUrl, isVnpayConfigured } from "@/lib/server/vnpay";

// POST /api/vnpay/create { orderId } – tạo link thanh toán VNPay cho đơn của mình
export const POST = handle(async (request) => {
  if (!isVnpayConfigured) throw new HttpError(503, "Cửa hàng chưa bật thanh toán VNPay.");
  const user = await requireUser(request);
  const { orderId } = await readJson(request);
  const order = await getOwnOrder(user, orderId);

  if (order.paymentMethod !== "vnpay") throw new HttpError(400, "Đơn này không chọn thanh toán VNPay.");
  if (order.status !== "pending") throw new HttpError(409, "Đơn không còn ở trạng thái chờ thanh toán.");
  if (order.paymentStatus === "paid") throw new HttpError(409, "Đơn đã được thanh toán.");

  const origin = new URL(request.url).origin;
  const ipAddr = (request.headers.get("x-forwarded-for") || "").split(",")[0].trim();
  const url = buildPaymentUrl({
    orderId: order.id,
    amount: order.total,
    ipAddr,
    returnUrl: `${origin}/api/vnpay/return`,
  });
  return json({ url });
});
