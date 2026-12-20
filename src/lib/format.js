export function formatPrice(value) {
  return new Intl.NumberFormat("vi-VN", {
    style: "currency",
    currency: "VND",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

export function formatDate(value) {
  if (!value) return "";
  return new Date(value).toLocaleString("vi-VN");
}

export const ORDER_STATUS = {
  pending: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-800" },
  shipping: { label: "Đang giao", color: "bg-sky-100 text-sky-800" },
  done: { label: "Hoàn thành", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Đã hủy", color: "bg-gray-200 text-gray-700" },
};

export const PAYMENT_METHODS = {
  cod: "Thanh toán khi nhận hàng (COD)",
  bank: "Chuyển khoản ngân hàng", // chỉ để hiển thị đơn cũ, không còn chọn được khi đặt hàng
  vnpay: "Thanh toán online qua VNPay (thẻ ATM, thẻ quốc tế, QR)",
  qr: "Chuyển khoản quét mã QR (tự xác nhận)",
};

// Phương thức khách được chọn khi thanh toán (VNPay đã có chuyển khoản/quét QR, xác nhận tự động)
export const CHECKOUT_METHODS = ["cod", "vnpay", "qr"];
// Phương thức trả trước online: chờ thanh toán xong mới gửi tin cảm ơn, quá hạn thì tự hủy
export const PREPAID_METHODS = ["vnpay", "qr"];

export const PAYMENT_STATUS = {
  unpaid: { label: "Chưa thanh toán", color: "bg-gray-100 text-gray-700" },
  paid: { label: "Đã thanh toán", color: "bg-green-100 text-green-800" },
  failed: { label: "Thanh toán lỗi", color: "bg-red-100 text-red-800" },
};
