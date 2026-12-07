"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { CATEGORIES } from "@/lib/categories";
import { isFirebaseEnabled } from "@/lib/firebase";
import { SHIPPING_FREE_FROM } from "@/lib/shop";
import { formatPrice } from "@/lib/format";
import Avatar from "@/components/Avatar";
import { getNotifications } from "@/lib/store";

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { count } = useCart();
  const { user, isAdmin, logout, profile } = useAuth();
  const [unread, setUnread] = useState(0);

  // Đếm thông báo chưa đọc (tải lại mỗi phút, khi quay lại tab, hoặc khi vừa đọc/đặt hàng xong)
  useEffect(() => {
    if (!user) return;
    let alive = true;
    const load = () =>
      getNotifications(user.uid)
        .then((list) => alive && setUnread(list.filter((n) => !n.read).length))
        .catch(() => {});
    load();
    const timer = setInterval(load, 60_000);
    window.addEventListener("gz-notifications", load);
    window.addEventListener("focus", load);
    return () => {
      alive = false;
      clearInterval(timer);
      window.removeEventListener("gz-notifications", load);
      window.removeEventListener("focus", load);
    };
  }, [user]);

  function onSearch(e) {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Dải thông báo mảnh phía trên */}
      <div className="bg-brand px-4 py-1 text-center text-xs font-medium text-white">
        {isFirebaseEnabled
          ? `Miễn phí vận chuyển cho đơn hàng từ ${formatPrice(SHIPPING_FREE_FROM)}`
          : "Chế độ demo: dữ liệu lưu trong trình duyệt. Điền cấu hình Firebase vào file .env.local để dùng dữ liệu thật."}
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-baseline gap-1.5">
          <span className="text-2xl font-black tracking-tight text-brand">GAMEZONE</span>
          <span className="hidden text-[10px] font-bold uppercase tracking-widest text-gray-400 sm:inline">PC & Console</span>
        </Link>

        <form onSubmit={onSearch} className="relative hidden flex-1 md:flex">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm máy tính, máy chơi game, phụ kiện..."
            className="w-full rounded-full border-2 border-brand/70 bg-white py-2 pl-5 pr-12 text-sm outline-none transition focus:border-brand"
          />
          <button aria-label="Tìm kiếm" className="absolute right-1.5 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full text-brand hover:bg-brand-soft">
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.5"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
          </button>
        </form>

        <nav className="ml-auto flex items-center gap-5 text-xs font-semibold text-gray-700">
          {isAdmin && (
            <Link href="/admin" className="flex flex-col items-center gap-0.5 hover:text-brand">
              <span className="text-lg leading-none">⚙️</span>QUẢN TRỊ
            </Link>
          )}
          {user ? (
            <>
              <Link href="/tai-khoan?tab=thong-bao" className="relative flex flex-col items-center gap-0.5 hover:text-brand">
                <span className="text-lg leading-none">🔔</span>THÔNG BÁO
                {unread > 0 && (
                  <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                    {unread}
                  </span>
                )}
              </Link>
              <Link href="/tai-khoan?tab=don-hang" className="flex flex-col items-center gap-0.5 hover:text-brand">
                <span className="text-lg leading-none">🧾</span>ĐƠN HÀNG
              </Link>
              <Link href="/tai-khoan" className="flex flex-col items-center gap-0.5 hover:text-brand" title={profile?.username}>
                {profile ? <Avatar profile={profile} size={22} className="ring-0" /> : <span className="text-lg leading-none">👤</span>}
                <span className="max-w-20 truncate">{profile?.username ?? "TÀI KHOẢN"}</span>
              </Link>
              <button onClick={logout} className="hidden flex-col items-center gap-0.5 hover:text-brand sm:flex">
                <span className="text-lg leading-none">↪</span>ĐĂNG XUẤT
              </button>
            </>
          ) : (
            <Link href="/login" className="flex flex-col items-center gap-0.5 hover:text-brand">
              <span className="text-lg leading-none">👤</span>ĐĂNG NHẬP
            </Link>
          )}
          <Link href="/cart" className="relative flex flex-col items-center gap-0.5 hover:text-brand">
            <span className="text-lg leading-none">🛒</span>GIỎ HÀNG
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>

      <div className="border-t border-gray-100 bg-gray-50">
        <Suspense fallback={<CategoryNav active={null} />}>
          <CategoryNavWithParams />
        </Suspense>
      </div>
    </header>
  );
}

function CategoryNavWithParams() {
  const pathname = usePathname();
  const params = useSearchParams();
  const active = pathname === "/products" ? params.get("category") ?? "all" : null;
  return <CategoryNav active={active} />;
}

function CategoryNav({ active }) {
  const item = (slug, label, href) => (
    <Link
      key={slug}
      href={href}
      className={`whitespace-nowrap border-b-2 px-3 py-2.5 text-[13px] font-bold uppercase tracking-wide transition ${
        active === slug ? "border-brand text-brand" : "border-transparent text-gray-700 hover:text-brand"
      }`}
    >
      {label}
    </Link>
  );
  return (
    <nav className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-2">
      {item("all", "Tất cả", "/products")}
      {CATEGORIES.map((c) => item(c.slug, c.name, `/products?category=${c.slug}`))}
    </nav>
  );
}
