import { connection } from "next/server";
import { isAdminConfigured } from "@/lib/server/firebaseAdmin";
import { isVnpayConfigured } from "@/lib/server/vnpay";

// GET /api/config – cho giao diện biết máy chủ đã bật những tính năng nào (không trả về khóa bí mật)
export async function GET() {
  await connection(); // luôn đọc cấu hình lúc chạy, không đóng băng lúc build
  return Response.json(
    { secureOrders: isAdminConfigured, vnpay: isAdminConfigured && isVnpayConfigured },
    { headers: { "Cache-Control": "no-store" } }
  );
}
