// Tự hủy đơn VNPay / QR quá hạn chưa thanh toán để trả hàng lại vào kho
// (tránh người xấu đặt nhiều đơn rồi không trả tiền làm sản phẩm "hết hàng").
import { adminDb } from "./firebaseAdmin";
import { cancelOrderTx } from "./orderStatus";
import { ORDER_HOLD_MINUTES } from "../shop";
import { PREPAID_METHODS } from "../format";

export const HOLD_MS = ORDER_HOLD_MINUTES * 60 * 1000;
let lastRun = 0;

/** Chạy tối đa 1 lần/phút (gọi khi có người mở trang thanh toán hoặc đặt đơn). */
export async function expireStaleVnpayOrders() {
  if (Date.now() - lastRun < 60_000) return 0;
  lastRun = Date.now();
  const db = adminDb();
  const snaps = await Promise.all(
    PREPAID_METHODS.map((m) => db.collection("orders").where("paymentMethod", "==", m).where("status", "==", "pending").get())
  );
  const stale = snaps.flatMap((s) => s.docs).filter((d) => {
    const o = d.data();
    return o.paymentStatus !== "paid" && (o.createdAt ?? 0) < Date.now() - HOLD_MS;
  });
  let n = 0;
  for (const d of stale) {
    try {
      if (await cancelOrderTx(d.ref, { reason: "expired" })) n++;
    } catch (err) {
      console.error("Không tự hủy được đơn", d.id, err);
    }
  }
  return n;
}
