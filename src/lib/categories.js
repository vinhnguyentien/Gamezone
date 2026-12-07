export const CATEGORIES = [
  {
    slug: "pc-gaming",
    name: "PC Gaming",
    icon: "🖥️",
  },
  {
    slug: "laptop-gaming",
    name: "Laptop Gaming",
    icon: "💻",
  },
  {
    slug: "playstation",
    name: "PlayStation",
    icon: "🎮",
  },
  {
    slug: "xbox",
    name: "Xbox",
    icon: "🎯",
  },
  {
    slug: "nintendo",
    name: "Nintendo",
    icon: "🕹️",
  },
  {
    slug: "phu-kien",
    name: "Phụ kiện",
    icon: "🎧",
  },
];

export function getCategory(slug) {
  return (
    CATEGORIES.find((c) => c.slug === slug) ?? {
      slug,
      name: "Khác",
      icon: "📦",
    }
  );
}
