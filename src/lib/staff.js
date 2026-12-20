// Danh sách nhân viên do quản trị viên quản lý (Firestore: staff/<email viết thường>).
// Luật Firestore: chỉ quản trị viên được thêm/sửa/xóa; mỗi người chỉ đọc được bản ghi của chính email mình.
// Chế độ demo: lưu trong localStorage.
import { collection, deleteDoc, doc, getDocs, onSnapshot, setDoc } from "firebase/firestore";
import { ADMIN_EMAILS, db, isFirebaseEnabled } from "./firebase";
import { EMAIL_RE, normalizeEmail, STAFF_NAME_MAX } from "./roles";

const LS_STAFF = "gz_staff";
const EVENT = "gz-staff-change";

function demoList() {
  try {
    return JSON.parse(localStorage.getItem(LS_STAFF) ?? "[]");
  } catch {
    return [];
  }
}
function demoSave(list) {
  localStorage.setItem(LS_STAFF, JSON.stringify(list));
  window.dispatchEvent(new Event(EVENT));
}

const byNewest = (a, b) => (b.addedAt ?? 0) - (a.addedAt ?? 0);

export async function getStaffList() {
  if (!isFirebaseEnabled) return demoList().sort(byNewest);
  const snap = await getDocs(collection(db, "staff"));
  return snap.docs.map((d) => d.data()).sort(byNewest);
}

/**
 * Theo dõi bản ghi nhân viên của 1 email: quản trị viên khóa/xóa thì trang của nhân viên đổi ngay.
 * cb(null) nếu email này không phải nhân viên. Trả về hàm hủy theo dõi.
 */
export function watchStaffMember(email, cb) {
  const id = normalizeEmail(email);
  if (!isFirebaseEnabled) {
    const read = () => cb(demoList().find((s) => s.email === id) ?? null);
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVENT, read);
      window.removeEventListener("storage", read);
    };
  }
  return onSnapshot(
    doc(db, "staff", id),
    (snap) => cb(snap.exists() ? snap.data() : null),
    () => cb(null) // chưa dán luật mới hoặc không có quyền -> coi như không phải nhân viên
  );
}

/** Kiểm tra dữ liệu trước khi lưu. Trả về bản ghi sạch hoặc ném lỗi tiếng Việt. */
function clean({ email, name, active }, list, editing) {
  const id = normalizeEmail(email);
  if (!EMAIL_RE.test(id) || id.length > 100) throw new Error("Email không hợp lệ.");
  if (ADMIN_EMAILS.includes(id)) throw new Error("Email này là quản trị viên, đã có toàn quyền.");
  const cleanName = String(name ?? "").trim().replace(/\s+/g, " ").slice(0, STAFF_NAME_MAX);
  if (!cleanName) throw new Error("Vui lòng nhập tên hiển thị (khách sẽ thấy tên này khi chat).");
  if (!editing && list.some((s) => s.email === id)) throw new Error("Email này đã là nhân viên.");
  // Tên không trùng nhau để lịch sử xử lý đơn / chat biết rõ ai làm
  if (list.some((s) => s.email !== id && s.name.toLowerCase() === cleanName.toLowerCase())) {
    throw new Error(`Tên "${cleanName}" đã có nhân viên khác dùng, hãy đặt tên khác (ví dụ thêm họ).`);
  }
  return { email: id, name: cleanName, active: active !== false };
}

/** Thêm nhân viên mới hoặc sửa tên / khóa / mở khóa. */
export async function saveStaffMember(input, { editing = false } = {}) {
  const list = await getStaffList();
  const data = clean(input, list, editing);
  const old = list.find((s) => s.email === data.email);
  const now = Date.now();
  const record = { ...data, addedAt: old?.addedAt ?? now, updatedAt: now };
  if (!isFirebaseEnabled) {
    demoSave([...list.filter((s) => s.email !== data.email), record]);
    return record;
  }
  await setDoc(doc(db, "staff", data.email), record);
  return record;
}

export async function removeStaffMember(email) {
  const id = normalizeEmail(email);
  if (!isFirebaseEnabled) {
    demoSave(demoList().filter((s) => s.email !== id));
    return;
  }
  await deleteDoc(doc(db, "staff", id));
}
