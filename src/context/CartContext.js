"use client";

import { createContext, useContext, useEffect, useRef, useState } from "react";
import { MAX_QTY_PER_ITEM } from "@/lib/shop";
import { getProducts } from "@/lib/store";

const CartContext = createContext(null);
const LS_CART = "gz_cart";

export function CartProvider({ children }) {
  const [items, setItems] = useState([]);
  const [toast, setToast] = useState(null);
  const [loaded, setLoaded] = useState(false);
  const toastTimer = useRef(null);

  // Đọc giỏ hàng đã lưu khi mở trang
  useEffect(() => {
    try {
      // Đọc localStorage sau khi trang đã hiển thị (tránh lệch giữa server và trình duyệt)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setItems(JSON.parse(localStorage.getItem(LS_CART)) ?? []);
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
        setItems((prev) =>
          prev.some((i) => byId[i.id] && byId[i.id].price !== i.price)
            ? prev.map((i) => (byId[i.id] ? { ...i, price: byId[i.id].price } : i))
            : prev
        );
      })
      .catch(() => {});
  }, [loaded]);

  // Lưu giỏ hàng mỗi khi thay đổi (chỉ sau khi đã đọc xong, để không ghi đè giỏ cũ)
  useEffect(() => {
    if (loaded) localStorage.setItem(LS_CART, JSON.stringify(items));
  }, [items, loaded]);

  function showToast(message) {
    clearTimeout(toastTimer.current);
    setToast(message);
    toastTimer.current = setTimeout(() => setToast(null), 2500);
  }

  function addItem(product, qty = 1) {
    setItems((prev) => {
      const found = prev.find((i) => i.id === product.id);
      // Tối đa 10 cái mỗi sản phẩm (giống giới hạn của máy chủ) và không vượt tồn kho
      const max = Math.min(product.stock ?? MAX_QTY_PER_ITEM, MAX_QTY_PER_ITEM);
      if (found) {
        return prev.map((i) =>
          i.id === product.id ? { ...i, qty: Math.min(i.qty + qty, max) } : i
        );
      }
      return [
        ...prev,
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image: product.image ?? "",
          category: product.category,
          stock: max,
          qty: Math.min(qty, max),
        },
      ];
    });
    showToast(`Đã thêm "${product.name}" vào giỏ hàng`);
  }

  function updateQty(id, qty) {
    setItems((prev) =>
      prev.map((i) =>
        i.id === id ? { ...i, qty: Math.max(1, Math.min(qty, i.stock ?? MAX_QTY_PER_ITEM, MAX_QTY_PER_ITEM)) } : i
      )
    );
  }

  function removeItem(id) {
    setItems((prev) => prev.filter((i) => i.id !== id));
  }

  function clearCart() {
    setItems([]);
  }

  const count = items.reduce((s, i) => s + i.qty, 0);
  const total = items.reduce((s, i) => s + i.qty * i.price, 0);

  return (
    <CartContext.Provider
      value={{ items, loaded, count, total, addItem, updateQty, removeItem, clearCart }}
    >
      {children}
      {toast && (
        <div className="fixed bottom-6 left-6 z-50 max-w-sm rounded-xl border-2 border-white bg-brand-dark px-4 py-3 text-sm font-medium text-white shadow-2xl">
          ✓ {toast}
        </div>
      )}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
