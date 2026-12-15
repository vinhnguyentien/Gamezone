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

const font = Be_Vietnam_Pro({
  variable: "--font-be-vietnam",
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata = {
  title: "GameZone – PC Gaming & Máy chơi game",
  description:
    "Cửa hàng PC gaming, laptop gaming, PlayStation, Xbox, Nintendo Switch và phụ kiện.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="vi" className={`${font.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col font-sans">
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
