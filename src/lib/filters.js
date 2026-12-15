// Bộ lọc dùng chung cho trang danh mục, mega-menu và chatbot.
import { isUsed } from "./categories";

export const PRICE_RANGES = [
  { value: "all", label: "Mọi mức giá", min: 0, max: Infinity },
  { value: "u5", label: "Dưới 5 triệu", min: 0, max: 5_000_000 },
  { value: "5-15", label: "5 – 15 triệu", min: 5_000_000, max: 15_000_000 },
  { value: "15-30", label: "15 – 30 triệu", min: 15_000_000, max: 30_000_000 },
  { value: "o30", label: "Trên 30 triệu", min: 30_000_000, max: Infinity },
];

export const SORTS = [
  { value: "popular", label: "Phổ biến" },
  { value: "new", label: "Mới nhất" },
  { value: "asc", label: "Giá tăng dần" },
  { value: "desc", label: "Giá giảm dần" },
  { value: "discount", label: "Giảm nhiều nhất" },
  { value: "name", label: "Tên A → Z" },
];

// Thông số được dùng làm bộ lọc (nếu sản phẩm trong danh mục có thông số đó).
// Mỗi thông số rút gọn giá trị về nhóm dễ chọn, ví dụ "Intel Core i5-12400F" -> "Intel Core i5".
export const SPEC_FILTERS = [
  { label: "CPU", group: groupCpu },
  { label: "RAM", group: (v) => (v.match(/\d+\s*GB/i)?.[0].replace(/\s/g, "").toUpperCase() ?? null) },
  { label: "VGA", group: groupGpu },
  { label: "GPU", group: groupGpu },
  { label: "Màn hình", group: (v) => v.match(/\d{2}(\.\d)?\s*inch/i)?.[0].replace(/\s/g, " ") ?? null },
  { label: "Kích thước", group: (v) => v.match(/\d{2}(\.\d)?\s*inch/i)?.[0] ?? null },
  { label: "Độ phân giải", group: (v) => v.replace(/\s*\(.*\)/, "") },
  { label: "Tần số quét", group: (v) => v.match(/\d+\s*Hz/i)?.[0] ?? null },
  { label: "Tấm nền", group: (v) => v },
  { label: "Socket", group: (v) => v },
  { label: "Loại RAM", group: (v) => v.match(/DDR\d/i)?.[0].toUpperCase() ?? null },
  { label: "Hệ máy", group: (v) => v },
  { label: "Thể loại", group: (v) => v.split(/[,/–-]/)[0].trim() },
];

function groupCpu(v) {
  const intel = v.match(/(Core\s+(Ultra\s+)?i?\d)/i);
  if (intel) return `Intel ${intel[1].replace(/\s+/g, " ")}`;
  const ryzen = v.match(/Ryzen\s+\d/i);
  if (ryzen) return `AMD ${ryzen[0]}`;
  return null;
}

function groupGpu(v) {
  const m = v.match(/(RTX|GTX|RX)\s*\d{3,4}/i);
  return m ? m[0].toUpperCase().replace(/\s+/, " ") : null;
}

/** Giá trị nhóm của 1 thông số trên sản phẩm (hoặc null). */
export function specGroup(product, label) {
  const f = SPEC_FILTERS.find((x) => x.label === label);
  const raw = product.specs?.find((s) => s.label === label)?.value;
  return f && raw ? f.group(raw) : null;
}

/** Các bộ lọc thông số có ý nghĩa cho danh sách sản phẩm: [{ label, options: [{ value, count }] }] */
export function specFacets(products) {
  return SPEC_FILTERS.map(({ label }) => {
    const counts = new Map();
    for (const p of products) {
      const g = specGroup(p, label);
      if (g) counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    const options = [...counts].map(([value, count]) => ({ value, count })).sort((a, b) => a.value.localeCompare(b.value, "vi", { numeric: true }));
    return { label, options };
  }).filter((f) => f.options.length >= 2);
}

export function discountPct(p) {
  return p.oldPrice > p.price ? (1 - p.price / p.oldPrice) * 100 : 0;
}

/** Sắp xếp danh sách sản phẩm (trả về mảng mới). */
export function sortProducts(list, sort) {
  const out = [...list];
  const inStockFirst = (a, b) => (b.stock > 0) - (a.stock > 0);
  const sorters = {
    popular: (a, b) => inStockFirst(a, b) || (b.sold ?? 0) - (a.sold ?? 0) || (b.featured ? 1 : 0) - (a.featured ? 1 : 0),
    new: (a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0),
    asc: (a, b) => a.price - b.price,
    desc: (a, b) => b.price - a.price,
    discount: (a, b) => discountPct(b) - discountPct(a),
    name: (a, b) => a.name.localeCompare(b.name, "vi"),
  };
  return sorters[sort] ? out.sort(sorters[sort]) : out;
}

export { isUsed };
