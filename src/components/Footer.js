import Link from "next/link";
import { CATEGORIES } from "@/lib/categories";
import { CONTACT } from "@/lib/contact";
import { POLICIES } from "@/lib/policies";
import { QUICK_LINKS } from "@/lib/site";

// Chỉ hiện những cách thanh toán website THẬT SỰ hỗ trợ (qua VNPay hoặc COD)
const PAYMENTS = ["VNPay", "VNPAY-QR", "ATM nội địa", "Visa", "Mastercard", "JCB", "Tiền mặt (COD)"];

export default function Footer() {
  return (
    <footer className="mt-16 bg-gray-900 text-gray-300">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <p className="text-xl font-black tracking-tight text-white">
            GAME<span className="text-brand">ZONE</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-gray-400">
            PC gaming, laptop gaming, máy chơi game, linh kiện và đĩa game chính hãng. Giao hàng toàn quốc, bảo hành tận nơi.
          </p>
          <ul className="mt-4 space-y-1.5 text-sm">
            <li>
              Hotline:{" "}
              <a href={`tel:${CONTACT.phone}`} className="font-semibold text-white hover:text-brand">{CONTACT.phoneDisplay}</a>
            </li>
            <li>
              Email:{" "}
              <a href={`mailto:${CONTACT.email}`} className="font-semibold text-white hover:text-brand">{CONTACT.email}</a>
            </li>
            <li>Giờ mở cửa: {CONTACT.hours}</li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">Chính sách</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {POLICIES.map((p) => (
              <li key={p.slug}>
                <Link href={`/chinh-sach/${p.slug}`} className="hover:text-brand">{p.title}</Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">Thông tin & dịch vụ</p>
          <ul className="mt-3 space-y-1.5 text-sm">
            {QUICK_LINKS.map((l) => (
              <li key={l.href}>
                <Link href={l.href} className="hover:text-brand">{l.label}</Link>
              </li>
            ))}
            <li><Link href="/huong-dan-mua-hang" className="hover:text-brand">Hướng dẫn mua hàng</Link></li>
            <li><Link href="/tra-gop" className="hover:text-brand">Mua trả góp</Link></li>
            <li><Link href="/so-sanh" className="hover:text-brand">So sánh sản phẩm</Link></li>
          </ul>
        </div>
        <div>
          <p className="text-sm font-bold uppercase tracking-wider text-white">Hỗ trợ thanh toán</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {PAYMENTS.map((p) => (
              <li key={p} className="rounded-md bg-white px-2 py-1 text-[11px] font-bold text-gray-800">{p}</li>
            ))}
          </ul>
          <p className="mt-5 text-sm font-bold uppercase tracking-wider text-white">Vận chuyển</p>
          <p className="mt-2 text-sm text-gray-400">Giao nhanh 2 giờ nội thành, 1 – 4 ngày toàn quốc. Miễn phí đơn từ 2.000.000đ.</p>
        </div>
      </div>

      {/* Danh mục sản phẩm đầy đủ */}
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-wrap gap-x-5 gap-y-2 px-4 py-5 text-sm">
          <span className="font-bold text-white">Danh mục:</span>
          {CATEGORIES.map((c) => (
            <Link key={c.slug} href={`/products?category=${c.slug}`} className="hover:text-brand">{c.name}</Link>
          ))}
          <Link href="/products?used=1" className="hover:text-brand">Hàng cũ giá tốt</Link>
          <Link href="/build-pc" className="hover:text-brand">Build PC</Link>
        </div>
      </div>

      <div className="space-y-1 border-t border-white/10 px-4 py-5 text-center text-xs text-gray-400">
        <p>Đồ án thực tập – Website bán PC và máy chơi game (Next.js + Firebase). Không phải doanh nghiệp đăng ký kinh doanh.</p>
        <p>
          Hình ảnh sản phẩm thuộc bản quyền của các tác giả và chủ sở hữu –{" "}
          <Link href="/nguon-anh" className="font-semibold text-gray-200 underline hover:text-brand">xem nguồn hình ảnh</Link>.
        </p>
        <p className="mx-auto mt-3 w-fit rounded-full border border-brand/60 bg-brand/10 px-4 py-1 text-sm font-semibold text-white">
          ⚠️ Đây chỉ là một đồ án thực tập, không phải trang web bán hàng thật sự.
        </p>
      </div>
    </footer>
  );
}
