// Ghi nhận kết quả thanh toán VNPay vào đơn hàng (dùng chung cho Return URL và IPN).
import { adminDb } from "./firebaseAdmin";
import { orderIdFromTxnRef } from "./vnpay";
import { notifyOrderThanks } from "./notify";

/**
 * @returns {"ok"|"not_found"|"bad_amount"|"already"|"failed"|"refund"}
 */
export async function applyVnpayResult(params) {
  const db = adminDb();
  const ref = db.collection("orders").doc(orderIdFromTxnRef(params.vnp_TxnRef));
  const success = params.vnp_ResponseCode === "00" && params.vnp_TransactionStatus === "00";

  const result = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return "not_found";
    const order = snap.data();
    if (Number(params.vnp_Amount) !== Math.round(order.total) * 100) return "bad_amount";
    if (order.paymentStatus === "paid") return "already";
    // Hiếm gặp: đơn đã tự hủy vì quá hạn nhưng khách vẫn trả tiền -> ghi nhận để cửa hàng hoàn tiền
    if (order.status === "cancelled" && success) {
      tx.update(ref, { paymentStatus: "paid", paidAt: Date.now(), needsRefund: true, vnpayTransactionNo: params.vnp_TransactionNo ?? "" });
      return "refund";
    }
    if (!success) {
      tx.update(ref, { paymentStatus: "failed", vnpayResponseCode: params.vnp_ResponseCode ?? "" });
      return "failed";
    }
    tx.update(ref, {
      paymentStatus: "paid",
      paidAt: Date.now(),
      vnpayTransactionNo: params.vnp_TransactionNo ?? "",
      vnpayBankCode: params.vnp_BankCode ?? "",
    });
    return "ok";
  });
  if (result === "ok") await notifyOrderThanks(ref.id, "paid");
  return result;
}
