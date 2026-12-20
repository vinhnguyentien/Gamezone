// Đổi trạng thái đơn trên máy chủ. Hủy đơn thì hoàn lại tồn kho.
import { FieldValue } from "firebase-admin/firestore";
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";
import { cleanText } from "./validate";
import { notifyOrderThanks } from "./notify";
import { staffStatusError } from "../roles";

const STATUSES = ["pending", "shipping", "done", "cancelled"];

export async function changeOrderStatus(user, orderId, status) {
  if (!STATUSES.includes(status)) throw new HttpError(400, "Trạng thái không hợp lệ.");
  const db = adminDb();
  const ref = db.collection("orders").doc(cleanText(orderId, 100));

  const changed = await db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) throw new HttpError(404, "Không tìm thấy đơn hàng.");
    const order = snap.data();

    if (user.isAdmin) {
      // Quản trị viên: đổi được mọi trạng thái (trừ mở lại đơn đã hủy, kiểm tra bên dưới)
    } else if (user.isStaff) {
      // Nhân viên: chỉ chuyển đơn đi tiếp; hủy được đơn chưa thanh toán online (xem lib/roles.js)
      const reason = order.status === status ? "" : staffStatusError(order, status);
      if (reason) throw new HttpError(403, reason);
    } else {
      // Khách chỉ tự hủy đơn của mình khi đơn còn chờ xác nhận và chưa thanh toán online
      if (order.userId !== user.uid || status !== "cancelled") {
        throw new HttpError(403, "Bạn không có quyền thực hiện thao tác này.");
      }
      if (order.status !== "pending") {
        throw new HttpError(409, "Đơn đã được xác nhận nên không thể tự hủy, vui lòng gọi hotline.");
      }
      if (order.paymentStatus === "paid") {
        throw new HttpError(409, "Đơn đã thanh toán online, vui lòng gọi hotline để được hoàn tiền.");
      }
    }
    if (order.status === status) return false;
    if (order.status === "cancelled") throw new HttpError(409, "Đơn đã hủy thì không thể mở lại.");

    if (status === "cancelled") {
      for (const i of order.items) {
        tx.update(db.collection("products").doc(i.id), { stock: FieldValue.increment(i.qty), sold: FieldValue.increment(-i.qty) });
      }
    }
    const now = Date.now();
    // Lịch sử: ai đổi trạng thái, lúc nào (chỉ lưu tên hiển thị, không lưu email nhân viên vì khách cũng đọc được đơn)
    tx.update(ref, { status, updatedAt: now, statusLog: FieldValue.arrayUnion({ status, by: user.actorName, role: user.role, at: now }) });
    return true;
  });
  if (changed && status === "done") await notifyOrderThanks(ref.id, "done");
}

/** Hệ thống tự hủy đơn (quá hạn thanh toán): chỉ hủy khi đơn còn chờ và chưa trả tiền, trả hàng về kho. */
export async function cancelOrderTx(ref, { reason }) {
  const db = adminDb();
  return db.runTransaction(async (tx) => {
    const snap = await tx.get(ref);
    if (!snap.exists) return false;
    const order = snap.data();
    if (order.status !== "pending" || order.paymentStatus === "paid") return false;
    for (const i of order.items) {
      tx.update(db.collection("products").doc(i.id), { stock: FieldValue.increment(i.qty), sold: FieldValue.increment(-i.qty) });
    }
    const now = Date.now();
    tx.update(ref, {
      status: "cancelled",
      cancelReason: reason,
      updatedAt: now,
      statusLog: FieldValue.arrayUnion({ status: "cancelled", by: "Hệ thống", role: "system", at: now }),
    });
    return true;
  });
}

/** Lấy đơn của chính người dùng (hoặc admin). */
export async function getOwnOrder(user, orderId) {
  const snap = await adminDb().collection("orders").doc(cleanText(orderId, 100)).get();
  if (!snap.exists) throw new HttpError(404, "Không tìm thấy đơn hàng.");
  const order = { id: snap.id, ...snap.data() };
  if (order.userId !== user.uid && !user.isAdmin) throw new HttpError(403, "Bạn không có quyền xem đơn này.");
  return order;
}
