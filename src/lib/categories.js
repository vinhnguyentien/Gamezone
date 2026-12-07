// Danh mục sản phẩm. "tile" là màu ô danh mục ở trang chủ (mỗi nền tảng một màu nhận diện).
export const CATEGORIES = [
  { slug: "pc-gaming", name: "PC Gaming", icon: "🖥️", tile: "bg-slate-800" },
  { slug: "laptop-gaming", name: "Laptop Gaming", icon: "💻", tile: "bg-indigo-600" },
  { slug: "playstation", name: "PlayStation", icon: "🎮", tile: "bg-blue-600" },
  { slug: "xbox", name: "Xbox", icon: "🎯", tile: "bg-green-600" },
  { slug: "nintendo", name: "Nintendo", icon: "🕹️", tile: "bg-rose-600" },
  { slug: "dia-game", name: "Đĩa game", icon: "💿", tile: "bg-violet-600" },
  { slug: "phu-kien", name: "Phụ kiện", icon: "🎧", tile: "bg-gray-700" },
];

export function getCategory(slug) {
  return CATEGORIES.find((c) => c.slug === slug) ?? { slug, name: "Khác", icon: "📦", tile: "bg-gray-500" };
}
