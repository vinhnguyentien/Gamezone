// Yêu cầu sửa chữa / bảo hành: kiểm tra dữ liệu, tính giá dự kiến và lưu trên máy chủ.
// Trình duyệt không được tự ghi vào repairs (xem firestore.rules), chỉ được tải lên các mảnh ảnh/video
// đã khai báo trước ở đây, nên không thể sửa giá, trạng thái hay tải lên quá dung lượng cho phép.
import { HttpError } from "./http";
import { adminDb } from "./firebaseAdmin";
import { cleanText } from "./validate";
import { notifyAdmin, notifyUser } from "./notify";
import { PHONE_RE } from "../shop";
import { SHOWROOMS } from "../showrooms";
import {
  BOOK_DAYS_MAX,
  DEVICE_TYPES,
  IMAGE_TYPES,
  ISSUES,
  MAX_IMAGES,
  MAX_IMAGE_BYTES,
  MAX_VIDEOS,
  MAX_VIDEO_BYTES,
  MEDIA_CHUNK,
  REPAIR_MODES,
  REPAIR_STATUS,
  TIME_SLOTS,
  VIDEO_TYPES,
  estimateRepair,
  vnDate,
  vnd,
} from "../repair";

function validateMedia(list) {
  if (!Array.isArray(list)) return [];
  const media = list.slice(0, MAX_IMAGES + MAX_VIDEOS).map((m) => {
    const type = String(m?.type ?? "");
    const size = Number(m?.size);
    const kind = IMAGE_TYPES.includes(type) ? "image" : VIDEO_TYPES.includes(type) ? "video" : null;
    if (!kind) throw new HttpError(400, "Chỉ nhận ảnh JPG/PNG/WebP và video MP4/WebM/MOV.");
    const limit = kind === "image" ? MAX_IMAGE_BYTES : MAX_VIDEO_BYTES;
    if (!Number.isInteger(size) || size < 1 || size > limit) {
      throw new HttpError(400, `Mỗi ${kind === "image" ? "ảnh" : "video"} tối đa ${Math.round(limit / 1048576)} MB.`);
    }
    return { kind, type, size, chunks: Math.ceil(size / MEDIA_CHUNK) };
  });
  if (media.filter((m) => m.kind === "image").length > MAX_IMAGES) throw new HttpError(400, `Tối đa ${MAX_IMAGES} ảnh.`);
  if (media.filter((m) => m.kind === "video").length > MAX_VIDEOS) throw new HttpError(400, `Tối đa ${MAX_VIDEOS} video.`);
  return media;
}

export function validateRepairInput(body) {
  const contact = { name: cleanText(body?.contact?.name, 60), phone: cleanText(body?.contact?.phone, 15) };
  if (contact.name.length < 2) throw new HttpError(400, "Vui lòng nhập họ tên.");
  if (!PHONE_RE.test(contact.phone)) throw new HttpError(400, "Số điện thoại phải gồm 10 chữ số, bắt đầu bằng 0.");

  const deviceType = DEVICE_TYPES.some((d) => d.id === body?.device?.type) ? body.device.type : null;
  if (!deviceType) throw new HttpError(400, "Vui lòng chọn loại thiết bị.");
  const device = {
    type: deviceType,
    name: cleanText(body?.device?.name, 120),
    orderId: cleanText(body?.device?.orderId, 40),
  };
  if (device.name.length < 2) throw new HttpError(400, "Vui lòng nhập tên thiết bị (ví dụ: PS5 Slim, laptop ASUS TUF...).");

  const issues = [...new Set((Array.isArray(body?.issues) ? body.issues : []).filter((id) => ISSUES.some((i) => i.id === id)))];
  const description = String(body?.description ?? "").trim().slice(0, 1000);
  if (issues.length === 0 && description.length < 10) {
    throw new HttpError(400, "Hãy chọn một lý do gợi ý hoặc mô tả lỗi (ít nhất 10 ký tự).");
  }

  const mode = REPAIR_MODES[body?.mode] ? body.mode : null;
  if (!mode) throw new HttpError(400, "Vui lòng chọn mang đến cửa hàng hoặc nhân viên đến tận nơi.");
  const showroomId = mode === "store" ? cleanText(body?.showroomId, 40) : "";
  const address = mode === "onsite" ? cleanText(body?.address, 250) : "";
  if (mode === "store" && !SHOWROOMS.some((s) => s.id === showroomId)) throw new HttpError(400, "Vui lòng chọn cửa hàng.");
  if (mode === "onsite" && address.length < 10) throw new HttpError(400, "Vui lòng nhập địa chỉ đầy đủ để nhân viên đến.");

  const date = String(body?.date ?? "");
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || date < vnDate(1) || date > vnDate(BOOK_DAYS_MAX)) {
    throw new HttpError(400, `Ngày hẹn phải từ ngày mai đến ${BOOK_DAYS_MAX} ngày tới.`);
  }
  const slot = TIME_SLOTS.includes(body?.slot) ? body.slot : null;
  if (!slot) throw new HttpError(400, "Vui lòng chọn khung giờ hẹn.");

  return { contact, device, issues, description, mode, showroomId, address, date, slot, media: validateMedia(body?.media) };
}

export async function createRepair(user, input) {
  const db = adminDb();
  // Gắn với đơn đã mua: chỉ nhận đơn của chính khách này
  if (input.device.orderId) {
    const order = await db.collection("orders").doc(input.device.orderId).get();
    if (!order.exists || order.data().userId !== user.uid) throw new HttpError(400, "Không tìm thấy đơn hàng đã chọn.");
  }
  const open = await db.collection("repairs").where("userId", "==", user.uid).where("status", "==", "new").get();
  if (open.size >= 3) throw new HttpError(429, "Bạn đang có 3 yêu cầu chờ xác nhận. Vui lòng chờ cửa hàng liên hệ trước khi gửi thêm.");

  const { lines, ...estimate } = estimateRepair(input.issues, input.mode);
  const now = Date.now();
  const ref = db.collection("repairs").doc();
  await ref.set({
    ...input,
    userId: user.uid,
    email: user.email,
    estimate,
    issueLabels: lines.map((l) => l.label),
    status: "new",
    quote: null,
    staffNote: "",
    createdAt: now,
    updatedAt: now,
  });

  const where = input.mode === "onsite" ? `nhân viên đến ${input.address}` : SHOWROOMS.find((s) => s.id === input.showroomId)?.name;
  await Promise.all([
    notifyUser({
      userId: user.uid,
      email: user.email,
      title: "Đã nhận yêu cầu sửa chữa / bảo hành",
      body: `Cửa hàng đã nhận yêu cầu cho "${input.device.name}" (hẹn ${input.slot} ngày ${formatDay(input.date)}, ${where}). Nhân viên sẽ gọi ${input.contact.phone} để xác nhận lịch.`,
      link: `/ho-tro-sua-chua#yc-${ref.id}`,
    }),
    notifyAdmin({
      title: `Yêu cầu sửa chữa mới: ${input.device.name}`,
      body: `${input.contact.name} (${input.contact.phone}) – ${lines.map((l) => l.label).join(", ") || input.description.slice(0, 100)}. Hẹn ${input.slot} ngày ${formatDay(input.date)}, ${where}.`,
      link: "/admin?tab=repairs",
    }),
  ]);
  return ref.id;
}

const formatDay = (ymd) => ymd.split("-").reverse().join("/");

/** Quản trị viên / nhân viên cập nhật trạng thái / báo giá / ghi chú; khách chỉ được tự hủy khi còn "Chờ xác nhận". */
export async function updateRepair(user, id, body) {
  const db = adminDb();
  const ref = db.collection("repairs").doc(String(id).slice(0, 40));
  const snap = await ref.get();
  if (!snap.exists) throw new HttpError(404, "Không tìm thấy yêu cầu.");
  const repair = snap.data();

  if (!user.isTeam) {
    if (repair.userId !== user.uid) throw new HttpError(404, "Không tìm thấy yêu cầu.");
    if (body?.status !== "cancelled" || repair.status !== "new") {
      throw new HttpError(400, "Chỉ hủy được yêu cầu đang chờ xác nhận. Cần đổi lịch, vui lòng gọi hotline.");
    }
    await ref.update({ status: "cancelled", updatedAt: Date.now() });
    return;
  }

  const status = REPAIR_STATUS[body?.status] ? body.status : repair.status;
  const quote = body?.quote === null || body?.quote === "" || body?.quote === undefined ? null : Math.round(Number(body.quote));
  if (quote !== null && (!Number.isFinite(quote) || quote < 0 || quote > 100_000_000)) throw new HttpError(400, "Báo giá không hợp lệ.");
  const staffNote = String(body?.staffNote ?? "").trim().slice(0, 500);
  const changed = status !== repair.status || quote !== repair.quote || staffNote !== repair.staffNote;
  if (!changed) return;
  const now = Date.now();
  await ref.update({ status, quote, staffNote, updatedAt: now, updatedBy: { name: user.actorName, role: user.role, at: now } });

  const parts = [`Trạng thái: ${REPAIR_STATUS[status].label}.`];
  if (quote !== null) parts.push(`Báo giá sửa chữa: ${vnd(quote)}${repair.mode === "onsite" ? ` (+ ${vnd(repair.estimate.fee)} tiền công đến tận nơi)` : ""}.`);
  if (staffNote) parts.push(`Lời nhắn: ${staffNote}`);
  await notifyUser({
    userId: repair.userId,
    email: repair.email,
    title: `Cập nhật yêu cầu sửa chữa "${repair.device.name}"`,
    body: parts.join(" "),
    link: `/ho-tro-sua-chua#yc-${id}`,
  });
}
