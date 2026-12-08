// Cổng thanh toán VNPay (môi trường thử nghiệm sandbox, phiên bản API 2.1.0).
// Mã bí mật VNPAY_HASH_SECRET chỉ nằm ở máy chủ; chữ ký HMAC-SHA512 chống sửa số tiền.
import crypto from "node:crypto";

const TMN_CODE = process.env.VNPAY_TMN_CODE;
const HASH_SECRET = process.env.VNPAY_HASH_SECRET;
const PAY_URL = process.env.VNPAY_URL || "https://sandbox.vnpayment.vn/paymentv2/vpcpay.html";

export const isVnpayConfigured = Boolean(TMN_CODE && HASH_SECRET);

/** Sắp xếp tham số theo tên và mã hóa giống thư viện mẫu của VNPay. */
function signData(params) {
  return Object.keys(params)
    .sort()
    .map((k) => `${encodeURIComponent(k)}=${encodeURIComponent(params[k]).replace(/%20/g, "+")}`)
    .join("&");
}

function hmac(data) {
  return crypto.createHmac("sha512", HASH_SECRET).update(Buffer.from(data, "utf-8")).digest("hex");
}

/** Giờ Việt Nam dạng yyyyMMddHHmmss */
function vnTime(date = new Date()) {
  const d = new Date(date.getTime() + 7 * 3600 * 1000);
  return d.toISOString().replace(/[-:T]/g, "").slice(0, 14);
}

export function buildPaymentUrl({ orderId, amount, ipAddr, returnUrl, expireAt }) {
  const now = new Date();
  const params = {
    vnp_Version: "2.1.0",
    vnp_Command: "pay",
    vnp_TmnCode: TMN_CODE,
    vnp_Amount: String(Math.round(amount) * 100),
    vnp_CurrCode: "VND",
    // Mỗi lần thanh toán cần mã giao dịch riêng: <mã đơn>_<thời gian>
    vnp_TxnRef: `${orderId}_${now.getTime()}`,
    vnp_OrderInfo: `Thanh toan don hang ${orderId}`,
    vnp_OrderType: "other",
    vnp_Locale: "vn",
    vnp_ReturnUrl: returnUrl,
    vnp_IpAddr: ipAddr || "127.0.0.1",
    vnp_CreateDate: vnTime(now),
    vnp_ExpireDate: vnTime(new Date(expireAt ?? now.getTime() + 15 * 60 * 1000)),
  };
  const query = signData(params);
  return `${PAY_URL}?${query}&vnp_SecureHash=${hmac(query)}`;
}

/** Kiểm tra chữ ký VNPay gửi về. Trả về các tham số nếu hợp lệ, null nếu bị giả mạo. */
export function verifyReturn(searchParams) {
  const params = {};
  let received = "";
  for (const [k, v] of searchParams) {
    if (k === "vnp_SecureHash") received = v.toLowerCase();
    else if (k.startsWith("vnp_") && k !== "vnp_SecureHashType") params[k] = v;
  }
  if (!received || !isVnpayConfigured) return null;
  const expected = hmac(signData(params));
  const ok =
    expected.length === received.length &&
    crypto.timingSafeEqual(Buffer.from(expected), Buffer.from(received));
  return ok ? params : null;
}

export function orderIdFromTxnRef(txnRef) {
  return String(txnRef || "").split("_")[0];
}
