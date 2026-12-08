// Quy tắc cửa hàng dùng chung cho máy chủ và giao diện.
export const SHIPPING_FREE_FROM = 2_000_000;
export const SHIPPING_FEE = 30_000;
export const MAX_ITEMS_PER_ORDER = 20;
export const MAX_QTY_PER_ITEM = 10;
export const LOW_STOCK = 3;

export function shippingFor(subtotal) {
  return subtotal >= SHIPPING_FREE_FROM || subtotal === 0 ? 0 : SHIPPING_FEE;
}

export const PHONE_RE = /^0\d{9}$/;

// Đơn VNPay chưa thanh toán sau ngần này phút sẽ tự hủy và trả lại hàng vào kho
export const ORDER_HOLD_MINUTES = 30;
// Mỗi khách tối đa ngần này đơn "chờ xác nhận + chưa thanh toán" cùng lúc
export const MAX_PENDING_ORDERS = 3;
