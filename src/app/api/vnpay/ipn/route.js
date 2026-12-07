import { isAdminConfigured } from "@/lib/server/firebaseAdmin";
import { applyVnpayResult } from "@/lib/server/payment";
import { verifyReturn } from "@/lib/server/vnpay";

// GET /api/vnpay/ipn – VNPay gọi trực tiếp máy chủ để báo kết quả (không qua trình duyệt khách)
export async function GET(request) {
  const reply = (RspCode, Message) => Response.json({ RspCode, Message });
  const params = verifyReturn(new URL(request.url).searchParams);
  if (!params) return reply("97", "Invalid signature");
  if (!isAdminConfigured) return reply("99", "Server not configured");
  try {
    const result = await applyVnpayResult(params);
    if (result === "not_found") return reply("01", "Order not found");
    if (result === "bad_amount") return reply("04", "Invalid amount");
    if (result === "already") return reply("02", "Order already confirmed");
    return reply("00", "Confirm Success");
  } catch (err) {
    console.error(err);
    return reply("99", "Unknown error");
  }
}
