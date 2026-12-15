import Link from "next/link";
import { SITE_URL } from "@/lib/site";

/**
 * Đường dẫn "Trang chủ / ... / trang hiện tại" + dữ liệu có cấu trúc BreadcrumbList cho Google.
 * items: [{ label, href? }] – mục cuối không cần href.
 */
export default function Breadcrumb({ items, className = "" }) {
  const all = [{ label: "Trang chủ", href: "/" }, ...items];
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((it, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: it.label,
      ...(it.href ? { item: SITE_URL + it.href } : {}),
    })),
  };
  return (
    <nav aria-label="Đường dẫn" className={`muted text-sm ${className}`}>
      <ol className="flex flex-wrap items-center gap-1">
        {all.map((it, i) => (
          <li key={i} className="flex items-center gap-1">
            {i > 0 && <span aria-hidden>/</span>}
            {it.href && i < all.length - 1 ? (
              <Link href={it.href} className="hover:text-brand hover:underline">
                {it.label}
              </Link>
            ) : (
              <span className="text-ink" aria-current={i === all.length - 1 ? "page" : undefined}>
                {it.label}
              </span>
            )}
          </li>
        ))}
      </ol>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
    </nav>
  );
}

/** JSON an toàn để nhúng trong thẻ <script> (chặn chuỗi "</script>"). */
export function jsonLdString(data) {
  return JSON.stringify(data).replace(/</g, "\\u003c");
}
