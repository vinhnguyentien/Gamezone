import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { CONTACT } from "@/lib/contact";
import { POLICIES } from "@/lib/policies";

export default function Footer() {
  return (
    <footer className="mt-16 bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xl font-black tracking-tight text-white">
            GAME<span className="text-brand">ZONE</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-gray-400">
            PC gaming, laptop gaming, máy chơi game và đĩa game chính hãng. Giao hàng toàn quốc, bảo hành tận nơi.
          </p>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">Danh mục</p>
          <ul className="mt-3 grid grid-cols-2 gap-y-1.5 text-sm">
            {CATEGORIES.map((c) => (
              <li key={c.slug}>
                <Link href={`/products?category=${c.slug}`} className="hover:text-brand">
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">Chính sách</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {POLICIES.map((p) => (
              <li key={p.slug}>
                <Link href={`/chinh-sach/${p.slug}`} className="hover:text-brand">
                  {p.title}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">Liên hệ</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            <li>
              Hotline:{" "}
              <a href={`tel:${CONTACT.phone}`} className="font-semibold text-white hover:text-brand">
                {CONTACT.phoneDisplay}
              </a>
            </li>
            <li>
              Email:{" "}
              <a href={`mailto:${CONTACT.email}`} className="font-semibold text-white hover:text-brand">
                {CONTACT.email}
              </a>
            </li>
            <li>Giờ mở cửa: {CONTACT.hours}</li>
          </ul>
        </div>
      </div>
      <div className="space-y-1 border-t border-white/10 px-4 py-5 text-center text-xs text-gray-400">
        <p>Đồ án thực tập – Website bán PC và máy chơi game (Next.js + Firebase)</p>
        <p>
          Hình ảnh sản phẩm thuộc bản quyền của các tác giả và chủ sở hữu –{" "}
          <Link href="/nguon-anh" className="font-semibold text-gray-200 underline hover:text-brand">
            xem nguồn hình ảnh
          </Link>
          .
        </p>
        <p className="mx-auto mt-3 w-fit rounded-full border border-brand/60 bg-brand/10 px-4 py-1 text-sm font-semibold text-white">
          ⚠️ Đây chỉ là một đồ án thực tập, không phải trang web bán hàng thật sự.
        </p>
      </div>
    </footer>
  );
}
