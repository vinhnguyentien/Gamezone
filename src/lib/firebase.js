// Kết nối Firebase. Nếu chưa điền cấu hình trong .env.local,
// web sẽ chạy ở "chế độ demo" (lưu dữ liệu trong trình duyệt).
import { initializeApp, getApps } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

// Đặt NEXT_PUBLIC_FORCE_DEMO=1 để chạy chế độ demo dù đã có cấu hình Firebase
// (tiện cho việc thử giao diện mà không đụng vào dữ liệu thật).
export const isFirebaseEnabled = Boolean(
  firebaseConfig.apiKey &&
    firebaseConfig.projectId &&
    process.env.NEXT_PUBLIC_FORCE_DEMO !== "1"
);

let auth = null;
let db = null;

if (isFirebaseEnabled) {
  const app = getApps()[0] ?? initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

export { auth, db };

// Danh sách email được vào trang quản trị (phân cách bằng dấu phẩy).
export const ADMIN_EMAILS = (
  process.env.NEXT_PUBLIC_ADMIN_EMAILS || "admin@gamezone.vn"
)
  .split(",")
  .map((e) => e.trim().toLowerCase())
  .filter(Boolean);
