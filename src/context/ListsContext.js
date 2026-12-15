"use client";

// Danh sách cá nhân của khách: Yêu thích (wishlist), So sánh (tối đa 3), Đã xem gần đây.
// Lưu trong trình duyệt; riêng wishlist của khách đã đăng nhập còn được lưu lên Firestore
// để máy chủ báo cho khách khi sản phẩm yêu thích được giảm giá.
import { createContext, useContext, useEffect, useRef, useState } from "react";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { db, isFirebaseEnabled } from "@/lib/firebase";
import { useAuth } from "./AuthContext";

const ListsContext = createContext(null);
const LS = { wish: "gz_wishlist", compare: "gz_compare", recent: "gz_recent" };
export const MAX_COMPARE = 3;
const MAX_WISH = 100;
const MAX_RECENT = 12;

function read(key) {
  try {
    const v = JSON.parse(localStorage.getItem(key));
    return Array.isArray(v) ? v.filter((x) => typeof x === "string") : [];
  } catch {
    return [];
  }
}

export function ListsProvider({ children }) {
  const { user } = useAuth();
  const [wish, setWish] = useState([]);
  const [compare, setCompare] = useState([]);
  const [recent, setRecent] = useState([]);
  const [loaded, setLoaded] = useState(false);
  const [notice, setNotice] = useState("");
  const syncedFor = useRef(null);

  useEffect(() => {
    // Đọc localStorage sau khi trang đã hiển thị (tránh lệch giữa server và trình duyệt)
    /* eslint-disable react-hooks/set-state-in-effect */
    setWish(read(LS.wish));
    setCompare(read(LS.compare));
    setRecent(read(LS.recent));
    setLoaded(true);
    /* eslint-enable react-hooks/set-state-in-effect */
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem(LS.wish, JSON.stringify(wish));
    localStorage.setItem(LS.compare, JSON.stringify(compare));
    localStorage.setItem(LS.recent, JSON.stringify(recent));
  }, [wish, compare, recent, loaded]);

  // Đăng nhập: gộp wishlist trên máy với wishlist đã lưu trên tài khoản
  useEffect(() => {
    if (!loaded || !user || !isFirebaseEnabled || syncedFor.current === user.uid) return;
    syncedFor.current = user.uid;
    getDoc(doc(db, "wishlists", user.uid))
      .then((snap) => {
        const remote = snap.exists() ? snap.data().ids ?? [] : [];
        setWish((local) => [...new Set([...local, ...remote])].slice(0, MAX_WISH));
      })
      .catch(() => {});
  }, [user, loaded]);

  // Lưu wishlist lên tài khoản mỗi khi thay đổi (sau khi đã gộp)
  useEffect(() => {
    if (!loaded || !user || !isFirebaseEnabled || syncedFor.current !== user.uid) return;
    const timer = setTimeout(() => {
      setDoc(doc(db, "wishlists", user.uid), { ids: wish, email: user.email ?? "", updatedAt: Date.now() }).catch(() => {});
    }, 800);
    return () => clearTimeout(timer);
  }, [wish, user, loaded]);

  function flash(text) {
    setNotice(text);
    setTimeout(() => setNotice(""), 2500);
  }

  function toggleWish(id) {
    if (wish.includes(id)) {
      setWish(wish.filter((x) => x !== id));
      return;
    }
    setWish([id, ...wish].slice(0, MAX_WISH));
    flash(user ? "Đã thêm vào Yêu thích – bạn sẽ được báo khi sản phẩm giảm giá" : "Đã thêm vào Yêu thích (đăng nhập để nhận báo giảm giá)");
  }

  function toggleCompare(product) {
    if (compare.includes(product.id)) {
      setCompare(compare.filter((x) => x !== product.id));
      return;
    }
    if (compare.length >= MAX_COMPARE) {
      flash(`Chỉ so sánh tối đa ${MAX_COMPARE} sản phẩm, hãy bỏ bớt một sản phẩm.`);
      return;
    }
    setCompare([...compare, product.id]);
  }

  function addRecent(id) {
    setRecent((r) => [id, ...r.filter((x) => x !== id)].slice(0, MAX_RECENT));
  }

  return (
    <ListsContext.Provider
      value={{
        wish,
        compare,
        recent,
        toggleWish,
        toggleCompare,
        clearCompare: () => setCompare([]),
        addRecent,
        isWished: (id) => wish.includes(id),
        isCompared: (id) => compare.includes(id),
      }}
    >
      {children}
      {notice && (
        <div role="status" className="fixed bottom-20 left-6 z-50 max-w-sm rounded-xl border-2 border-white bg-ink px-4 py-3 text-sm font-medium text-white shadow-2xl">
          {notice}
        </div>
      )}
    </ListsContext.Provider>
  );
}

export function useLists() {
  return useContext(ListsContext);
}
