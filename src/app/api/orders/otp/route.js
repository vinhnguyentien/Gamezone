import { handle, json, requireUser, requireVerifiedEmail } from "@/lib/server/http";
import { resendPurchaseCode } from "@/lib/server/purchaseOtp";

// POST /api/orders/otp – gửi lại mã xác nhận đặt hàng qua email
export const POST = handle(async (request) => {
  const user = await requireUser(request);
  requireVerifiedEmail(user);
  return json(await resendPurchaseCode(user));
});
