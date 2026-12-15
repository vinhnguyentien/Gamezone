import { SITE_URL } from "@/lib/site";

export default function robots() {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api/", "/checkout", "/cart", "/tai-khoan", "/orders"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
