// Kiểm tra tương thích linh kiện cho trang Build PC.
// build: { cpu, mainboard, ram, vga, ssd, psu, case, cooler } – mỗi mục là 1 sản phẩm (có product.part) hoặc undefined.
import { PART_TYPES } from "./categories";

const spec = (p, label) => p?.specs?.find((s) => s.label === label)?.value ?? "";

/** Công suất ước tính của cả bộ máy (W): CPU + VGA + ~80W cho mainboard, RAM, SSD, quạt. */
export function estimateWatt(build) {
  if (!build.cpu && !build.vga) return 0;
  return (build.cpu?.part.tdp ?? 0) + (build.vga?.part.tdp ?? 0) + 80;
}

/**
 * Kiểm tra 1 linh kiện có hợp với các linh kiện đã chọn khác không.
 * Trả về danh sách lỗi (chuỗi) – rỗng nghĩa là lắp được.
 */
export function conflictsOf(type, p, build) {
  const b = { ...build, [type]: p };
  const errors = [];
  const cpu = b.cpu?.part;
  const main = b.mainboard?.part;
  const cs = b.case?.part;
  if (type === "cpu" || type === "mainboard") {
    if (cpu && main && cpu.socket !== main.socket) errors.push(`CPU dùng socket ${cpu.socket} nhưng mainboard là ${main.socket}`);
  }
  if (type === "ram" || type === "mainboard") {
    if (b.ram && main && b.ram.part.memory !== main.memory) errors.push(`Mainboard dùng ${main.memory}, RAM là ${b.ram.part.memory}`);
  }
  if (type === "case" || type === "mainboard") {
    if (cs && main && !cs.forms.includes(main.form)) errors.push(`Vỏ case không lắp được mainboard ${main.form}`);
  }
  if (type === "case" || type === "vga") {
    if (cs && b.vga && b.vga.part.length > cs.gpuMax) errors.push(`Card dài ${b.vga.part.length}mm, vỏ case chỉ chứa tối đa ${cs.gpuMax}mm`);
  }
  if (type === "cooler" || type === "cpu") {
    if (b.cooler && cpu && !b.cooler.part.sockets.includes(cpu.socket)) errors.push(`Tản nhiệt không hỗ trợ socket ${cpu.socket}`);
  }
  if (type === "cooler" || type === "case") {
    const c = b.cooler?.part;
    if (c && cs) {
      if (c.height && c.height > cs.coolerMax) errors.push(`Tản khí cao ${c.height}mm, vỏ case chỉ chứa ${cs.coolerMax}mm`);
      if (c.radiator && c.radiator > (cs.radiator ?? 0)) errors.push(`Vỏ case không lắp được két tản nước ${c.radiator}mm`);
    }
  }
  if (type === "psu" || type === "cpu" || type === "vga") {
    const need = estimateWatt(b);
    if (b.psu && need && b.psu.part.watt < need) errors.push(`Nguồn ${b.psu.part.watt}W không đủ (cần khoảng ${need}W)`);
  }
  return errors;
}

/** Toàn bộ lỗi + cảnh báo của cấu hình. */
export function checkBuild(build) {
  const errors = new Set();
  for (const t of PART_TYPES) {
    if (build[t.type]) conflictsOf(t.type, build[t.type], build).forEach((e) => errors.add(e));
  }
  const warnings = [];
  const need = estimateWatt(build);
  if (build.psu && need && build.psu.part.watt >= need && build.psu.part.watt < need * 1.3) {
    warnings.push(`Nguồn ${build.psu.part.watt}W hơi sát công suất (~${need}W), nên chọn dư khoảng 30% để máy bền và êm.`);
  }
  if (build.cpu && !build.vga && /không/i.test(spec(build.cpu, "Đồ họa tích hợp"))) {
    warnings.push("CPU này không có đồ họa tích hợp – bắt buộc phải thêm card đồ họa (VGA) mới xuất được hình.");
  }
  if (build.cpu && !build.cooler && build.cpu.part.tdp > 100) {
    warnings.push("CPU công suất cao không kèm tản nhiệt – nên chọn thêm tản nhiệt CPU.");
  }
  if (build.cooler && build.cpu && build.cooler.part.tdpMax && build.cooler.part.tdpMax < build.cpu.part.tdp) {
    warnings.push(`Tản nhiệt giải được ~${build.cooler.part.tdpMax}W, thấp hơn mức tối đa của CPU (${build.cpu.part.tdp}W).`);
  }
  const missing = PART_TYPES.filter((t) => t.required && !build[t.type]).map((t) => t.name);
  return { errors: [...errors], warnings, missing, watt: need };
}
