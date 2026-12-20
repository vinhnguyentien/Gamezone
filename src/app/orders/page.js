"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/context/AuthContext";
import OrderCard from "@/components/OrderCard";
import { createVnpayPayment, getOrdersByUser, updateOrderStatus } from "@/lib/store";
import { ORDER_HOLD_MINUTES } from "@/lib/shop";
import { PREPAID_METHODS } from "@/lib/format";

const PAYMENT_MESSAGES = {
  success: { text: "Thanh toán VNPay thành công! Cảm ơn bạn đã mua hàng.", cls: "bg-green-100 text-green-800" },
  failed: { text: "Thanh toán chưa thành công hoặc đã bị hủy. Bạn có thể thử thanh toán lại.", cls: "bg-yellow-100 text-yellow-800" },
  refund: { text: "Đơn đã quá hạn và bị hủy trước khi thanh toán xong. Cửa hàng sẽ hoàn tiền cho bạn trong 5 – 15 ngày làm việc.", cls: "bg-yellow-100 text-yellow-800" },
  invalid: { text: "Không xác minh được kết quả thanh toán. Vui lòng kiểm tra lại đơn hàng.", cls: "bg-red-100 text-red-800" },
};

export default function OrdersPage() {
  return (
    <Suspense fallback={<p className="p-10 text-center">Đang tải...</p>}>
      <Orders />
    </Suspense>
  );
}

function Orders() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading } = useAuth();
  const [orders, setOrders] = useState(null);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState("");
  const payment = PAYMENT_MESSAGES[params.get("payment")];

  const load = useCallback(() => getOrdersByUser(user.uid).then(setOrders), [user]);

  useEffect(() => {
    if (loading) return;
    if (!user) {
      router.replace("/login?next=/orders");
      return;
    }
    load();
  }, [loading, user, router, load]);

  async function cancel(order) {
    if (!confirm(`Hủy đơn #${order.id}?`)) return;
    setBusy(order.id);
    setError("");
    try {
      await updateOrderStatus(order.id, "cancelled");
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  }

  async function payAgain(order) {
    setBusy(order.id);
    setError("");
    try {
      window.location.assign(await createVnpayPayment(order.id));
    } catch (err) {
      setError(err.message);
      setBusy(null);
    }
  }

  // Mở từ trang tài khoản (/orders#don-xxx): cuộn tới đúng đơn sau khi tải xong
  useEffect(() => {
    if (!orders || !window.location.hash) return;
    document.getElementById(decodeURIComponent(window.location.hash.slice(1)))?.scrollIntoView({ block: "start" });
  }, [orders]);

  if (!orders) return <p className="p-10 text-center">Đang tải...</p>;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="text-3xl font-extrabold">Đơn hàng của tôi</h1>
      {payment && <p className={`mt-4 rounded-xl p-4 font-semibold ${payment.cls}`}>{payment.text}</p>}
      {error && <p className="mt-4 rounded-xl bg-red-100 p-4 font-semibold text-red-800">{error}</p>}
      {orders.length === 0 ? (
        <div className="card mt-6 p-10 text-center">
          <p>Bạn chưa có đơn hàng nào.</p>
          <Link href="/products" className="btn-primary mt-4">
            Mua sắm ngay
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {orders.map((o) => {
            const canCancel = o.status === "pending" && o.paymentStatus !== "paid";
            const canPay = o.status === "pending" && PREPAID_METHODS.includes(o.paymentMethod) && o.paymentStatus !== "paid";
            return (
              <OrderCard key={o.id} order={o}>
                {(canCancel || canPay) && (
                  <div className="mt-3 flex flex-wrap items-center justify-end gap-2 border-t-2 border-gray-100 pt-3">
                    {canPay && (
                      <p className="mr-auto text-xs text-amber-700">
                        ⏰ Đơn tự hủy lúc{" "}
                        {new Date(o.createdAt + ORDER_HOLD_MINUTES * 60000).toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })}{" "}
                        nếu chưa thanh toán
                      </p>
                    )}
                    {canPay && o.paymentMethod === "qr" && (
                      <Link href={`/orders/${o.id}/thanh-toan`} className="btn-primary text-sm">
                        Quét mã QR thanh toán
                      </Link>
                    )}
                    {canPay && o.paymentMethod === "vnpay" && (
                      <button disabled={busy === o.id} onClick={() => payAgain(o)} className="btn-primary text-sm">
                        Thanh toán VNPay
                      </button>
                    )}
                    {canCancel && (
                      <button disabled={busy === o.id} onClick={() => cancel(o)} className="btn-outline text-sm">
                        Hủy đơn
                      </button>
                    )}
                  </div>
                )}
              </OrderCard>
            );
          })}
        </div>
      )}
    </div>
  );
}
