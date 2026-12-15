// Danh mục sản phẩm. "tile" là màu ô danh mục ở trang chủ (mỗi nền tảng một màu nhận diện).
export const CATEGORIES = [
  { slug: "pc-gaming", name: "PC Gaming", icon: "🖥️", tile: "bg-slate-800" },
  { slug: "laptop-gaming", name: "Laptop Gaming", icon: "💻", tile: "bg-indigo-600" },
  { slug: "playstation", name: "PlayStation", icon: "🎮", tile: "bg-blue-600" },
  { slug: "xbox", name: "Xbox", icon: "🎯", tile: "bg-green-600" },
  { slug: "nintendo", name: "Nintendo", icon: "🕹️", tile: "bg-rose-600" },
  { slug: "dia-game", name: "Đĩa game", icon: "💿", tile: "bg-violet-600" },
  { slug: "phu-kien", name: "Phụ kiện", icon: "🎧", tile: "bg-gray-700" },
  { slug: "linh-kien", name: "Linh kiện PC", icon: "🧩", tile: "bg-amber-600" },
  { slug: "man-hinh", name: "Màn hình", icon: "🖥", tile: "bg-cyan-700" },
];

// Linh kiện cho trang Build PC (product.part.type)
export const PART_TYPES = [
  { type: "cpu", name: "CPU", icon: "🧠", required: true },
  { type: "mainboard", name: "Mainboard", icon: "🔲", required: true },
  { type: "ram", name: "RAM", icon: "📏", required: true },
  { type: "vga", name: "Card đồ họa (VGA)", icon: "🎴", required: false },
  { type: "ssd", name: "Ổ cứng SSD", icon: "💾", required: true },
  { type: "psu", name: "Nguồn (PSU)", icon: "🔌", required: true },
  { type: "case", name: "Vỏ case", icon: "🗄️", required: true },
  { type: "cooler", name: "Tản nhiệt CPU", icon: "❄️", required: false },
];

/** Hàng đã qua sử dụng (trang "Hàng cũ giá tốt"). */
export function isUsed(product) {
  return /đã qua sử dụng|\(cũ\)/i.test(String(product?.name ?? ""));
}

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug) ?? { slug, name: "Khác", icon: "📦", tile: "bg-gray-500" };
}
