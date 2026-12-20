import { applySepayTransaction, checkWebhookAuth, isQrConfigured } from "@/lib/server/sepay";
import { isAdminConfigured } from "@/lib/server/firebaseAdmin";

// POST /api/sepay/webhook – SePay báo có tiền vào tài khoản (cấu hình ở my.sepay.vn > Webhooks, kiểu xác thực "API Key").
// Chỉ nhận yêu cầu có đúng khóa; tiền chỉ được ghi nhận khi nội dung có mã đơn và đủ số tiền.
export async function POST(request) {
  if (!isAdminConfigured || !isQrConfigured) return Response.json({ success: false }, { status: 503 });
  if (!checkWebhookAuth(request)) return Response.json({ success: false, error: "unauthorized" }, { status: 401 });
  let body;
  try {
    body = await request.json();
  } catch {
    return Response.json({ success: false, error: "bad json" }, { status: 400 });
  }
  try {
    const result = await applySepayTransaction(body);
    // Giao dịch không khớp đơn nào vẫn trả success để SePay không gửi lại mãi
    return Response.json({ success: true, result }, { status: 200 });
  } catch (err) {
    console.error("Lỗi xử lý webhook SePay:", err);
    return Response.json({ success: false }, { status: 500 }); // SePay sẽ gửi lại
  }
}
