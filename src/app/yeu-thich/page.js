"use client";

import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { useLists } from "@/context/ListsContext";
import { useProducts } from "@/lib/useProducts";

export default function WishlistPage() {
  const { wish } = useLists();
  const { user } = useAuth();
  const { products, loading } = useProducts();
  const items = wish.map((id) => products.find((p) => p.id === id)).filter(Boolean);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8">
      <Breadcrumb items={[{ label: "Sản phẩm yêu thích" }]} />
      <h1 className="mt-3 text-3xl font-extrabold">❤️ Sản phẩm yêu thích</h1>
      <p className="muted mt-1">
        {user
          ? "Bạn sẽ nhận thông báo (trên web và qua email) khi sản phẩm yêu thích được giảm giá."
          : "Đăng nhập để lưu danh sách trên tài khoản và nhận thông báo khi sản phẩm giảm giá."}
      </p>
      {loading ? (
        <p className="mt-6">Đang tải...</p>
      ) : items.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p className="text-lg font-semibold">Chưa có sản phẩm yêu thích.</p>
          <p className="muted text-sm">Bấm biểu tượng ❤️ trên thẻ sản phẩm để lưu lại.</p>
          <Link href="/products" className="btn-primary mt-4">Khám phá sản phẩm</Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {items.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
