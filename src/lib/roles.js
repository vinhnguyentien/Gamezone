// Phân quyền trong cửa hàng: quản trị viên (chủ cửa hàng) và nhân viên.
// Dùng chung cho trình duyệt và máy chủ, để hai bên luôn áp dụng cùng một luật.
//  - Quản trị viên: email nằm trong NEXT_PUBLIC_ADMIN_EMAILS (và trong firestore.rules), đã xác minh.
//  - Nhân viên: email được quản trị viên thêm vào tab "Nhân viên" (Firestore: staff/<email>), đang hoạt động, đã xác minh.

export const ROLE_LABEL = { admin: "Quản trị viên", staff: "Nhân viên", customer: "Khách", system: "Hệ thống" };

/** Các tab của trang quản lý và vai trò được xem. Thứ tự trong mảng = thứ tự hiển thị. */
export const PANEL_TABS = [
  { key: "products", label: "📦 Sản phẩm", roles: ["admin"] },
  { key: "orders", label: "🧾 Đơn hàng", roles: ["admin", "staff"] },
  { key: "reports", label: "📊 Báo cáo", roles: ["admin", "staff"] },
  { key: "customers", label: "👥 Khách hàng", roles: ["admin"] },
  { key: "support", label: "💬 Hỗ trợ (chat)", roles: ["admin", "staff"] },
  { key: "repairs", label: "🛠️ Sửa chữa", roles: ["admin", "staff"] },
  { key: "staff", label: "👤 Nhân viên", roles: ["admin"] },
];

/** Tab mở sẵn: quản trị viên vào Sản phẩm, nhân viên vào Hỗ trợ (việc chính khi trực). */
export function tabsFor(role) {
  const tabs = PANEL_TABS.filter((t) => t.roles.includes(role));
  const first = role === "staff" ? "support" : "products";
  return { tabs, defaultTab: tabs.some((t) => t.key === first) ? first : tabs[0]?.key };
}

/** Tên hiện cho khách khi trả lời chat, và ghi vào lịch sử đơn / sửa chữa. */
export function actorName(role, staffName) {
  return role === "admin" ? "Quản lý" : staffName || "Nhân viên";
}

export const STAFF_NAME_MAX = 30;
export const EMAIL_RE = /^[^@\s/]+@[^@\s/]+\.[^@\s/]+$/;
export const normalizeEmail = (email) => String(email ?? "").trim().toLowerCase();

// Đơn hàng chỉ đi tới: Chờ xác nhận -> Đang giao -> Hoàn thành
const FLOW = ["pending", "shipping", "done"];

/**
 * Nhân viên có được chuyển đơn sang trạng thái `status` không?
 * Trả về lý do không được (chuỗi tiếng Việt), hoặc "" nếu được.
 */
export function staffStatusError(order, status) {
  if (order.status === "cancelled") return "Đơn đã hủy thì không thể mở lại.";
  if (status === "cancelled") {
    if (order.paymentStatus === "paid") return "Đơn đã thanh toán online: chỉ quản trị viên được hủy (cần hoàn tiền cho khách).";
    if (order.status === "done") return "Đơn đã hoàn thành: chỉ quản trị viên được hủy.";
    return "";
  }
  if (!FLOW.includes(status)) return "Trạng thái không hợp lệ.";
  if (FLOW.indexOf(status) < FLOW.indexOf(order.status)) {
    return "Nhân viên chỉ được chuyển đơn sang bước tiếp theo, không lùi lại. Cần sửa, hãy báo quản trị viên.";
  }
  return "";
}
