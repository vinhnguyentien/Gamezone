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
import { db, isFirebaseEnabled } from "./firebase";
import { sampleProducts } from "./sampleProducts";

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

export async function getProducts() {
  if (isFirebaseEnabled) {
    const snap = await getDocs(collection(db, "products"));
    return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
  }
  return demoProducts();
}

export async function getProduct(id) {
  if (isFirebaseEnabled) {
    const snap = await getDoc(doc(db, "products", id));
    return snap.exists() ? { id: snap.id, ...snap.data() } : null;
  }
  return demoProducts().find((p) => p.id === id) ?? null;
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

export async function createOrder(order) {
  const data = { ...order, status: "pending", createdAt: Date.now() };
  if (isFirebaseEnabled) {
    const ref = await addDoc(collection(db, "orders"), data);
    return ref.id;
  }
  const created = { id: newId("dh"), ...data };
  lsSet(LS_ORDERS, [created, ...lsGet(LS_ORDERS, [])]);
  // Trừ tồn kho ở chế độ demo
  const products = demoProducts().map((p) => {
    const item = order.items.find((i) => i.id === p.id);
    return item ? { ...p, stock: Math.max(0, p.stock - item.qty) } : p;
  });
  lsSet(LS_PRODUCTS, products);
  return created.id;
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

export async function updateOrderStatus(id, status) {
  if (isFirebaseEnabled) {
    await updateDoc(doc(db, "orders", id), { status });
    return;
  }
  lsSet(
    LS_ORDERS,
    lsGet(LS_ORDERS, []).map((o) => (o.id === id ? { ...o, status } : o))
  );
}
