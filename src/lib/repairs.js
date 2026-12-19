// Yêu cầu sửa chữa phía trình duyệt: gửi yêu cầu qua API, tải ảnh/video lên Firestore theo từng mảnh,
// đọc lại danh sách và ghép mảnh để xem ảnh/video.
import { Bytes, collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";
import { db } from "./firebase";
import { api } from "./store";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, MAX_VIDEO_BYTES, MEDIA_CHUNK, VIDEO_TYPES } from "./repair";

const newestFirst = (a, b) => (b.createdAt ?? 0) - (a.createdAt ?? 0);

/** Nén ảnh về tối đa 1600px, JPEG chất lượng 0.82 (ảnh điện thoại 5 MB còn khoảng 300 KB). */
async function compressImage(file) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d").drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  bitmap.close?.();
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error("Không đọc được ảnh."))), "image/jpeg", 0.82)
  );
}

/** Chuẩn bị file khách chọn: nén ảnh, kiểm tra dung lượng video. Trả về { blob, type, size, kind, name }. */
export async function prepareFile(file) {
  if (IMAGE_TYPES.includes(file.type) || file.type.startsWith("image/")) {
    let blob;
    try {
      blob = await compressImage(file);
    } catch {
      throw new Error(`Không đọc được ảnh "${file.name}". Hãy dùng ảnh JPG hoặc PNG.`);
    }
    if (blob.size > MAX_IMAGE_BYTES) throw new Error(`Ảnh "${file.name}" quá lớn.`);
    return { blob, type: "image/jpeg", size: blob.size, kind: "image", name: file.name };
  }
  if (VIDEO_TYPES.includes(file.type)) {
    if (file.size > MAX_VIDEO_BYTES) throw new Error(`Video "${file.name}" quá ${MAX_VIDEO_BYTES / 1048576} MB. Hãy quay ngắn hơn (khoảng 30 giây).`);
    return { blob: file, type: file.type, size: file.size, kind: "video", name: file.name };
  }
  throw new Error(`"${file.name}" không phải ảnh hoặc video MP4/MOV/WebM.`);
}

/** Gửi yêu cầu (chưa có file) – máy chủ trả về mã yêu cầu. */
export async function createRepairRequest(payload) {
  const { id } = await api("/api/repairs", payload);
  return id;
}

/** Tải các file lên theo thứ tự đã khai báo khi tạo yêu cầu. onProgress(0..1). */
export async function uploadRepairMedia(repairId, files, onProgress) {
  const total = files.reduce((s, f) => s + f.size, 0) || 1;
  let done = 0;
  for (let m = 0; m < files.length; m++) {
    const bytes = new Uint8Array(await files[m].blob.arrayBuffer());
    for (let p = 0, start = 0; start < bytes.length; p++, start += MEDIA_CHUNK) {
      const part = bytes.subarray(start, start + MEDIA_CHUNK);
      await setDoc(doc(db, "repairs", repairId, "chunks", `${m}_${p}`), { m, p, bin: Bytes.fromUint8Array(part) });
      done += part.length;
      onProgress?.(done / total);
    }
  }
}

/** Ghép mảnh thành đường dẫn xem được (blob:...). Gọi URL.revokeObjectURL khi không dùng nữa. */
export async function loadRepairMedia(repair) {
  const snap = await getDocs(collection(db, "repairs", repair.id, "chunks"));
  const parts = snap.docs.map((d) => d.data());
  return (repair.media ?? []).map((meta, m) => {
    const mine = parts.filter((x) => x.m === m).sort((a, b) => a.p - b.p);
    const complete = mine.length === meta.chunks;
    const url = mine.length ? URL.createObjectURL(new Blob(mine.map((x) => x.bin.toUint8Array()), { type: meta.type })) : null;
    return { ...meta, url, complete };
  });
}

export async function getMyRepairs(uid) {
  const snap = await getDocs(query(collection(db, "repairs"), where("userId", "==", uid)));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
}

export async function getAllRepairs() {
  const snap = await getDocs(collection(db, "repairs"));
  return snap.docs.map((d) => ({ id: d.id, ...d.data() })).sort(newestFirst);
}

/** Khách: { status: "cancelled" }. Quản trị viên: { status, quote, staffNote }. */
export async function updateRepairRequest(id, body) {
  await api(`/api/repairs/${encodeURIComponent(id)}`, body);
}
