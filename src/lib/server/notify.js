// Gửi thông báo cho khách: lưu vào mục Thông báo của web (Firestore) + gửi email.
// Email dùng Gmail SMTP miễn phí; tài khoản và "mật khẩu ứng dụng" chỉ nằm trong biến môi trường
// của máy chủ (GMAIL_USER, GMAIL_APP_PASSWORD), không bao giờ gửi xuống trình duyệt.
import nodemailer from "nodemailer";
import { adminDb } from "./firebaseAdmin";
import { applySale, findVipCustomers, saleKey, saleMessage, saleStatus, thanksMessage, warrantyFor } from "../sale";

const GMAIL_USER = process.env.GMAIL_USER;
const GMAIL_APP_PASSWORD = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
const SITE_URL = (process.env.SITE_URL || process.env.NEXT_PUBLIC_SITE_URL || "https://gamezone-six-umber.vercel.app").replace(/\/$/, "");

export const isEmailConfigured = Boolean(GMAIL_USER && GMAIL_APP_PASSWORD);

let transporter = null;
function mailer() {
  transporter ??= nodemailer.createTransport({
    service: "gmail",
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
  });
  return transporter;
}

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

async function sendEmail(to, { title, body, link }) {
  if (!isEmailConfigured || !to) return false;
  const url = SITE_URL + link;
  await mailer().sendMail({
    from: `"GameZone" <${GMAIL_USER}>`,
    to,
    subject: title,
    text: `${body}\n\nXem chi tiết: ${url}\n\n(Đây chỉ là một đồ án thực tập, không phải cửa hàng thật.)`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #eee;border-radius:12px;overflow:hidden">
  <div style="background:#e11d48;color:#fff;padding:16px 20px;font-size:20px;font-weight:bold">GAMEZONE</div>
  <div style="padding:20px;color:#222;line-height:1.6">
    <h2 style="margin:0 0 12px;font-size:18px">${escapeHtml(title)}</h2>
    <p>${escapeHtml(body)}</p>
    <p><a href="${escapeHtml(url)}" style="display:inline-block;background:#e11d48;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold">Xem chi tiết</a></p>
    <p style="color:#888;font-size:12px">Đây chỉ là một đồ án thực tập, không phải cửa hàng thật.</p>
  </div>
</div>`,
  });
  return true;
}

/** Gửi mã xác nhận đặt hàng (6 chữ số). Lỗi gửi được ném ra để báo cho khách. */
export async function sendPurchaseCodeEmail(to, code, minutes) {
  if (!isEmailConfigured || !to) throw new Error("Chưa cấu hình email");
  const title = `Mã xác nhận đặt hàng: ${code}`;
  const note = `Mã có hiệu lực trong ${minutes} phút. Không chia sẻ mã này cho bất kỳ ai, kể cả nhân viên cửa hàng. Nếu bạn không đặt hàng, hãy bỏ qua email này và đổi mật khẩu.`;
  await mailer().sendMail({
    from: `"GameZone" <${GMAIL_USER}>`,
    to,
    subject: title,
    text: `Mã xác nhận đặt hàng của bạn là: ${code}\n\n${note}\n\n(Đây chỉ là một đồ án thực tập, không phải cửa hàng thật.)`,
    html: `<div style="font-family:Arial,sans-serif;max-width:560px;margin:auto;border:1px solid #eee;border-radius:12px;overflow:hidden">
  <div style="background:#e11d48;color:#fff;padding:16px 20px;font-size:20px;font-weight:bold">GAMEZONE</div>
  <div style="padding:20px;color:#222;line-height:1.6">
    <p>Mã xác nhận đặt hàng của bạn là:</p>
    <p style="font-size:32px;font-weight:bold;letter-spacing:8px;margin:8px 0">${escapeHtml(code)}</p>
    <p>${escapeHtml(note)}</p>
    <p style="color:#888;font-size:12px">Đây chỉ là một đồ án thực tập, không phải cửa hàng thật.</p>
  </div>
</div>`,
  });
}

/** Báo cho quản trị viên qua email (khách cần gặp nhân viên, để lại số điện thoại...). */
export async function notifyAdmin({ title, body, link }) {
  const to = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "").split(",")[0]?.trim();
  if (!to) return false;
  try {
    return await sendEmail(to, { title, body, link });
  } catch (err) {
    console.error("Không gửi được email cho quản trị viên:", err.message);
    return false;
  }
}

/** Lưu thông báo + gửi email. Lỗi gửi email không làm hỏng thao tác chính. */
async function pushNotification({ userId, email, title, body, link }) {
  await adminDb().collection("notifications").add({ userId, title, body, link, read: false, createdAt: Date.now() });
  try {
    await sendEmail(email, { title, body, link });
  } catch (err) {
    console.error("Không gửi được email:", err.message);
  }
}

/** Thông báo cho một khách (mục Thông báo + email). Không bao giờ ném lỗi ra ngoài. */
export async function notifyUser(message) {
  try {
    await pushNotification(message);
  } catch (err) {
    console.error("Không gửi được thông báo:", err);
  }
}

/** Tin cảm ơn khi khách đặt hàng/thanh toán (kind = "placed" | "paid") hoặc đơn hoàn thành ("done"). */
export async function notifyOrderThanks(orderId, kind) {
  try {
    const db = adminDb();
    const snap = await db.collection("orders").doc(orderId).get();
    if (!snap.exists) return;
    const order = snap.data();
    // Đơn cũ chưa lưu thời hạn bảo hành thì đọc lại từ sản phẩm
    const missing = order.items.filter((i) => !i.warranty);
    const products = missing.length
      ? await db.getAll(...missing.map((i) => db.collection("products").doc(i.id)))
      : [];
    const byId = Object.fromEntries(products.filter((p) => p.exists).map((p) => [p.id, p.data()]));
    const items = order.items.map((i) => ({ name: i.name, warranty: i.warranty ?? warrantyFor(byId[i.id] ?? i) }));
    await pushNotification({ userId: order.userId, email: order.email, ...thanksMessage(kind, orderId, items) });
  } catch (err) {
    console.error("Không gửi được thông báo đơn hàng:", err);
  }
}

/**
 * Báo giảm giá cho khách thân thiết (≥ 2 đơn hoặc chi tiêu > 30 triệu) và khách đã thêm sản phẩm vào Yêu thích.
 * Mỗi đợt giảm giá chỉ báo 1 lần (lưu saleNotifiedKey trên sản phẩm).
 */
export async function notifySaleToVips(productId) {
  const db = adminDb();
  const ref = db.collection("products").doc(String(productId).slice(0, 100));
  const snap = await ref.get();
  if (!snap.exists) return { sent: 0, reason: "Không tìm thấy sản phẩm." };
  const product = { id: snap.id, ...snap.data() };
  const status = saleStatus(product.sale);
  if (status !== "active" && status !== "upcoming") return { sent: 0, reason: "Sản phẩm không có đợt giảm giá đang/sắp diễn ra." };
  const key = saleKey(product.sale);
  if (product.saleNotifiedKey === key) return { sent: 0, reason: "Đợt giảm giá này đã được thông báo." };

  const orders = (await db.collection("orders").get()).docs.map((d) => d.data());
  const vips = findVipCustomers(orders);
  // Thêm khách đã bấm ❤️ Yêu thích sản phẩm này (không trùng với khách thân thiết)
  const fans = (await db.collection("wishlists").where("ids", "array-contains", product.id).get()).docs
    .map((d) => ({ userId: d.id, email: d.data().email }))
    .filter((f) => !vips.some((v) => v.userId === f.userId));
  const message = saleMessage(product);
  const fanMessage = { ...message, body: message.body.replace("Ưu đãi gửi riêng cho khách hàng thân thiết – cảm ơn quý khách đã luôn ủng hộ!", "Sản phẩm trong danh sách Yêu thích của bạn đang được giảm giá!") };
  await ref.update({ saleNotifiedKey: key });
  const results = await Promise.allSettled([
    ...vips.map((c) => pushNotification({ userId: c.userId, email: c.email, ...message })),
    ...fans.map((c) => pushNotification({ userId: c.userId, email: c.email, ...fanMessage })),
  ]);
  return { sent: results.filter((r) => r.status === "fulfilled").length, price: applySale(product).price };
}
