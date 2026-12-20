// Kiểm tra và làm sạch dữ liệu khách gửi lên trước khi tạo đơn.
import { HttpError } from "./http";
import { MAX_ITEMS_PER_ORDER, MAX_QTY_PER_ITEM, PHONE_RE } from "../shop";

const PAYMENT_METHODS = ["cod", "vnpay", "qr"];

/** Đổi mọi khoảng trắng/xuống dòng thành 1 dấu cách, cắt bớt độ dài. */
export function cleanText(value, max) {
  return String(value ?? "").replace(/\s+/g, " ").trim().slice(0, max);
}

export function validateOrderInput(body) {
  const items = Array.isArray(body?.items) ? body.items : [];
  if (items.length === 0) throw new HttpError(400, "Giỏ hàng đang trống.");
  if (items.length > MAX_ITEMS_PER_ORDER) throw new HttpError(400, "Giỏ hàng có quá nhiều sản phẩm.");

  // Gộp theo (mã sản phẩm, mua kèm với sản phẩm nào)
  const merged = new Map();
  for (const it of items) {
    const id = cleanText(it?.id, 100);
    const withId = it?.with ? cleanText(it.with, 100) : "";
    const qty = Number(it?.qty);
    if (!id || !Number.isInteger(qty) || qty < 1 || qty > MAX_QTY_PER_ITEM || withId === id) {
      throw new HttpError(400, `Số lượng mỗi sản phẩm phải từ 1 đến ${MAX_QTY_PER_ITEM}.`);
    }
    const key = `${id}|${withId}`;
    merged.set(key, (merged.get(key) ?? 0) + qty);
  }

  const customer = {
    name: cleanText(body?.customer?.name, 80),
    phone: cleanText(body?.customer?.phone, 15),
    address: cleanText(body?.customer?.address, 250),
    note: cleanText(body?.customer?.note, 500),
  };
  if (customer.name.length < 2) throw new HttpError(400, "Vui lòng nhập họ tên.");
  if (!PHONE_RE.test(customer.phone)) throw new HttpError(400, "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.");
  if (customer.address.length < 10) throw new HttpError(400, "Vui lòng nhập địa chỉ đầy đủ.");

  const paymentMethod = PAYMENT_METHODS.includes(body?.paymentMethod) ? body.paymentMethod : null;
  if (!paymentMethod) throw new HttpError(400, "Phương thức thanh toán không hợp lệ.");

  // Mã chống đặt trùng (idempotency key) do trình duyệt tạo; không bắt buộc để bản cũ vẫn chạy
  const requestId = body?.requestId == null ? null : String(body.requestId);
  if (requestId !== null && !/^[\w-]{16,64}$/.test(requestId)) {
    throw new HttpError(400, "Mã yêu cầu không hợp lệ.");
  }

  // Mã xác nhận đặt hàng khách nhập từ email (nếu có)
  const otp = body?.otp == null ? null : String(body.otp).trim().slice(0, 10) || null;

  return {
    requestId,
    otp,
    items: [...merged].map(([key, qty]) => {
      const [id, withId] = key.split("|");
      return withId ? { id, qty, with: withId } : { id, qty };
    }),
    customer,
    paymentMethod,
  };
}
