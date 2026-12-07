// Lớp truy cập dữ liệu: sản phẩm và đơn hàng.
// Có Firebase -> đọc/ghi Firestore. Chưa có -> lưu trong localStorage (demo).
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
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
export async function getProducts({ raw = false } = {}) {
  let list;
  if (isFirebaseEnabled) {
    const snap = await getDocs(collection(db, "products"));
    list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  } else {
    list = demoProducts();
  }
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
  const { id, ...data } = product;
  if (isFirebaseEnabled) {
    if (id) {
      await setDoc(doc(db, "products", id), data, { merge: true });
      return id;
    }
    const ref = await addDoc(collection(db, "products"), data);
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
  const created = { id: newId("sp"), ...data };
  lsSet(LS_PRODUCTS, [created, ...products]);
  return created.id;
}

export async function deleteProduct(id) {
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

/* ===================== ĐƠN HÀNG ===================== */

/** Gọi API máy chủ kèm mã đăng nhập (ID token) của Firebase. */
async function api(path, body) {
  const token = await auth.currentUser?.getIdToken();
  if (!token) throw new Error("Bạn cần đăng nhập.");
  const res = await fetch(path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
    body: JSON.stringify(body ?? {}),
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || "Có lỗi xảy ra, vui lòng thử lại.");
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

/**
 * Tạo đơn. Chỉ gửi mã sản phẩm + số lượng; giá, phí ship và tồn kho do máy chủ tính.
 * @param {{ user, items: {id,qty}[], customer, paymentMethod }} input
 */
export async function createOrder({ user, items, customer, paymentMethod }) {
  const payload = { items: items.map(({ id, qty }) => ({ id, qty })), customer, paymentMethod };
  if (isFirebaseEnabled) {
    const { id } = await api("/api/orders", payload);
    return id;
  }
  // Chế độ demo: tính tương tự máy chủ nhưng trên trình duyệt
  const products = demoProducts();
  const lines = payload.items.map((i) => {
    const found = products.find((x) => x.id === i.id);
    const p = found && applySale(found);
    if (!p) throw new Error("Có sản phẩm không còn bán, vui lòng cập nhật giỏ hàng.");
    if (p.stock < i.qty) throw new Error(`"${p.name}" chỉ còn ${p.stock} sản phẩm.`);
    return { id: p.id, name: p.name, price: p.price, qty: i.qty, warranty: warrantyFor(p) };
  });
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
      const l = lines.find((x) => x.id === p.id);
      return l ? { ...p, stock: p.stock - l.qty } : p;
    })
  );
  return created.id;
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

export async function getAllOrders() {
  if (isFirebaseEnabled) {
    const snap = await getDocs(collection(db, "orders"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
  }
  return lsGet(LS_ORDERS, []).sort(newestFirst);
}

/** Đổi trạng thái đơn (admin) hoặc khách tự hủy ("cancelled"). Hủy thì hoàn tồn kho. */
export async function updateOrderStatus(id, status) {
  if (isFirebaseEnabled) {
    await api(`/api/orders/${encodeURIComponent(id)}/status`, { status });
    return;
  }
  const orders = lsGet(LS_ORDERS, []);
  const order = orders.find((o) => o.id === id);
  if (!order || order.status === status) return;
  if (order.status === "cancelled") throw new Error("Đơn đã hủy thì không thể mở lại.");
  if (status === "cancelled") {
    lsSet(
      LS_PRODUCTS,
      demoProducts().map((p) => {
        const item = order.items.find((i) => i.id === p.id);
        return item ? { ...p, stock: p.stock + item.qty } : p;
      })
    );
  }
  lsSet(LS_ORDERS, orders.map((o) => (o.id === id ? { ...o, status } : o)));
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
