// Lớp truy cập dữ liệu: sản phẩm và đơn hàng.
// Có Firebase -> đọc/ghi Firestore. Chưa có -> lưu trong localStorage (demo).
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db, isFirebaseEnabled } from "./firebase";
import { sampleProducts } from "./sampleProducts";
import { shippingFor } from "./shop";
import { applySale, findVipCustomers, saleKey, saleMessage, saleStatus, thanksMessage, warrantyFor } from "./sale";
import { flashUpdate, priceLines } from "./pricing";
import { staffStatusError } from "./roles";

const LS_PRODUCTS = "gz_products";
const LS_ORDERS = "gz_orders";

function lsGet(key, fallback) {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function lsSet(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function demoProducts() {
  let products = lsGet(LS_PRODUCTS, null);
  if (!products) {
    products = sampleProducts;
    lsSet(LS_PRODUCTS, products);
  }
  return products;
}

function newId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.random()
    .toString(36)
    .slice(2, 6)}`;
}

/* ===================== SẢN PHẨM ===================== */

/**
 * Danh sách sản phẩm với giá đang áp dụng (đã tính khuyến mãi).
 * raw = true: giữ nguyên giá gốc trong cơ sở dữ liệu (dùng cho trang quản trị).
 */
// Bộ nhớ tạm 60 giây: nhiều thành phần (đầu trang, chatbot, trang chủ) cùng cần danh sách sản phẩm,
// chỉ tải 1 lần thay vì mỗi thành phần tải riêng. Sửa/xóa sản phẩm, đặt hàng thì xóa bộ nhớ tạm.
let cache = null; // { at, promise }
const CACHE_MS = 60_000;

export function invalidateProducts() {
  cache = null;
}

async function loadRawProducts() {
  if (isFirebaseEnabled) {
    const snap = await getDocs(collection(db, "products"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoProducts();
}

export async function getProducts({ raw = false } = {}) {
  if (!cache || Date.now() - cache.at > CACHE_MS) {
    cache = { at: Date.now(), promise: loadRawProducts() };
    cache.promise.catch(() => (cache = null));
  }
  const list = await cache.promise;
  return raw ? list : list.map((p) => applySale(p));
}

export async function getProduct(id) {
  if (isFirebaseEnabled) {
    const snap = await getDoc(doc(db, "products", id));
    return snap.exists() ? applySale({ id: snap.id, ...snap.data() }) : null;
  }
  return applySale(demoProducts().find((p) => p.id === id) ?? null);
}

/** Tạo mới (không có id) hoặc cập nhật (có id). Trả về id. */
export async function saveProduct(product) {
  invalidateProducts();
  const { id, ...data } = product;
  if (isFirebaseEnabled) {
    if (id) {
      await setDoc(doc(db, "products", id), data, { merge: true });
      return id;
    }
    const ref = await addDoc(collection(db, "products"), { ...data, addedAt: Date.now() });
    return ref.id;
  }
  const products = demoProducts();
  if (id) {
    lsSet(
      LS_PRODUCTS,
      products.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
    return id;
  }
  const created = { id: newId("sp"), ...data, addedAt: Date.now() };
  lsSet(LS_PRODUCTS, [created, ...products]);
  return created.id;
}

export async function deleteProduct(id) {
  invalidateProducts();
  if (isFirebaseEnabled) {
    await deleteDoc(doc(db, "products", id));
    return;
  }
  lsSet(
    LS_PRODUCTS,
    demoProducts().filter((p) => p.id !== id)
  );
}

/** Nạp (hoặc khôi phục) toàn bộ sản phẩm mẫu. */
export async function seedProducts() {
  invalidateProducts();
  if (isFirebaseEnabled) {
    const batch = writeBatch(db);
    for (const { id, ...data } of sampleProducts) {
      batch.set(doc(db, "products", id), data);
    }
    await batch.commit();
    return;
  }
  lsSet(LS_PRODUCTS, sampleProducts);
}

// Trường thông tin "mới" được bổ sung cho sản phẩm đã có mà KHÔNG đụng tới giá, tồn kho, ảnh admin đã sửa
const SYNC_FIELDS = ["gifts", "bundles", "part", "addedAt", "sale"];

/**
 * Đồng bộ dữ liệu mẫu an toàn: thêm sản phẩm mẫu còn thiếu; với sản phẩm đã có chỉ bổ sung
 * các trường còn trống (quà tặng, mua kèm, thông số Build PC, flash sale...). Trả về { added, updated }.
 */
export async function syncSampleProducts() {
  invalidateProducts();
  const current = Object.fromEntries((await loadRawProducts()).map((p) => [p.id, p]));
  const writes = [];
  let added = 0;
  let updated = 0;
  for (const { id, ...data } of sampleProducts) {
    const existing = current[id];
    if (!existing) {
      writes.push([id, data, false]);
      added++;
      continue;
    }
    const patch = {};
    for (const key of SYNC_FIELDS) {
      if (data[key] !== undefined && existing[key] === undefined) patch[key] = data[key];
    }
    // Không ghi đè đợt giảm giá admin đang đặt
    if (patch.sale && existing.sale) delete patch.sale;
    // Thay ảnh vẽ minh họa bằng ảnh chụp (kèm nguồn) – chỉ khi admin chưa tự đổi ảnh
    const drawn = !existing.image || existing.image === `/products/${id}.svg`;
    if (drawn && data.imageCredit && data.image !== existing.image) {
      patch.image = data.image;
      patch.imageCredit = data.imageCredit;
    }
    if (Object.keys(patch).length) {
      writes.push([id, patch, true]);
      updated++;
    }
  }
  if (isFirebaseEnabled) {
    for (let i = 0; i < writes.length; i += 400) {
      const batch = writeBatch(db);
      for (const [id, data, merge] of writes.slice(i, i + 400)) {
        batch.set(doc(db, "products", id), data, merge ? { merge: true } : {});
      }
      await batch.commit();
    }
  } else {
    const byId = new Map(demoProducts().map((p) => [p.id, p]));
    for (const [id, data] of writes) byId.set(id, { ...(byId.get(id) ?? {}), id, ...data });
    lsSet(LS_PRODUCTS, [...byId.values()]);
  }
  invalidateProducts();
  return { added, updated };
}

/* ===================== ĐƠN HÀNG ===================== */

/** Gọi API máy chủ kèm mã đăng nhập (ID token) của Firebase. */
export async function api(path, body) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Bạn cần đăng nhập.");
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || "Có lỗi xảy ra, vui lòng thử lại.");
    err.code = data.code; // ví dụ "otp_required": máy chủ cần mã xác nhận
    throw err;
  }
  return data;
}

/** Tính năng máy chủ đã bật (VNPay...). */
export async function getServerConfig() {
  if (!isFirebaseEnabled) return { secureOrders: false, vnpay: false };
  try {
    const res = await fetch("/api/config", { cache: "no-store" });
    return await res.json();
  } catch {
    return { secureOrders: false, vnpay: false };
  }
}

const LS_ORDER_KEY = "gz_order_key";
const ORDER_KEY_TTL = 10 * 60 * 1000;

/**
 * Mã chống đặt trùng (idempotency key) cho một lần đặt hàng.
 * Cùng tài khoản + cùng giỏ + cùng thông tin trong 10 phút thì dùng lại mã cũ
 * (bấm 2 lần, mạng lag gửi lại, tải lại trang, mở 2 tab), nên máy chủ chỉ tạo 1 đơn.
 * Đổi giỏ hàng hoặc thông tin thì tạo mã mới.
 */
function orderRequestKey(uid, payload) {
  const sig = JSON.stringify([uid, payload]);
  const saved = lsGet(LS_ORDER_KEY, null);
  if (saved?.sig === sig && Date.now() - saved.at < ORDER_KEY_TTL) return saved.key;
  const key = crypto.randomUUID();
  lsSet(LS_ORDER_KEY, { sig, key, at: Date.now() });
  return key;
}

/** Gửi lại mã xác nhận đặt hàng qua email (tài khoản email + mật khẩu). */
export async function resendPurchaseCode() {
  const { message } = await api("/api/orders/otp");
  return message;
}

/**
 * Tạo đơn. Chỉ gửi mã sản phẩm + số lượng; giá, phí ship và tồn kho do máy chủ tính.
 * @param {{ user, items: {id,qty}[], customer, paymentMethod, otp?: string }} input
 */
export async function createOrder({ user, items, customer, paymentMethod, otp }) {
  const payload = {
    items: items.map(({ id, qty, with: w }) => (w ? { id, qty, with: w } : { id, qty })),
    customer,
    paymentMethod,
  };
  if (isFirebaseEnabled) {
    const key = orderRequestKey(user.uid, payload);
    const { id } = await api("/api/orders", { ...payload, requestId: key, ...(otp && { otp }) });
    localStorage.removeItem(LS_ORDER_KEY); // đặt xong: lần đặt sau dùng mã mới
    invalidateProducts();
    return id;
  }
  // Chế độ demo: tính giống hệt máy chủ nhưng trên trình duyệt
  const products = demoProducts();
  const byId = Object.fromEntries(products.map((p) => [p.id, p]));
  const { lines, stockUse, flashUse } = priceLines(payload.items, byId);
  const subtotal = lines.reduce((s, l) => s + l.price * l.qty, 0);
  const shipping = shippingFor(subtotal);
  const created = {
    id: newId("dh"),
    userId: user.uid,
    email: user.email,
    customer,
    items: lines,
    subtotal,
    shipping,
    total: subtotal + shipping,
    paymentMethod,
    paymentStatus: "unpaid",
    status: "pending",
    createdAt: Date.now(),
  };
  lsSet(LS_ORDERS, [created, ...lsGet(LS_ORDERS, [])]);
  if (paymentMethod !== "vnpay") demoNotify(created.userId, thanksMessage("placed", created.id, lines));
  lsSet(
    LS_PRODUCTS,
    products.map((p) => {
      const qty = stockUse.get(p.id);
      if (!qty) return p;
      return { ...p, stock: p.stock - qty, sold: (p.sold ?? 0) + qty, ...flashUpdate(p, flashUse.get(p.id) ?? 0) };
    })
  );
  invalidateProducts();
  return created.id;
}

/** Thông tin chuyển khoản + mã VietQR của đơn chọn "Chuyển khoản QR" (máy chủ tạo). */
export async function createQrPayment(orderId) {
  return api("/api/qr/create", { orderId });
}

/** Lấy link thanh toán VNPay cho đơn (chỉ có khi dùng Firebase + máy chủ đã cấu hình). */
export async function createVnpayPayment(orderId) {
  const { url } = await api("/api/vnpay/create", { orderId });
  return url;
}

const newestFirst = (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0);

export async function getOrdersByUser(userId) {
  if (isFirebaseEnabled) {
    const q = query(collection(db, "orders"), where("userId", "==", userId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
  }
  return lsGet(LS_ORDERS, [])
    .filter((o) => o.userId === userId)
    .sort(newestFirst);
}

/** Một đơn hàng (dùng cho trang hóa đơn). Luật Firestore chỉ cho chủ đơn hoặc quản trị viên / nhân viên đọc. */
export async function getOrder(id) {
  if (isFirebaseEnabled) {
    try {
      const snap = await getDoc(doc(db, "orders", id));
      return snap.exists() ? { id: snap.id, ...snap.data() } : null;
    } catch {
      return null; // không có quyền xem (đơn của người khác) -> coi như không tìm thấy
    }
  }
  return lsGet(LS_ORDERS, []).find((o) => o.id === id) ?? null;
}

export async function getAllOrders() {
  if (isFirebaseEnabled) {
    const snap = await getDocs(collection(db, "orders"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
  }
  return lsGet(LS_ORDERS, []).sort(newestFirst);
}

/**
 * Đổi trạng thái đơn (quản trị viên / nhân viên) hoặc khách tự hủy ("cancelled"). Hủy thì hoàn tồn kho.
 * actor { by, role }: chỉ dùng ở chế độ demo để ghi lịch sử (bản thật do máy chủ ghi theo tài khoản đăng nhập).
 */
export async function updateOrderStatus(id, status, actor = { by: "Khách", role: "customer" }) {
  if (isFirebaseEnabled) {
    await api(`/api/orders/${encodeURIComponent(id)}/status`, { status });
    return;
  }
  const orders = lsGet(LS_ORDERS, []);
  const order = orders.find((o) => o.id === id);
  if (!order || order.status === status) return;
  if (order.status === "cancelled") throw new Error("Đơn đã hủy thì không thể mở lại.");
  if (actor.role === "staff") {
    const reason = staffStatusError(order, status);
    if (reason) throw new Error(reason);
  }
  if (status === "cancelled") {
    lsSet(
      LS_PRODUCTS,
      demoProducts().map((p) => {
        const qty = order.items.filter((i) => i.id === p.id).reduce((s, i) => s + i.qty, 0);
        return qty ? { ...p, stock: p.stock + qty, sold: Math.max(0, (p.sold ?? 0) - qty) } : p;
      })
    );
  }
  const entry = { status, by: actor.by, role: actor.role, at: Date.now() };
  lsSet(LS_ORDERS, orders.map((o) => (o.id === id ? { ...o, status, statusLog: [...(o.statusLog ?? []), entry] } : o)));
  invalidateProducts();
  if (status === "done") {
    const items = order.items.map((i) => ({ name: i.name, warranty: i.warranty ?? warrantyFor(i) }));
    demoNotify(order.userId, thanksMessage("done", order.id, items));
  }
}

/* ===================== ĐÁNH GIÁ SẢN PHẨM ===================== */
// Mỗi khách 1 đánh giá cho 1 sản phẩm: mã đánh giá = <mã sản phẩm>_<mã khách>

const LS_REVIEWS = "gz_reviews";

export async function getReviews(productId) {
  if (isFirebaseEnabled) {
    const snap = await getDocs(query(collection(db, "reviews"), where("productId", "==", productId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
  }
  return lsGet(LS_REVIEWS, []).filter((r) => r.productId === productId).sort(newestFirst);
}

/** Đánh giá mới nhất trên toàn cửa hàng (mục "Khách hàng nói gì" ở trang chủ). */
export async function getLatestReviews(count = 6) {
  if (isFirebaseEnabled) {
    const snap = await getDocs(query(collection(db, "reviews"), orderBy("createdAt", "desc"), limit(count)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return lsGet(LS_REVIEWS, []).sort(newestFirst).slice(0, count);
}

export async function saveReview(user, productId, rating, comment) {
  const id = `${productId}_${user.uid}`;
  const data = {
    productId,
    userId: user.uid,
    userName: String(user.name || "Khách").slice(0, 60),
    rating: Math.min(5, Math.max(1, Math.round(rating))),
    comment: String(comment).trim().slice(0, 1000),
    createdAt: Date.now(),
  };
  if (isFirebaseEnabled) {
    await setDoc(doc(db, "reviews", id), data);
    return;
  }
  lsSet(LS_REVIEWS, [{ id, ...data }, ...lsGet(LS_REVIEWS, []).filter((r) => r.id !== id)]);
}

export async function deleteReview(id) {
  if (isFirebaseEnabled) {
    await deleteDoc(doc(db, "reviews", id));
    return;
  }
  lsSet(LS_REVIEWS, lsGet(LS_REVIEWS, []).filter((r) => r.id !== id));
}

/* ===================== HỎI ĐÁP SẢN PHẨM ===================== */
// Khách đăng nhập đặt câu hỏi; quản trị viên / nhân viên được trả lời (Firestore rules kiểm tra).

const LS_QUESTIONS = "gz_questions";

export async function getQuestions(productId) {
  if (isFirebaseEnabled) {
    const snap = await getDocs(query(collection(db, "questions"), where("productId", "==", productId)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
  }
  return lsGet(LS_QUESTIONS, []).filter((q) => q.productId === productId).sort(newestFirst);
}

export async function askQuestion(user, userName, productId, text) {
  const data = {
    productId,
    userId: user.uid,
    userName: String(userName || "Khách").slice(0, 60),
    question: String(text).trim().slice(0, 500),
    answer: "",
    createdAt: Date.now(),
  };
  if (data.question.length < 5) throw new Error("Câu hỏi cần ít nhất 5 ký tự.");
  if (isFirebaseEnabled) {
    await addDoc(collection(db, "questions"), data);
    return;
  }
  lsSet(LS_QUESTIONS, [{ id: newId("hd"), ...data }, ...lsGet(LS_QUESTIONS, [])]);
}

export async function answerQuestion(id, answer) {
  const data = { answer: String(answer).trim().slice(0, 1000), answeredAt: Date.now() };
  if (isFirebaseEnabled) {
    await updateDoc(doc(db, "questions", id), data);
    return;
  }
  lsSet(LS_QUESTIONS, lsGet(LS_QUESTIONS, []).map((q) => (q.id === id ? { ...q, ...data } : q)));
}

export async function deleteQuestion(id) {
  if (isFirebaseEnabled) {
    await deleteDoc(doc(db, "questions", id));
    return;
  }
  lsSet(LS_QUESTIONS, lsGet(LS_QUESTIONS, []).filter((q) => q.id !== id));
}

/* ===================== HỒ SƠ KHÁCH HÀNG ===================== */
// Lưu số điện thoại và địa chỉ để tự điền khi thanh toán (mỗi người chỉ đọc/ghi hồ sơ của mình)

export async function getProfile(uid) {
  if (isFirebaseEnabled) {
    const snap = await getDoc(doc(db, "users", uid));
    return snap.exists() ? snap.data() : {};
  }
  return lsGet(`gz_profile_${uid}`, {});
}

export async function saveProfile(uid, { phone, address }) {
  const data = {
    phone: String(phone || "").trim().slice(0, 15),
    address: String(address || "").trim().slice(0, 250),
    updatedAt: Date.now(),
  };
  if (isFirebaseEnabled) {
    await setDoc(doc(db, "users", uid), data);
    return;
  }
  lsSet(`gz_profile_${uid}`, data);
}

/* ===================== THÔNG BÁO ===================== */
// Firebase: chỉ máy chủ tạo thông báo (kèm email); khách chỉ đọc và đánh dấu đã đọc.
// Demo: lưu trong localStorage, không gửi email.

const LS_NOTIFS = "gz_notifications";

function demoNotify(userId, { title, body, link }) {
  const n = { id: newId("tb"), userId, title, body, link, read: false, createdAt: Date.now() };
  lsSet(LS_NOTIFS, [n, ...lsGet(LS_NOTIFS, [])]);
}

export async function getNotifications(uid) {
  if (isFirebaseEnabled) {
    const snap = await getDocs(query(collection(db, "notifications"), where("userId", "==", uid)));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
  }
  return lsGet(LS_NOTIFS, []).filter((n) => n.userId === uid).sort(newestFirst);
}

export async function markNotificationsRead(ids) {
  if (!ids.length) return;
  if (isFirebaseEnabled) {
    await Promise.all(ids.map((id) => updateDoc(doc(db, "notifications", id), { read: true })));
    return;
  }
  lsSet(LS_NOTIFS, lsGet(LS_NOTIFS, []).map((n) => (ids.includes(n.id) ? { ...n, read: true } : n)));
}

export async function deleteNotification(id) {
  if (isFirebaseEnabled) {
    await deleteDoc(doc(db, "notifications", id));
    return;
  }
  lsSet(LS_NOTIFS, lsGet(LS_NOTIFS, []).filter((n) => n.id !== id));
}

/** Báo giảm giá cho khách thân thiết (≥ 2 đơn hoặc chi tiêu > 30 triệu). Trả về { sent, reason? } */
export async function notifySale(productId) {
  if (isFirebaseEnabled) return api("/api/admin/sale-notify", { productId });
  const products = demoProducts();
  const product = products.find((p) => p.id === productId);
  const status = saleStatus(product?.sale);
  if (status !== "active" && status !== "upcoming") return { sent: 0, reason: "Không có đợt giảm giá đang/sắp diễn ra." };
  const key = saleKey(product.sale);
  if (product.saleNotifiedKey === key) return { sent: 0, reason: "Đợt giảm giá này đã được thông báo." };
  const vips = findVipCustomers(lsGet(LS_ORDERS, []));
  vips.forEach((c) => demoNotify(c.userId, saleMessage(product)));
  lsSet(LS_PRODUCTS, products.map((p) => (p.id === productId ? { ...p, saleNotifiedKey: key } : p)));
  return { sent: vips.length };
}
