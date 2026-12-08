// Tạo đơn trên máy chủ: giá lấy từ cơ sở dữ liệu (khách không sửa được),
// kiểm tra và trừ tồn kho trong một transaction để không bán quá số hàng còn.
import { FieldValue } from "firebase-admin/firestore";
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";
import { MAX_PENDING_ORDERS, shippingFor } from "../shop";
import { applySale, warrantyFor } from "../sale";

export { validateOrderInput } from "./validate";
export { changeOrderStatus, getOwnOrder } from "./orderStatus";

export async function createOrder(user, input) {
  const db = adminDb();

  // Không cho giữ quá nhiều đơn chưa thanh toán cùng lúc (chống "ôm hàng" làm hết kho)
  const pending = await db.collection("orders").where("userId", "==", user.uid).where("status", "==", "pending").get();
  const unpaid = pending.docs.filter((d) => d.data().paymentStatus !== "paid").length;
  if (unpaid >= MAX_PENDING_ORDERS) {
    throw new HttpError(
      429,
      `Bạn đang có ${unpaid} đơn chưa thanh toán/chưa xác nhận. Vui lòng thanh toán hoặc hủy bớt trước khi đặt thêm.`
    );
  }
  const orderRef = db.collection("orders").doc();

  await db.runTransaction(async (tx) => {
    const refs = input.items.map((i) => db.collection("products").doc(i.id));
    const snaps = await tx.getAll(...refs);

    const lines = snaps.map((snap, idx) => {
      const want = input.items[idx].qty;
      if (!snap.exists) throw new HttpError(409, "Có sản phẩm không còn bán, vui lòng cập nhật giỏ hàng.");
      // Giá đang áp dụng (đã tính khuyến mãi theo thời gian) – tính trên máy chủ
      const p = applySale(snap.data());
      if ((p.stock ?? 0) < want) throw new HttpError(409, `"${p.name}" chỉ còn ${p.stock ?? 0} sản phẩm.`);
      return { id: snap.id, name: p.name, price: Number(p.price) || 0, qty: want, warranty: warrantyFor(p) };
    });

    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const shipping = shippingFor(subtotal);

    lines.forEach((l, idx) => tx.update(refs[idx], { stock: FieldValue.increment(-l.qty) }));
    tx.set(orderRef, {
      userId: user.uid,
      email: user.email,
      customer: input.customer,
      items: lines,
      subtotal,
      shipping,
      total: subtotal + shipping,
      paymentMethod: input.paymentMethod,
      paymentStatus: "unpaid",
      status: "pending",
      createdAt: Date.now(),
    });
  });

  return orderRef.id;
}
