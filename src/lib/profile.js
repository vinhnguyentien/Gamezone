// Hồ sơ CÔNG KHAI: chỉ gồm tên người dùng (username) và ảnh đại diện – ai cũng xem được
// (hiện ở phần đánh giá sản phẩm). Email, SĐT, địa chỉ nằm ở hồ sơ RIÊNG TƯ (users/{uid}),
// chỉ chủ tài khoản đọc được (xem firestore.rules).
//
// Firestore:
//   publicProfiles/{uid}   { username, avatar, updatedAt }
//   usernames/{tên viết thường} { uid }   – đảm bảo mỗi username chỉ 1 người dùng
import { doc, getDoc, runTransaction } from "firebase/firestore";
import { db, isFirebaseEnabled } from "./firebase";

export const USERNAME_RE = /^[A-Za-z0-9_.]{3,20}$/;
export const USERNAME_HINT = "3–20 ký tự: chữ không dấu, số, dấu chấm hoặc gạch dưới.";
const AVATAR_SIZE = 160;
const MAX_AVATAR_CHARS = 120_000;

const LS_PUBLIC = "gz_public_profiles";
const LS_NAMES = "gz_usernames";

function lsGet(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? {};
  } catch {
    return {};
  }
}
const lsSet = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export async function getPublicProfile(uid) {
  if (!uid) return null;
  if (isFirebaseEnabled) {
    const snap = await getDoc(doc(db, "publicProfiles", uid));
    return snap.exists() ? snap.data() : null;
  }
  return lsGet(LS_PUBLIC)[uid] ?? null;
}

/** Lấy hồ sơ công khai của nhiều người (dùng cho danh sách đánh giá). */
export async function getPublicProfiles(uids) {
  const unique = [...new Set(uids.filter(Boolean))];
  const list = await Promise.all(unique.map((uid) => getPublicProfile(uid).catch(() => null)));
  return Object.fromEntries(unique.map((uid, i) => [uid, list[i]]));
}

/**
 * Lưu hồ sơ công khai. Đổi username thì giữ chỗ tên mới và trả tên cũ trong cùng 1 giao dịch,
 * nên 2 người không thể trùng tên.
 */
export async function savePublicProfile(uid, { username, avatar }) {
  const name = String(username ?? "").trim();
  if (!USERNAME_RE.test(name)) throw new Error("Tên người dùng không hợp lệ (" + USERNAME_HINT + ")");
  const pic = String(avatar ?? "");
  if (pic && (!/^data:image\/(jpeg|png|webp);base64,/.test(pic) || pic.length > MAX_AVATAR_CHARS)) {
    throw new Error("Ảnh đại diện không hợp lệ.");
  }
  const key = name.toLowerCase();
  const data = { username: name, avatar: pic, updatedAt: Date.now() };

  if (!isFirebaseEnabled) {
    const names = lsGet(LS_NAMES);
    if (names[key] && names[key] !== uid) throw new Error("Tên người dùng này đã có người dùng.");
    const all = lsGet(LS_PUBLIC);
    const oldKey = all[uid]?.username?.toLowerCase();
    if (oldKey && oldKey !== key) delete names[oldKey];
    names[key] = uid;
    all[uid] = data;
    lsSet(LS_NAMES, names);
    lsSet(LS_PUBLIC, all);
    return data;
  }

  await runTransaction(db, async (tx) => {
    const profileRef = doc(db, "publicProfiles", uid);
    const nameRef = doc(db, "usernames", key);
    const [profileSnap, nameSnap] = await Promise.all([tx.get(profileRef), tx.get(nameRef)]);
    if (nameSnap.exists() && nameSnap.data().uid !== uid) throw new Error("Tên người dùng này đã có người dùng.");
    const oldKey = profileSnap.exists() ? profileSnap.data().username?.toLowerCase() : null;
    if (oldKey && oldKey !== key) tx.delete(doc(db, "usernames", oldKey));
    if (!nameSnap.exists()) tx.set(nameRef, { uid });
    tx.set(profileRef, data);
  });
  return data;
}

/** Tạo username ngẫu nhiên cho tài khoản mới (không lấy từ email để tránh lộ email). */
export async function createDefaultProfile(uid) {
  for (let i = 0; i < 5; i++) {
    const username = `gamer${Math.floor(100000 + Math.random() * 900000)}`;
    try {
      return await savePublicProfile(uid, { username, avatar: "" });
    } catch (err) {
      if (!/đã có người dùng/.test(err.message)) throw err;
    }
  }
  throw new Error("Không tạo được tên người dùng.");
}

/** Thu nhỏ + cắt vuông ảnh ngay trên trình duyệt (160×160 JPEG, khoảng 10–20 KB). */
export function resizeAvatar(file) {
  return new Promise((resolve, reject) => {
    if (!file?.type?.startsWith("image/")) return reject(new Error("Vui lòng chọn file ảnh."));
    if (file.size > 5 * 1024 * 1024) return reject(new Error("Ảnh tối đa 5 MB."));
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const side = Math.min(img.width, img.height);
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = AVATAR_SIZE;
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
      ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, AVATAR_SIZE, AVATAR_SIZE);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL("image/jpeg", 0.85));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error("Không đọc được ảnh này."));
    };
    img.src = url;
  });
}

/* ---------- Che thông tin nhạy cảm khi hiển thị ---------- */

export function maskEmail(email = "") {
  const [name, domain] = email.split("@");
  if (!domain) return "•••";
  return `${name.slice(0, 2)}${"•".repeat(Math.max(3, name.length - 2))}@${domain}`;
}

export function maskPhone(phone = "") {
  return phone ? `${phone.slice(0, 3)}•••••${phone.slice(-2)}` : "";
}

export function maskAddress(address = "") {
  const parts = address.split(",").map((s) => s.trim()).filter(Boolean);
  // Chỉ để lộ tỉnh/thành (phần cuối), che số nhà, đường, phường...
  return parts.length > 1 ? `••••••, ${parts.at(-1)}` : address ? "••••••" : "";
}
