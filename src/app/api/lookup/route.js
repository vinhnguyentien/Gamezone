import { HttpError, handle, json, readJson } from "@/lib/server/http";
import { adminDb } from "@/lib/server/firebaseAdmin";
import { rateLimit } from "@/lib/server/rateLimit";
import { clientIp } from "@/lib/server/clientInfo";
import { cleanText } from "@/lib/server/validate";
import { ORDER_STATUS, PAYMENT_STATUS } from "@/lib/format";
import { warrantyFor } from "@/lib/sale";
import { PHONE_RE } from "@/lib/shop";

/** "36 tháng" -> ngày hết bảo hành tính từ ngày giao hàng thành công (null nếu không theo tháng). */
function warrantyUntil(warranty, from) {
  const m = String(warranty).match(/(\d+)\s*tháng/);
  if (!m || !from) return null;
  const d = new Date(from);
  d.setMonth(d.getMonth() + Number(m[1]));
  return d.getTime();
}

// POST /api/lookup – tra cứu đơn hàng / bảo hành bằng mã đơn + số điện thoại đặt hàng (không cần đăng nhập).
// Phải đúng CẢ HAI thông tin; chỉ trả về trạng thái, không trả địa chỉ hay email của khách.
export const POST = handle(async (request) => {
  await rateLimit(`lookup:${clientIp(request)}`, 10, 10 * 60 * 1000); // chống dò mã đơn
  const body = await readJson(request);
  const orderId = cleanText(body?.orderId, 40).replace(/^#/, "");
  const phone = cleanText(body?.phone, 15);
  if (!/^[\w-]{6,40}$/.test(orderId) || !PHONE_RE.test(phone)) {
    throw new HttpError(400, "Vui lòng nhập đúng mã đơn và số điện thoại (10 số).");
  }
  const snap = await adminDb().collection("orders").doc(orderId).get();
  const order = snap.exists ? snap.data() : null;
  // Cùng 1 thông báo cho "không có đơn" và "sai số điện thoại" để không lộ mã đơn nào có thật
  if (!order || order.customer?.phone !== phone) {
    throw new HttpError(404, "Không tìm thấy đơn hàng khớp với mã đơn và số điện thoại này.");
  }
  const doneAt = order.status === "done" ? order.updatedAt ?? order.createdAt : null;
  const name = String(order.customer?.name ?? "");
  return json({
    id: snap.id,
    createdAt: order.createdAt,
    customer: name ? `${name.split(" ").slice(-1)[0]} (${phone.slice(0, 3)}****${phone.slice(-3)})` : "",
    status: ORDER_STATUS[order.status]?.label ?? order.status,
    statusKey: order.status,
    payment: PAYMENT_STATUS[order.paymentStatus]?.label ?? order.paymentStatus,
    total: order.total,
    doneAt,
    items: order.items.map((i) => {
      const warranty = i.warranty ?? warrantyFor(i);
      return { name: i.name, qty: i.qty, price: i.price, warranty, warrantyUntil: warrantyUntil(warranty, doneAt) };
    }),
  });
});
