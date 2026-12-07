"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import OrderCard from "@/components/OrderCard";
import { getOrdersByUser } from "@/lib/store";

export default function OrdersPage() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState(null);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/orders");
      return;
    }
    getOrdersByUser(user.uid).then(setOrders);
  }, [loading, user, router]);

  if (!orders) return <p className="p-10 text-center">Đang tải...</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Đơn hàng của tôi</h1>
      {orders.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p>Bạn chưa có đơn hàng nào.</p>
          <Link href="/products" className="btn-primary mt-4">
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((o) => (
            <OrderCard key={o.id} order={o} />
          ))}
        </div>
      )}
    </div>
  );
}
