// Thông tin chung của website (dùng cho SEO, sitemap, dữ liệu có cấu trúc).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://gamezone-six-umber.vercel.app").replace(/\/$/, "");
export const SITE_NAME = "GameZone";

// Lối tắt dịch vụ (đầu trang, chân trang)
export const QUICK_LINKS = [
  { href: "/tra-cuu-don-hang", label: "Tra cứu đơn hàng", icon: "📦" },
  { href: "/tra-cuu-bao-hanh", label: "Tra cứu bảo hành", icon: "🛡️" },
  { href: "/ho-tro-sua-chua", label: "Sửa chữa & bảo hành", icon: "🛠️" },
  { href: "/showroom", label: "Showroom", icon: "📍" },
  { href: "/thu-cu-doi-moi", label: "Thu cũ đổi mới", icon: "♻️" },
  { href: "/dich-vu-tan-nha", label: "Dịch vụ tận nhà", icon: "🏠" },
  { href: "/build-pc", label: "Build PC", icon: "🧩" },
  { href: "/tin-tuc", label: "Tin tức", icon: "📰" },
];
