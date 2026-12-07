import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";

export default function Footer() {
  return (
    <footer className="mt-16 border-t-2 border-gray-100 bg-brand text-white">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-3">
        <div>
          <p className="text-xl font-extrabold">🎮 GameZone</p>
          <p className="mt-2 text-sm opacity-90">
            PC gaming, laptop gaming và máy chơi game chính hãng. Giao hàng toàn
            quốc, bảo hành tận nơi.
          </p>
        </div>
        <div>
          <p className="font-semibold">Danh mục</p>
          <ul className="mt-2 space-y-1 text-sm opacity-90">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="hover:underline">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-semibold">Liên hệ</p>
          <ul className="mt-2 space-y-1 text-sm opacity-90">
            <li>Hotline: 1900 0000 (ví dụ)</li>
            <li>Email: hotro@gamezone.vn (ví dụ)</li>
            <li>Giờ mở cửa: 8:00 – 21:00</li>
          </ul>
        </div>
      </div>
      <p className="border-t border-white/40 py-4 text-center text-xs opacity-90">
        Đồ án thực tập – Website bán PC và máy chơi game (Next.js + Firebase)
      </p>
    </footer>
  );
}
