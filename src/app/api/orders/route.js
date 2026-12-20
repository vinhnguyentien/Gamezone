import { handle, json, readJson, requireUser, requireVerifiedEmail } from "@/lib/server/http";
import { createOrder, validateOrderInput } from "@/lib/server/orders";
import { notifyOrderThanks } from "@/lib/server/notify";
import { rateLimit } from "@/lib/server/rateLimit";
import { expireStaleVnpayOrders } from "@/lib/server/expire";
import { requirePurchaseConfirmation } from "@/lib/server/purchaseOtp";
import { PREPAID_METHODS } from "@/lib/format";

// POST /api/orders – tạo đơn hàng (giá và tồn kho do máy chủ tính)
export const POST = handle(async (request) => {
  const user = await requireUser(request);
  requireVerifiedEmail(user);
  const input = validateOrderInput(await readJson(request));
  // Tài khoản email + mật khẩu: xác nhận bằng mã gửi qua email (mỗi lần xác nhận có hiệu lực 1 giờ)
  await requirePurchaseConfirmation(user, input.otp);
  await rateLimit(`order:${user.uid}`, 5, 10 * 60 * 1000); // tối đa 5 đơn / 10 phút
  await expireStaleVnpayOrders().catch((err) => console.error(err));
  const { id, duplicate } = await createOrder(user, input);
  // Yêu cầu gửi lại của cùng một lần đặt: trả về đơn cũ, không gửi tin cảm ơn lần nữa
  if (duplicate) return json({ id, duplicate: true }, 200);
  // VNPay / QR: chờ thanh toán xong mới gửi tin cảm ơn
  if (!PREPAID_METHODS.includes(input.paymentMethod)) await notifyOrderThanks(id, "placed");
  return json({ id }, 201);
});
