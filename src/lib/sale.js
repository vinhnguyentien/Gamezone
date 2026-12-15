// Khuyến mãi theo thời gian + thời hạn bảo hành – dùng chung cho trình duyệt và máy chủ
// (máy chủ tính lại giá khi tạo đơn nên khách không thể tự sửa giá).
//
// product.price = giá bán thường; product.sale = { type: "percent" | "amount", value, start, end } (ms)

export const VIP_MIN_ORDERS = 2;
export const VIP_MIN_SPENT = 30_000_000;

function cleanSale(sale) {
  if (!sale || !["percent", "amount"].includes(sale.type)) return null;
  const value = Number(sale.value) || 0;
  const start = Number(sale.start) || 0;
  const end = Number(sale.end) || 0;
  if (value <= 0 || !end || end <= start) return null;
  return { type: sale.type, value, start, end };
}

export function saleStatus(sale, now = Date.now()) {
  const s = cleanSale(sale);
  if (!s) return "none";
  if (now < s.start) return "upcoming";
  if (now >= s.end) return "ended";
  return "active";
}

/** Giá sau khi giảm (làm tròn nghìn đồng, tối đa giảm 90%). */
export function salePrice(price, sale) {
  const base = Number(price) || 0;
  const s = cleanSale(sale);
  if (!s) return base;
  const off = s.type === "percent" ? Math.round((base * Math.min(s.value, 90)) / 100 / 1000) * 1000 : s.value;
  return Math.max(Math.round(base * 0.1), base - off);
}

/**
 * Flash sale giới hạn suất: sale.quota = số suất; product.saleSold = số đã bán trong đợt
 * (máy chủ cộng khi tạo đơn, chỉ tính khi product.saleSoldKey trùng đợt hiện tại).
 * Trả về null nếu đợt giảm giá không giới hạn suất.
 */
export function flashInfo(product) {
  const quota = Math.floor(Number(product?.sale?.quota) || 0);
  if (quota <= 0) return null;
  const sold = product.saleSoldKey === saleKey(product.sale) ? Math.max(0, Number(product.saleSold) || 0) : 0;
  return { quota, sold: Math.min(sold, quota), left: Math.max(0, quota - sold) };
}

/** Trả về sản phẩm với giá đang áp dụng; giá cũ (gạch ngang) = giá bán thường. */
export function applySale(product, now = Date.now()) {
  if (!product) return product;
  const base = Number(product.price) || 0;
  const flash = flashInfo(product);
  // Hết suất flash sale thì trở về giá thường
  if (saleStatus(product.sale, now) !== "active" || (flash && flash.left === 0)) return { ...product, basePrice: base };
  return {
    ...product,
    basePrice: base,
    price: salePrice(base, product.sale),
    oldPrice: Math.max(Number(product.oldPrice) || 0, base),
    saleEnd: product.sale.end,
  };
}

/** Mã nhận diện 1 đợt giảm giá (để không báo trùng cho khách). */
export function saleKey(sale) {
  const s = cleanSale(sale);
  return s ? `${s.type}-${s.value}-${s.start}-${s.end}` : "";
}

export function describeSale(sale) {
  const s = cleanSale(sale);
  if (!s) return "";
  return s.type === "percent" ? `giảm ${s.value}%` : `giảm ${s.value.toLocaleString("vi-VN")}đ`;
}

/** Thời hạn bảo hành theo trang Chính sách bảo hành. */
export function warrantyFor(product) {
  const name = String(product?.name ?? "").toLowerCase();
  if (name.includes("đã qua sử dụng")) return "3 tháng";
  switch (product?.category) {
    case "pc-gaming":
      return "36 tháng";
    case "laptop-gaming":
      return "24 tháng";
    case "playstation":
    case "xbox":
    case "nintendo":
    case "phu-kien":
      return "12 tháng";
    case "linh-kien":
      return "36 tháng";
    case "man-hinh":
      return "24 tháng";
    case "dia-game":
      return "đổi đĩa lỗi trong 7 ngày";
    default:
      return "12 tháng";
  }
}

const TITLES = {
  placed: (id) => `Đặt hàng thành công – đơn #${id}`,
  paid: (id) => `Thanh toán thành công – đơn #${id}`,
  done: (id) => `Đơn hàng #${id} đã hoàn thành`,
};

/** Nội dung tin cảm ơn khi khách thanh toán / đơn hoàn thành. items: [{ name, warranty }] */
export function thanksMessage(kind, orderId, items) {
  const names = items.map((i) => `"${i.name}"`).join(", ");
  const warranty =
    items.length === 1
      ? `thời gian bảo hành là ${items[0].warranty}`
      : `thời gian bảo hành: ${items.map((i) => `${i.name} – ${i.warranty}`).join("; ")}`;
  return {
    title: TITLES[kind](orderId),
    body: `Cảm ơn quý khách đã mua sản phẩm ${names} của chúng tôi, ${warranty}. Rất mong quý khách quay lại!`,
    link: `/orders#don-${orderId}`,
  };
}

/** VD: "20:35 ngày 10/12/2026" */
export function formatDateTime(ms) {
  const d = new Date(ms);
  const two = (n) => String(n).padStart(2, "0");
  return `${two(d.getHours())}:${two(d.getMinutes())} ngày ${two(d.getDate())}/${two(d.getMonth() + 1)}/${d.getFullYear()}`;
}

export function saleMessage(product) {
  const s = product.sale;
  const fmt = formatDateTime;
  const price = salePrice(product.price, s).toLocaleString("vi-VN");
  const when = saleStatus(s) === "upcoming" ? `từ ${fmt(s.start)} đến ${fmt(s.end)}` : `đến ${fmt(s.end)}`;
  return {
    title: `🔥 Giảm giá: ${product.name}`,
    body: `"${product.name}" ${describeSale(s)}, chỉ còn ${price}đ (${when}). Ưu đãi gửi riêng cho khách hàng thân thiết – cảm ơn quý khách đã luôn ủng hộ!`,
    link: `/products/${product.id}`,
  };
}

/** Khách thân thiết: ít nhất 2 đơn (không tính đơn hủy) hoặc tổng chi tiêu trên 30 triệu. */
export function findVipCustomers(orders) {
  const byUser = new Map();
  for (const o of orders) {
    if (o.status === "cancelled" || !o.userId) continue;
    const c = byUser.get(o.userId) ?? { userId: o.userId, email: o.email, orders: 0, spent: 0 };
    c.orders += 1;
    c.spent += Number(o.total) || 0;
    byUser.set(o.userId, c);
  }
  return [...byUser.values()].filter((c) => c.orders >= VIP_MIN_ORDERS || c.spent > VIP_MIN_SPENT);
}
