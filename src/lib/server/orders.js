// Tạo đơn trên máy chủ: giá lấy từ cơ sở dữ liệu (khách không sửa được),
// kiểm tra và trừ tồn kho trong một transaction để không bán quá số hàng còn.
import { createHash } from "node:crypto";
import { FieldValue } from "firebase-admin/firestore";
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";
import { MAX_PENDING_ORDERS, shippingFor } from "../shop";
import { PricingError, flashUpdate, priceLines } from "../pricing";
import { isQrConfigured, newPayCode } from "./sepay";

export { validateOrderInput } from "./validate";
export { changeOrderStatus, getOwnOrder } from "./orderStatus";

/**
 * Mã đơn suy ra từ (tài khoản + mã chống đặt trùng): cùng một lần bấm gửi lại bao nhiêu lần
 * cũng ra đúng một mã đơn. Băm SHA-256 để không đoán được và không đụng đơn của người khác.
 */
function orderIdFor(uid, requestId) {
  return createHash("sha256").update(`${uid}:${requestId}`).digest("hex").slice(0, 24);
}

/** @returns {Promise<{id: string, duplicate: boolean}>} */
export async function createOrder(user, input) {
  const db = adminDb();
  if (input.paymentMethod === "qr" && !isQrConfigured) throw new HttpError(503, "Cửa hàng chưa bật thanh toán QR.");
  const orderRef = input.requestId
    ? db.collection("orders").doc(orderIdFor(user.uid, input.requestId))
    : db.collection("orders").doc();

  // Yêu cầu gửi lại (mạng lag, bấm 2 lần, tải lại trang): trả về đơn đã tạo, không tạo đơn mới
  if (input.requestId && (await orderRef.get()).exists) return { id: orderRef.id, duplicate: true };

  // Không cho giữ quá nhiều đơn chưa thanh toán cùng lúc (chống "ôm hàng" làm hết kho)
  const pending = await db.collection("orders").where("userId", "==", user.uid).where("status", "==", "pending").get();
  const unpaid = pending.docs.filter((d) => d.data().paymentStatus !== "paid").length;
  if (unpaid >= MAX_PENDING_ORDERS) {
    throw new HttpError(
      429,
      `Bạn đang có ${unpaid} đơn chưa thanh toán/chưa xác nhận. Vui lòng thanh toán hoặc hủy bớt trước khi đặt thêm.`
    );
  }
  const duplicate = await db.runTransaction(async (tx) => {
    const ids = [...new Set(input.items.map((i) => i.id))];
    // Đọc cả đơn trong transaction: 2 yêu cầu chạy cùng lúc thì yêu cầu sau thấy đơn đã có
    const [orderSnap, ...snaps] = await tx.getAll(orderRef, ...ids.map((id) => db.collection("products").doc(id)));
    if (orderSnap.exists) return true;
    const byId = Object.fromEntries(snaps.filter((s) => s.exists).map((s) => [s.id, s.data()]));

    // Giá (khuyến mãi, flash sale, mua kèm ưu đãi) và tồn kho đều tính lại trên máy chủ
    let priced;
    try {
      priced = priceLines(input.items, byId);
    } catch (err) {
      if (err instanceof PricingError) throw new HttpError(409, err.message);
      throw err;
    }
    const { lines, stockUse, flashUse } = priced;
    const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
    const shipping = shippingFor(subtotal);

    for (const [id, qty] of stockUse) {
      tx.update(db.collection("products").doc(id), {
        stock: FieldValue.increment(-qty),
        sold: FieldValue.increment(qty), // số đã bán – dùng cho sắp xếp "Bán chạy"
        ...flashUpdate(byId[id], flashUse.get(id) ?? 0),
      });
    }
    tx.set(orderRef, {
      userId: user.uid,
      email: user.email,
      customer: input.customer,
      items: lines,
      subtotal,
      shipping,
      total: subtotal + shipping,
      paymentMethod: input.paymentMethod,
      ...(input.paymentMethod === "qr" && { payCode: newPayCode() }),
      paymentStatus: "unpaid",
      status: "pending",
      createdAt: Date.now(),
    });
    return false;
  });

  return { id: orderRef.id, duplicate };
}
