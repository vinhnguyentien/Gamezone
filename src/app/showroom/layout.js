import { jsonLdString } from "@/components/Breadcrumb";
import { SHOWROOMS } from "@/lib/showrooms";
import { CONTACT } from "@/lib/contact";

export const metadata = {
  title: "Hệ thống showroom – GameZone",
  description: "Danh sách showroom GameZone tại Hà Nội, TP. Hồ Chí Minh, Đà Nẵng kèm bản đồ.",
  alternates: { canonical: "/showroom" },
};

// Dữ liệu có cấu trúc LocalBusiness cho từng showroom
const jsonLd = SHOWROOMS.map((s) => ({
  "@context": "https://schema.org",
  "@type": "ElectronicsStore",
  name: s.name,
  address: { "@type": "PostalAddress", addressLocality: s.city, addressCountry: "VN", streetAddress: s.address },
  geo: { "@type": "GeoCoordinates", latitude: s.lat, longitude: s.lon },
  telephone: CONTACT.phone,
  openingHours: "Mo-Su 08:00-21:00",
}));

export default function Layout({ children }) {
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(jsonLd) }} />
      {children}
    </>
  );
}
