"use client";

import { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from "firebase/auth";
import { ADMIN_EMAILS, auth, isFirebaseEnabled } from "@/lib/firebase";
import { createDefaultProfile, getPublicProfile, savePublicProfile } from "@/lib/profile";
import { actorName, normalizeEmail } from "@/lib/roles";
import { watchStaffMember } from "@/lib/staff";

const AuthContext = createContext(null);
const LS_USER = "gz_demo_user";

function toUser(u) {
  return u ? { uid: u.uid, email: u.email, name: u.displayName || u.email, emailVerified: Boolean(u.emailVerified) } : null;
}

// Đổi mã lỗi Firebase sang tiếng Việt
function viError(err) {
  const map = {
    "auth/invalid-credential": "Email hoặc mật khẩu không đúng.",
    "auth/invalid-email": "Email không hợp lệ.",
    "auth/email-already-in-use": "Email này đã được đăng ký.",
    "auth/weak-password": "Mật khẩu cần ít nhất 6 ký tự.",
    "auth/too-many-requests": "Thử quá nhiều lần, vui lòng đợi một lát.",
    "auth/missing-email": "Vui lòng nhập email.",
    "auth/popup-closed-by-user": "Bạn đã đóng cửa sổ đăng nhập Google.",
    "auth/cancelled-popup-request": "Bạn đã đóng cửa sổ đăng nhập Google.",
    "auth/popup-blocked": "Trình duyệt đã chặn cửa sổ đăng nhập, hãy cho phép popup rồi thử lại.",
    "auth/operation-not-allowed": "Cửa hàng chưa bật cách đăng nhập này trong Firebase.",
    "auth/unauthorized-domain": "Tên miền này chưa được cho phép trong Firebase Authentication.",
    "auth/account-exists-with-different-credential": "Email này đã đăng ký bằng mật khẩu, hãy đăng nhập bằng mật khẩu.",
  };
  return new Error(map[err?.code] ?? err?.message ?? "Có lỗi xảy ra.");
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  // Hồ sơ công khai (username + ảnh đại diện). Tự tạo username ngẫu nhiên nếu chưa có.
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (!user) return;
    let alive = true;
    getPublicProfile(user.uid)
      .then((p) => p ?? createDefaultProfile(user.uid))
      .then((p) => alive && setProfile(p))
      .catch(() => alive && setProfile(null));
    return () => {
      alive = false;
    };
  }, [user?.uid]); // eslint-disable-line react-hooks/exhaustive-deps

  // Kiểm tra email đang đăng nhập có phải nhân viên không (theo dõi liên tục: bị khóa thì mất quyền ngay)
  const [staffCheck, setStaffCheck] = useState({ email: null, record: null });
  useEffect(() => {
    const email = normalizeEmail(user?.email);
    if (!email || ADMIN_EMAILS.includes(email)) return;
    return watchStaffMember(email, (record) => setStaffCheck({ email, record }));
  }, [user?.email]);

  async function updatePublicProfile(changes) {
    const saved = await savePublicProfile(user.uid, { ...profile, ...changes });
    setProfile(saved);
    return saved;
  }

  useEffect(() => {
    if (isFirebaseEnabled) {
      return onAuthStateChanged(auth, (u) => {
        setUser(toUser(u));
        setLoading(false);
      });
    }
    try {
      // Đọc localStorage sau khi trang đã hiển thị (tránh lệch giữa server và trình duyệt)
      const saved = JSON.parse(localStorage.getItem(LS_USER));
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setUser(saved ? { ...saved, emailVerified: true } : null); // chế độ demo: coi như đã xác minh
    } catch {
      setUser(null);
    }
    setLoading(false);
  }, []);

  // Chế độ demo: không kiểm tra mật khẩu, chỉ lưu tên + email trong trình duyệt.
  function demoSignIn(email, name) {
    const u = { uid: `demo-${email.toLowerCase()}`, email, name: name || email, emailVerified: true };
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
      // Gửi email xác minh: phải xác minh mới đặt hàng được (chống đăng ký bằng email giả)
      await sendEmailVerification(cred.user).catch(() => {});
      setUser(toUser({ ...cred.user, displayName: name }));
    } catch (err) {
      throw viError(err);
    }
  }

  async function loginWithGoogle() {
    if (!isFirebaseEnabled) throw new Error("Đăng nhập Google chỉ dùng được khi đã kết nối Firebase.");
    try {
      await signInWithPopup(auth, new GoogleAuthProvider());
    } catch (err) {
      throw viError(err);
    }
  }

  /** Gửi email đặt lại mật khẩu (Firebase gửi, web không bao giờ thấy mật khẩu). */
  async function resetPassword(email) {
    if (!isFirebaseEnabled) throw new Error("Chế độ demo không có mật khẩu để đặt lại.");
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (err) {
      // Không tiết lộ email có tồn tại hay không
      if (err?.code === "auth/user-not-found") return;
      throw viError(err);
    }
  }

  /** Gửi lại email xác minh. */
  async function sendVerification() {
    if (!isFirebaseEnabled || !auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      throw viError(err);
    }
  }

  /** Sau khi bấm link trong email: tải lại trạng thái xác minh + làm mới mã đăng nhập. Trả về true nếu đã xác minh. */
  async function refreshVerification() {
    if (!isFirebaseEnabled || !auth.currentUser) return true;
    await auth.currentUser.reload();
    await auth.currentUser.getIdToken(true);
    setUser(toUser(auth.currentUser));
    return auth.currentUser.emailVerified;
  }

  async function updateName(name) {
    const clean = String(name).trim().slice(0, 60);
    if (!clean) throw new Error("Vui lòng nhập họ tên.");
    if (isFirebaseEnabled) {
      await updateProfile(auth.currentUser, { displayName: clean });
    } else {
      localStorage.setItem(LS_USER, JSON.stringify({ ...user, name: clean }));
    }
    setUser((u) => ({ ...u, name: clean }));
  }

  async function logout() {
    setProfile(null);
    if (isFirebaseEnabled) return signOut(auth);
    localStorage.removeItem(LS_USER);
    setUser(null);
  }

  // Quản trị viên: email trong danh sách VÀ đã xác minh (máy chủ và Firestore rules cũng kiểm tra như vậy)
  const email = normalizeEmail(user?.email);
  const isAdminEmail = Boolean(email && ADMIN_EMAILS.includes(email));
  const isAdmin = isAdminEmail && Boolean(user?.emailVerified);

  // Nhân viên: email được quản trị viên thêm vào danh sách và đang hoạt động (cũng phải đã xác minh).
  // Ẩn/hiện ở đây chỉ để giao diện gọn; quyền thật do máy chủ và Firestore rules kiểm tra.
  const staffRecord = staffCheck.email === email ? staffCheck.record : null;
  const roleLoading = Boolean(email && !isAdminEmail && staffCheck.email !== email);
  const isStaffEmail = !isAdminEmail && Boolean(staffRecord?.active);
  const isStaff = isStaffEmail && Boolean(user?.emailVerified);
  const role = isAdmin ? "admin" : isStaff ? "staff" : null;

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin,
        isStaff,
        isTeam: isAdmin || isStaff,
        isTeamEmail: isAdminEmail || isStaffEmail,
        role,
        roleLoading,
        staffName: isStaff ? staffRecord.name : "",
        teamName: role ? actorName(role, staffRecord?.name) : "",
        login,
        register,
        logout,
        loginWithGoogle,
        resetPassword,
        updateName,
        sendVerification,
        refreshVerification,
        isAdminEmail,
        profile: user ? profile : null,
        updatePublicProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
