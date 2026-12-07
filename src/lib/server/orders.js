// Tạo đơn trên máy chủ: giá lấy từ cơ sở dữ liệu (khách không sửa được),
// kiểm tra và trừ tồn kho trong một transaction để không bán quá số hàng còn.
import { FieldValue } from "firebase-admin/firestore";
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";
import { shippingFor } from "../shop";

export { validateOrderInput } from "./validate";
export { changeOrderStatus, getOwnOrder } from "./orderStatus";

export async function createOrder(user, input) {
  const db = adminDb();
  const orderRef = db.collection("orders").doc();

  await db.runTransaction(async (tx) => {
    const refs = input.items.map((i) => db.collection("products").doc(i.id));
    const snaps = await tx.getAll(...refs);

    const lines = snaps.map((snap, idx) => {
      const want = input.items[idx].qty;
      if (!snap.exists) throw new HttpError(409, "Có sản phẩm không còn bán, vui lòng cập nhật giỏ hàng.");
      const p = snap.data();
      if ((p.stock ?? 0) < want) throw new HttpError(409, `"${p.name}" chỉ còn ${p.stock ?? 0} sản phẩm.`);
      return { id: snap.id, name: p.name, price: Number(p.price) || 0, qty: want };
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
