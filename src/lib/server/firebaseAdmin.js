// Firebase Admin SDK – CHỈ dùng ở máy chủ (API route). Khóa bí mật đọc từ biến môi trường
// không có tiền tố NEXT_PUBLIC_, nên không bao giờ bị gửi xuống trình duyệt.
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
// Vercel lưu xuống dòng dạng "\n" – đổi lại thành ký tự xuống dòng thật; bỏ dấu ngoặc kép nếu lỡ dán vào
const privateKey = process.env.FIREBASE_PRIVATE_KEY?.trim().replace(/^"|"$/g, "").replace(/\\n/g, "\n");

export const isAdminConfigured = Boolean(projectId && clientEmail && privateKey);

function app() {
  return getApps()[0] ?? initializeApp({ credential: cert({ projectId, clientEmail, privateKey }) });
}

export const adminDb = () => getFirestore(app());

export const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || "")
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
