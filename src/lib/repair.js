// Yêu cầu sửa chữa / bảo hành: danh mục, bảng giá tham khảo, khung giờ hẹn.
// Dùng chung cho trình duyệt (hiện giá dự kiến) và máy chủ (tính lại giá khi lưu, khách không sửa được).

/** Tiền công khi nhân viên đến tận nơi hỗ trợ. */
export const ONSITE_FEE = 100_000;

export const DEVICE_TYPES = [
  { id: "pc", label: "PC / máy tính bàn", icon: "🖥️" },
  { id: "laptop", label: "Laptop", icon: "💻" },
  { id: "console", label: "Máy chơi game (PS, Xbox, Switch)", icon: "🎮" },
  { id: "controller", label: "Tay cầm", icon: "🕹️" },
  { id: "monitor", label: "Màn hình", icon: "🖵" },
  { id: "accessory", label: "Phụ kiện (bàn phím, chuột, tai nghe...)", icon: "🎧" },
  { id: "other", label: "Khác", icon: "🔧" },
];

// Gợi ý lý do (khách bấm chọn) kèm giá sửa tham khảo. quoteAfter: báo giá sau khi kiểm tra.
export const ISSUES = [
  { id: "broken", label: "Thiết bị hỏng hóc", quoteAfter: true, note: "Kiểm tra miễn phí, báo giá trước khi sửa" },
  { id: "warranty", label: "Đồ cần bảo hành", min: 0, max: 0, note: "Miễn phí nếu còn hạn và lỗi do nhà sản xuất" },
  { id: "no_power", label: "Không lên nguồn", min: 300_000, max: 1_500_000 },
  { id: "screen", label: "Màn hình lỗi, sọc, chết điểm", min: 500_000, max: 3_000_000 },
  { id: "overheat", label: "Quá nóng, tự tắt, quạt kêu to", min: 150_000, max: 400_000 },
  { id: "controller", label: "Tay cầm trôi analog, liệt nút", min: 150_000, max: 450_000 },
  { id: "port", label: "Hỏng cổng sạc, HDMI, USB", min: 250_000, max: 800_000 },
  { id: "water", label: "Vào nước, rơi vỡ", min: 300_000, max: 3_000_000 },
  { id: "cleaning", label: "Vệ sinh, tra keo tản nhiệt", min: 150_000, max: 350_000 },
  { id: "software", label: "Cài Windows, phần mềm, lỗi hệ điều hành", min: 100_000, max: 250_000 },
  { id: "upgrade", label: "Nâng cấp RAM, SSD, linh kiện", min: 100_000, max: 200_000, note: "Tiền công, chưa gồm linh kiện" },
];

export const TIME_SLOTS = ["08:00 – 10:00", "10:00 – 12:00", "13:30 – 15:30", "15:30 – 17:30", "18:00 – 20:00"];

/** Đặt lịch trước tối thiểu 1 ngày, tối đa 30 ngày. */
export const BOOK_DAYS_MAX = 30;

export const REPAIR_MODES = {
  store: { label: "Mang đến cửa hàng", icon: "🏬" },
  onsite: { label: "Nhân viên đến tận nơi", icon: "🛵" },
};

export const REPAIR_STATUS = {
  new: { label: "Chờ xác nhận", color: "bg-yellow-100 text-yellow-800" },
  confirmed: { label: "Đã xác nhận lịch hẹn", color: "bg-sky-100 text-sky-800" },
  in_progress: { label: "Đang sửa chữa", color: "bg-violet-100 text-violet-800" },
  done: { label: "Hoàn thành", color: "bg-green-100 text-green-800" },
  cancelled: { label: "Đã hủy", color: "bg-gray-200 text-gray-700" },
};

// Ảnh/video đính kèm: lưu trong Firestore theo từng mảnh ≤ 900 KB (gói Firebase miễn phí không có Storage).
export const MEDIA_CHUNK = 900_000;
export const MAX_IMAGES = 4;
export const MAX_VIDEOS = 2;
export const MAX_VIDEO_BYTES = 20 * 1024 * 1024;
export const MAX_IMAGE_BYTES = 2 * 1024 * 1024; // sau khi nén
export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];

/**
 * Giá dự kiến cho các lý do đã chọn.
 * @returns {{ lines: {id,label,text}[], min: number, max: number, fee: number, quoteAfter: boolean }}
 */
export function estimateRepair(issueIds, mode) {
  const picked = ISSUES.filter((i) => issueIds.includes(i.id));
  let min = 0;
  let max = 0;
  let quoteAfter = picked.length === 0;
  const lines = picked.map((i) => {
    if (i.quoteAfter) {
      quoteAfter = true;
      return { id: i.id, label: i.label, text: "Báo giá sau khi kiểm tra" };
    }
    min += i.min;
    max += i.max;
    return { id: i.id, label: i.label, text: i.max === 0 ? "Miễn phí*" : `${vnd(i.min)} – ${vnd(i.max)}` };
  });
  return { lines, min, max, fee: mode === "onsite" ? ONSITE_FEE : 0, quoteAfter };
}

export function vnd(value) {
  return `${Math.round(Number(value) || 0).toLocaleString("vi-VN")}đ`;
}

/** Ngày hôm nay theo giờ Việt Nam, dạng YYYY-MM-DD (cộng thêm `addDays` ngày). */
export function vnDate(addDays = 0) {
  return new Date(Date.now() + 7 * 3600_000 + addDays * 86_400_000).toISOString().slice(0, 10);
}
