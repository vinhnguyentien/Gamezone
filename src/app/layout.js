import { Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ChatBot from "@/components/ChatBot";
import MiniCart from "@/components/MiniCart";
import CompareBar from "@/components/CompareBar";
import { ListsProvider } from "@/context/ListsContext";
import { Suspense } from "react";
import { SITE_URL } from "@/lib/site";
import { CONTACT } from "@/lib/contact";
import { jsonLdString } from "@/components/Breadcrumb";

const font = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: "GameZone – PC Gaming & Máy chơi game",
  description:
    "Cửa hàng PC gaming, laptop gaming, PlayStation, Xbox, Nintendo Switch, linh kiện PC, màn hình và phụ kiện.",
  alternates: { canonical: "/" },
  openGraph: { siteName: "GameZone", locale: "vi_VN", type: "website" },
};

export const viewport = { themeColor: "#e11d48" };

// Dữ liệu có cấu trúc Organization (thông tin cửa hàng cho Google)
const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "GameZone",
  url: SITE_URL,
  logo: `${SITE_URL}/icon-512.png`,
  contactPoint: { "@type": "ContactPoint", telephone: CONTACT.phone, contactType: "customer service", areaServed: "VN", availableLanguage: "Vietnamese" },
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${font.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(orgJsonLd) }} />
        <AuthProvider>
          <CartProvider>
            <ListsProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <MiniCart />
              <Suspense fallback={null}>
                <CompareBar />
              </Suspense>
              <ChatBot />
            </ListsProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
