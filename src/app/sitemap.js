import { SITE_URL } from "@/lib/site";
import { CATEGORIES } from "@/lib/categories";
import { POLICIES } from "@/lib/policies";
import { POSTS } from "@/lib/posts";
import { sampleProducts } from "@/lib/sampleProducts";

// Sơ đồ trang cho Google (dùng danh sách sản phẩm mẫu – trùng mã với sản phẩm trên cửa hàng)
export default function sitemap() {
  const pages = [
    "",
    "/products",
    "/build-pc",
    "/so-sanh",
    "/tin-tuc",
    "/showroom",
    "/tra-cuu-don-hang",
    "/tra-cuu-bao-hanh",
    "/thu-cu-doi-moi",
    "/dich-vu-tan-nha",
    "/ho-tro-sua-chua",
    "/huong-dan-mua-hang",
    "/tra-gop",
    "/chinh-sach",
  ];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "daily", priority: p === "" ? 1 : 0.7 })),
    ...CATEGORIES.map((c) => ({ url: `${SITE_URL}/products?category=${c.slug}`, changeFrequency: "daily", priority: 0.8 })),
    ...sampleProducts.map((p) => ({ url: `${SITE_URL}/products/${p.id}`, changeFrequency: "weekly", priority: 0.6 })),
    ...POLICIES.map((p) => ({ url: `${SITE_URL}/chinh-sach/${p.slug}`, changeFrequency: "monthly", priority: 0.3 })),
    ...POSTS.map((p) => ({ url: `${SITE_URL}/tin-tuc/${p.slug}`, lastModified: p.date, changeFrequency: "monthly", priority: 0.5 })),
  ];
}
