import { connection } from "next/server";
import { isAdminConfigured } from "@/lib/server/firebaseAdmin";
import { isVnpayConfigured } from "@/lib/server/vnpay";
import { expireStaleVnpayOrders } from "@/lib/server/expire";
import { isQrConfigured } from "@/lib/server/sepay";

// GET /api/config – cho giao diện biết máy chủ đã bật những tính năng nào (không trả về khóa bí mật)
export async function GET() {
  await connection(); // luôn đọc cấu hình lúc chạy, không đóng băng lúc build
  // Trang thanh toán gọi API này: tranh thủ hủy đơn VNPay quá hạn (tối đa 1 lần/phút)
  if (isAdminConfigured) await expireStaleVnpayOrders().catch((err) => console.error(err));
  return Response.json(
    { secureOrders: isAdminConfigured, vnpay: isAdminConfigured && isVnpayConfigured, qr: isAdminConfigured && isQrConfigured },
    { headers: { "Cache-Control": "no-store" } }
  );
}
