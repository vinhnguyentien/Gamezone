"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/shop";
import { getProducts } from "@/lib/store";
import { bundleDiscount } from "@/lib/pricing";

const CartContext = createContext(null);
const LS_CART = "gz_cart";

// Mỗi dòng giỏ hàng có "key": cùng 1 sản phẩm có thể vừa mua thường vừa mua kèm giá ưu đãi.
// Dòng mua kèm có with = mã sản phẩm chính; giá hiển thị chỉ để xem trước, máy chủ tính lại khi đặt.
const keyOf = (id, withId) => (withId ? `${id}|${withId}` : id);

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const toastTimer = useRef(null);

  // Đọc giỏ hàng đã lưu khi mở trang
  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(LS_CART)) ?? [];
      // Giỏ cũ chưa có key thì tự thêm
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(saved.map((i) => ({ ...i, key: i.key ?? keyOf(i.id, i.with) })));
    } catch {
      setItems([]);
    }
    setLoaded(true);
  }, []);

  // Cập nhật lại giá (khuyến mãi có thể bắt đầu/kết thúc) khi mở trang
  useEffect(() => {
    if (!loaded) return;
    getProducts()
      .then((list) => {
        const byId = Object.fromEntries(list.map((p) => [p.id, p]));
        setItems((prev) => {
          const next = prev.map((i) => {
            const p = byId[i.id];
            if (!p) return i;
            const discount = i.with ? bundleDiscount(byId[i.with], i.id) : 0;
            return { ...i, price: Math.max(0, p.price - discount), basePrice: p.price };
          });
          return next.some((i, idx) => i.price !== prev[idx].price) ? next : prev;
        });
      })
      .catch(() => {});
  }, [loaded]);

  // Lưu giỏ hàng mỗi khi thay đổi (chỉ sau khi đã đọc xong, để không ghi đè giỏ cũ)
  useEffect(() => {
    if (loaded) localStorage.setItem(LS_CART, JSON.stringify(items));
  }, [items, loaded]);

  // Đóng giỏ hàng nhanh bằng phím Esc
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (e) => e.key === "Escape" && setDrawerOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  function showToast(message) {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }

  /**
   * Thêm vào giỏ. options.with = sản phẩm chính (để mua kèm giá ưu đãi), options.open = mở giỏ hàng nhanh.
   */
  function addItem(product, qty = 1, options = {}) {
    const parent = options.with ?? null;
    const discount = parent ? bundleDiscount(parent, product.id) : 0;
    const key = keyOf(product.id, parent?.id);
    setItems((prev) => {
      const found = prev.find((i) => i.key === key);
      // Tối đa 10 cái mỗi sản phẩm (giống giới hạn của máy chủ) và không vượt tồn kho
      const max = Math.min(product.stock ?? MAX_QTY_PER_ITEM, MAX_QTY_PER_ITEM);
      if (found) {
        return prev.map((i) => (i.key === key ? { ...i, qty: Math.min(i.qty + qty, max) } : i));
      }
      return [
        ...prev,
        {
          key,
          id: product.id,
          name: product.name,
          price: Math.max(0, product.price - discount),
          basePrice: product.price,
          image: product.image ?? "",
          category: product.category,
          stock: max,
          qty: Math.min(qty, max),
          ...(parent ? { with: parent.id, withName: parent.name } : {}),
        },
      ];
    });
    showToast(parent ? `Đã thêm "${product.name}" (mua kèm giá ưu đãi)` : `Đã thêm "${product.name}" vào giỏ hàng`);
    if (options.open) setDrawerOpen(true);
  }

  function updateQty(key, qty) {
    setItems((prev) =>
      prev.map((i) =>
        i.key === key ? { ...i, qty: Math.max(1, Math.min(qty, i.stock ?? MAX_QTY_PER_ITEM, MAX_QTY_PER_ITEM)) } : i
      )
    );
  }

  /** Xóa dòng; xóa sản phẩm chính thì các món mua kèm của nó cũng bị bỏ ưu đãi (xóa theo). */
  function removeItem(key) {
    setItems((prev) => {
      const line = prev.find((i) => i.key === key);
      return prev.filter((i) => i.key !== key && !(line && !line.with && i.with === line.id));
    });
  }

  function clearCart() {
    setItems([]);
  }

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        loaded,
        count,
        total,
        addItem,
        updateQty,
        removeItem,
        clearCart,
        drawerOpen,
        openDrawer: () => setDrawerOpen(true),
        closeDrawer: () => setDrawerOpen(false),
      }}
    >
      {children}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 left-6 z-50 max-w-sm rounded-xl border-2 border-white bg-brand-dark px-4 py-3 text-sm font-medium text-white shadow-2xl"
        >
          ✓ {toast}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
