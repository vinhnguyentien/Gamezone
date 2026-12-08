import { isAdminConfigured } from "@/lib/server/firebaseAdmin";
import { applyVnpayResult } from "@/lib/server/payment";
import { orderIdFromTxnRef, verifyReturn } from "@/lib/server/vnpay";

// GET /api/vnpay/return – VNPay chuyển khách về đây sau khi thanh toán
export async function GET(request) {
  const url = new URL(request.url);
  const params = verifyReturn(url.searchParams);
  let result = "invalid";
  if (params && isAdminConfigured) {
    try {
      result = await applyVnpayResult(params);
    } catch (err) {
      console.error(err);
      result = "error";
    }
  }
  const status =
    result === "ok" || result === "already"
      ? "success"
      : result === "failed" || result === "refund"
        ? result
        : "invalid";
  const order = params ? orderIdFromTxnRef(params.vnp_TxnRef) : "";
  return Response.redirect(`${url.origin}/orders?payment=${status}&order=${encodeURIComponent(order)}`, 303);
}
