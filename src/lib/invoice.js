// Tiện ích cho hóa đơn bán hàng: số hóa đơn và đọc số tiền bằng chữ.

/** Số hóa đơn dễ đọc: HD-<ngày đặt>-<8 ký tự đầu mã đơn>. */
export function invoiceNumber(order) {
  const d = new Date(order.createdAt || Date.now());
  const ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  return `HD-${ymd}-${String(order.id).replace(/[^a-z0-9]/gi, "").slice(-8).toUpperCase()}`;
}

const DIGITS = ["không", "một", "hai", "ba", "bốn", "năm", "sáu", "bảy", "tám", "chín"];
const UNITS = ["", "nghìn", "triệu", "tỷ", "nghìn tỷ"];

// Đọc một nhóm 3 chữ số. full = true khi phía trước còn nhóm khác (phải đọc "không trăm", "linh").
function readTriple(n, full) {
  const h = Math.floor(n / 100);
  const t = Math.floor(n / 10) % 10;
  const u = n % 10;
  const out = [];
  if (full || h) out.push(DIGITS[h], "trăm");
  if (t > 1) {
    out.push(DIGITS[t], "mươi");
    if (u === 1) out.push("mốt");
    else if (u === 4) out.push("tư");
    else if (u === 5) out.push("lăm");
    else if (u) out.push(DIGITS[u]);
  } else if (t === 1) {
    out.push("mười");
    if (u === 5) out.push("lăm");
    else if (u) out.push(DIGITS[u]);
  } else if (u) {
    if (full || h) out.push("linh");
    out.push(DIGITS[u]);
  }
  return out.join(" ");
}

/** 25990000 -> "Hai mươi lăm triệu chín trăm chín mươi nghìn đồng" */
export function amountInWords(value) {
  let num = Math.max(0, Math.round(Number(value) || 0));
  if (num === 0) return "Không đồng";
  const groups = [];
  while (num > 0) {
    groups.push(num % 1000);
    num = Math.floor(num / 1000);
  }
  const parts = [];
  for (let i = groups.length - 1; i >= 0; i--) {
    if (groups[i] === 0) continue;
    parts.push(`${readTriple(groups[i], i < groups.length - 1)} ${UNITS[i] ?? ""}`.trim());
  }
  const text = `${parts.join(" ")} đồng`;
  return text.charAt(0).toUpperCase() + text.slice(1);
}
