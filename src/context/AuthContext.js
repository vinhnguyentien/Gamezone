"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { ADMIN_EMAILS, auth, isFirebaseEnabled } from "@/lib/firebase";

const AuthContext = createContext(null);
const LS_USER = "gz_demo_user";

function toUser(u) {
  return u ? { uid: u.uid, email: u.email, name: u.displayName || u.email } : null;
}

// Đổi mã lỗi Firebase sang tiếng Việt
function viError(err) {
  const map = {
    "auth/invalid-credential": "Email hoặc mật khẩu không đúng.",
    "auth/invalid-email": "Email không hợp lệ.",
    "auth/email-already-in-use": "Email này đã được đăng ký.",
    "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự.",
    "auth/too-many-requests": "Thử quá nhiều lần, vui lòng đợi một lát.",
  };
  return new Error(map[err?.code] ?? err?.message ?? "Có lỗi xảy ra.");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isFirebaseEnabled) {
      return onAuthStateChanged(auth, (u) => {
        setUser(toUser(u));
        setLoading(false);
      });
    }
    try {
      // Đọc localStorage sau khi trang đã hiển thị (tránh lệch giữa server và trình duyệt)
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(JSON.parse(localStorage.getItem(LS_USER)));
    } catch {
      setUser(null);
    }
    setLoading(false);
  }, []);

  // Chế độ demo: không kiểm tra mật khẩu, chỉ lưu tên + email trong trình duyệt.
  function demoSignIn(email, name) {
    const u = { uid: `demo-${email.toLowerCase()}`, email, name: name || email };
    localStorage.setItem(LS_USER, JSON.stringify(u));
    setUser(u);
  }

  async function login(email, password) {
    if (!isFirebaseEnabled) return demoSignIn(email);
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err) {
      throw viError(err);
    }
  }

  async function register(name, email, password) {
    if (!isFirebaseEnabled) return demoSignIn(email, name);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      setUser(toUser({ ...cred.user, displayName: name }));
    } catch (err) {
      throw viError(err);
    }
  }

  async function logout() {
    if (isFirebaseEnabled) return signOut(auth);
    localStorage.removeItem(LS_USER);
    setUser(null);
  }

  const isAdmin = Boolean(
    user && ADMIN_EMAILS.includes(user.email?.toLowerCase())
  );

  return (
    <AuthContext.Provider
      value={{ user, loading, isAdmin, login, register, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
