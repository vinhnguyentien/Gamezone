// Thanh toán chuyển khoản bằng VietQR động + tự xác nhận qua webhook SePay.
// Số tài khoản nhận tiền và khóa webhook chỉ nằm trong biến môi trường của máy chủ:
//   SEPAY_BANK            mã ngân hàng, ví dụ MBBank, VCB, 970422
//   SEPAY_ACCOUNT_NUMBER  số tài khoản nhận tiền
//   SEPAY_ACCOUNT_NAME    tên chủ tài khoản (hiện cho khách đối chiếu)
//   SEPAY_API_KEY         khóa tự đặt, khai báo giống hệt ở mục Webhook của SePay (kiểu "API Key")
// Mã QR do máy chủ tạo cho từng đơn (đúng số tiền + mã thanh toán), trình duyệt không đổi được tài khoản nhận.
import { randomBytes, timingSafeEqual } from "node:crypto";
import { adminDb } from "./firebaseAdmin";
import { notifyOrderThanks } from "./notify";

const BANK = process.env.SEPAY_BANK?.trim();
const ACCOUNT = process.env.SEPAY_ACCOUNT_NUMBER?.replace(/\s+/g, "");
const ACCOUNT_NAME = process.env.SEPAY_ACCOUNT_NAME?.trim() ?? "";
const API_KEY = process.env.SEPAY_API_KEY?.trim();

export const isQrConfigured = Boolean(BANK && ACCOUNT && API_KEY);

// Mã thanh toán ghi trong nội dung chuyển khoản: GZ + 8 ký tự (bỏ chữ dễ nhầm O/0, I/1)
const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
export const PAY_CODE_RE = /GZ[A-Z2-9]{8}/;

export function newPayCode() {
  const bytes = randomBytes(8);
  return `GZ${[...bytes].map((b) => ALPHABET[b % ALPHABET.length]).join("")}`;
}

/** Thông tin hiển thị cho khách + link ảnh VietQR (ảnh do SePay vẽ từ đúng các thông tin này). */
export function qrInfo(order) {
  const params = new URLSearchParams({
    acc: ACCOUNT,
    bank: BANK,
    amount: String(Math.round(order.total)),
    des: order.payCode,
    template: "compact",
  });
  return {
    qrUrl: `https://vietqr.app/img?${params}`,
    bank: BANK,
    accountNumber: ACCOUNT,
    accountName: ACCOUNT_NAME,
    amount: Math.round(order.total),
    content: order.payCode,
  };
}

/** Kiểm tra header "Authorization: Apikey <khóa>" SePay gửi kèm (so sánh thời gian hằng định). */
export function checkWebhookAuth(request) {
  if (!API_KEY) return false;
  const got = Buffer.from(request.headers.get("authorization") ?? "");
  const want = Buffer.from(`Apikey ${API_KEY}`);
  return got.length === want.length && timingSafeEqual(got, want);
}

/**
 * Xử lý một giao dịch tiền vào từ SePay.
 * @returns {"ignored"|"duplicate"|"no_order"|"underpaid"|"ok"|"refund"|"already"}
 */
export async function applySepayTransaction(tx) {
  if (tx?.transferType !== "in") return "ignored";
  const amount = Math.round(Number(tx.transferAmount) || 0);
  // Ngân hàng hay chèn dấu cách/ký tự lạ vào nội dung -> bỏ hết rồi mới tìm mã
  const text = `${tx.code ?? ""} ${tx.content ?? ""} ${tx.description ?? ""}`.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const code = text.match(PAY_CODE_RE)?.[0];
  if (!code || amount <= 0 || tx.id == null) return "ignored";

  const db = adminDb();
  const found = await db.collection("orders").where("payCode", "==", code).limit(1).get();
  if (found.empty) return "no_order";
  const ref = found.docs[0].ref;
  // Mỗi giao dịch SePay chỉ xử lý 1 lần (SePay có thể gửi lại cùng giao dịch)
  const seenRef = db.collection("sepayTransactions").doc(String(tx.id).replace(/[^\w-]/g, "_").slice(0, 100));

  const result = await db.runTransaction(async (t) => {
    const [seen, snap] = await t.getAll(seenRef, ref);
    if (seen.exists) return "duplicate";
    t.set(seenRef, { orderId: ref.id, amount, reference: String(tx.referenceCode ?? ""), at: Date.now() });
    const order = snap.data();
    const paid = (order.qrPaidAmount ?? 0) + amount; // khách có thể chuyển thành nhiều lần
    const info = {
      qrPaidAmount: paid,
      sepayTransactionIds: [...(order.sepayTransactionIds ?? []), String(tx.id)],
      bankReference: String(tx.referenceCode ?? ""),
    };
    if (order.paymentStatus === "paid") {
      t.update(ref, info);
      return "already";
    }
    if (paid < Math.round(order.total)) {
      t.update(ref, info);
      return "underpaid";
    }
    if (order.status === "cancelled") {
      t.update(ref, { ...info, paymentStatus: "paid", paidAt: Date.now(), needsRefund: true });
      return "refund";
    }
    t.update(ref, { ...info, paymentStatus: "paid", paidAt: Date.now() });
    return "ok";
  });
  if (result === "ok") await notifyOrderThanks(ref.id, "paid");
  return result;
}
