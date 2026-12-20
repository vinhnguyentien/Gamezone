"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useLists } from "@/context/ListsContext";
import { QUICK_LINKS } from "@/lib/site";
import SearchBar from "@/components/SearchBar";
import MegaMenu from "@/components/MegaMenu";
import { isFirebaseEnabled } from "@/lib/firebase";
import { SHIPPING_FREE_FROM } from "@/lib/shop";
import { formatPrice } from "@/lib/format";
import Avatar from "@/components/Avatar";
import { getNotifications } from "@/lib/store";

export default function Header() {
  const { count, openDrawer } = useCart();
  const { wish } = useLists();
  const { user, isAdmin, isTeam, logout, profile } = useAuth();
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

  return (
    <header className="sticky top-0 z-40 bg-white shadow-sm">
      {/* Dải thông báo mảnh phía trên */}
      <div className="bg-brand px-4 py-1 text-xs font-medium text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-center gap-4 xl:justify-between">
          <span>
            {isFirebaseEnabled
              ? `Miễn phí vận chuyển cho đơn hàng từ ${formatPrice(SHIPPING_FREE_FROM)}`
              : "Chế độ demo: dữ liệu lưu trong trình duyệt. Điền cấu hình Firebase vào file .env.local để dùng dữ liệu thật."}
          </span>
          {/* Lối tắt dịch vụ */}
          <nav aria-label="Dịch vụ" className="hidden items-center gap-4 xl:flex">
            {QUICK_LINKS.map((l) => (
              <Link key={l.href} href={l.href} className="whitespace-nowrap opacity-90 hover:underline hover:opacity-100">
                {l.icon} {l.label}
              </Link>
            ))}
          </nav>
        </div>
      </div>

      <div className="mx-auto flex max-w-7xl items-center gap-6 px-4 py-3">
        <Link href="/" className="flex shrink-0 items-baseline gap-1.5">
          <span className="text-2xl font-black tracking-tight text-brand">GAMEZONE</span>
          <span className="hidden text-[10px] font-bold uppercase tracking-widest text-gray-400 sm:inline">PC & Console</span>
        </Link>

        <SearchBar className="hidden flex-1 md:block" />

        <nav className="ml-auto flex items-center gap-5 text-xs font-semibold text-gray-700">
          {isTeam && (
            <Link href="/admin" className="flex flex-col items-center gap-0.5 hover:text-brand">
              <span className="text-lg leading-none">⚙️</span>
              {isAdmin ? "QUẢN TRỊ" : "NHÂN VIÊN"}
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
          <Link href="/yeu-thich" className="relative hidden flex-col items-center gap-0.5 hover:text-brand sm:flex">
            <span className="text-lg leading-none">❤️</span>YÊU THÍCH
            {wish.length > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {wish.length}
              </span>
            )}
          </Link>
          <button onClick={openDrawer} className="relative flex flex-col items-center gap-0.5 hover:text-brand" aria-label={`Giỏ hàng (${count} sản phẩm)`}>
            <span className="text-lg leading-none">🛒</span>GIỎ HÀNG
            {count > 0 && (
              <span className="absolute -right-2 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-brand px-1 text-[11px] font-bold text-white">
                {count}
              </span>
            )}
          </button>
        </nav>
      </div>

      {/* Ô tìm kiếm trên điện thoại */}
      <div className="px-4 pb-3 md:hidden">
        <SearchBar />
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
  const active = pathname === "/products" ? params.get("category") ?? "all" : pathname;
  return <MegaMenu active={active} />;
}

function CategoryNav({ active }) {
  return <MegaMenu active={active} />;
}
