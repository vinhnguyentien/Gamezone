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
  bank: "Chuyển khoản ngân hàng",
};
