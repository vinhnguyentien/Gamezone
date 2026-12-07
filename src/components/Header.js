"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { CATEGORIES } from "@/lib/categories";
import { isFirebaseEnabled } from "@/lib/firebase";

export default function Header() {
  const router = useRouter();
  const [q, setQ] = useState("");
  const { count } = useCart();
  const { user, isAdmin, logout } = useAuth();

  function onSearch(e) {
    e.preventDefault();
    router.push(`/products?q=${encodeURIComponent(q.trim())}`);
  }

  return (
    <header className="sticky top-0 z-40 border-b-2 border-gray-100 bg-brand text-white shadow-md">
      {!isFirebaseEnabled && (
        <div className="bg-white/90 px-4 py-1 text-center text-xs font-medium text-brand-dark">
          Chế độ demo: dữ liệu lưu trong trình duyệt. Điền cấu hình Firebase vào
          file .env.local để dùng dữ liệu thật.
        </div>
      )}
      <div className="mx-auto flex max-w-7xl items-center gap-4 px-4 py-3">
        <Link href="/" className="shrink-0 text-2xl font-extrabold tracking-tight">
          🎮 Game<span className="font-light">Zone</span>
        </Link>

        <form onSubmit={onSearch} className="hidden flex-1 md:flex">
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Tìm PC, PS5, Xbox, Switch..."
            className="input"
          />
        </form>

        <nav className="ml-auto flex items-center gap-4 text-sm font-medium">
          {isAdmin && (
            <Link href="/admin" className="rounded-md bg-black/20 px-2 py-1 hover:bg-black/30">
              Quản trị
            </Link>
          )}
          {user ? (
            <>
              <Link href="/orders" className="hover:underline">
                Đơn hàng
              </Link>
              <Link href="/tai-khoan" className="hover:underline" title="Tài khoản của tôi">
                <span className="hidden lg:inline">👤 {user.name}</span>
                <span className="lg:hidden">Tài khoản</span>
              </Link>
              <button onClick={logout} className="hover:underline">
                Đăng xuất
              </button>
            </>
          ) : (
            <Link href="/login" className="hover:underline">
              Đăng nhập
            </Link>
          )}
          <Link
            href="/cart"
            className="relative inline-flex items-center gap-2 rounded-lg border-2 border-white bg-white px-3 py-1.5 font-semibold text-brand hover:bg-brand-soft"
          >
            🛒 Giỏ hàng
            {count > 0 && (
              <span className="absolute -right-2 -top-2 flex h-5 min-w-5 items-center justify-center rounded-full border-2 border-white bg-brand px-1 text-xs font-bold text-white">
                {count}
              </span>
            )}
          </Link>
        </nav>
      </div>

      <div className="border-t-2 border-gray-100/60 bg-brand-dark/30">
        <div className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 py-2 text-sm">
          <Link
            href="/products"
            className="whitespace-nowrap rounded-full border border-white/70 px-3 py-1 hover:bg-white hover:text-brand"
          >
            Tất cả
          </Link>
          {CATEGORIES.map((c) => (
            <Link
              key={c.slug}
              href={`/products?category=${c.slug}`}
              className="whitespace-nowrap rounded-full border border-white/70 px-3 py-1 hover:bg-white hover:text-brand"
            >
              {c.icon} {c.name}
            </Link>
          ))}
        </div>
      </div>
    </header>
  );
}
