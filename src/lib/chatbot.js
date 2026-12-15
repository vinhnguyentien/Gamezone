// Bộ trả lời dự phòng của chatbot (không dùng AI, miễn phí): hiểu câu hỏi bằng từ khóa.
// Dùng khi chưa cấu hình khóa Claude API, khi API lỗi/hết lượt, hoặc ở chế độ demo.
// Chạy được cả ở máy chủ (/api/chat) lẫn trình duyệt.
import { CATEGORIES } from "./categories";
import { CONTACT } from "./contact";
import { formatPrice } from "./format";
import { normalize, searchProducts } from "./search";

export { normalize };

// Khớp nguyên từ/cụm từ (để "hong" không khớp nhầm trong "khong")
const has = (text, words) =>
  words.some((w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(text));

export const QUICK_REPLIES = ["Tư vấn PC gaming", "Laptop dưới 20 triệu", "Đĩa game PS5 mới", "Kiểm tra đơn hàng"];

/** Câu khách muốn gặp người thật. */
export function wantsHuman(text) {
  return has(normalize(text), ["gap nhan vien", "nhan vien", "tu van vien", "nguoi that", "gap nguoi", "noi chuyen voi nguoi", "admin", "chu shop"]);
}

/** Lý do ngắn gọn vì sao gợi ý sản phẩm (dựa trên thông số thật). */
export function reasonFor(p, budget) {
  const spec = (label) => p.specs?.find((s) => s.label === label)?.value;
  const parts = [];
  const gpu = spec("VGA") || spec("GPU");
  if (gpu) parts.push(gpu.replace(/NVIDIA GeForce |AMD Radeon /, ""));
  if (spec("CPU")) parts.push(spec("CPU").replace(/Intel Core |AMD /, ""));
  if (spec("Tần số quét")) parts.push(`${spec("Độ phân giải") ?? ""} ${spec("Tần số quét")}`.trim());
  if (p.oldPrice > p.price) parts.push(`đang giảm ${Math.round((1 - p.price / p.oldPrice) * 100)}%`);
  if (budget && budget.max < Infinity) parts.push(`còn dư ${formatPrice(budget.max - p.price)} so với ngân sách`);
  if (p.gifts?.length) parts.push(`tặng ${p.gifts[0].toLowerCase()}`);
  return parts.slice(0, 3).join(" · ") || p.description?.slice(0, 80) || "";
}

// Từ khóa → danh mục
const CATEGORY_WORDS = {
  // đặt trước PlayStation để "đĩa game ps5" được hiểu là đĩa game
  "dia-game": ["dia game", "dia ps5", "bang game", "game dia", "tua game"],
  "man-hinh": ["man hinh", "monitor"],
  "linh-kien": ["linh kien", "cpu", "vga", "card do hoa", "card man hinh", "mainboard", "main", "ram", "nguon", "psu", "ssd", "tan nhiet", "vo case"],
  "pc-gaming": ["pc", "may tinh ban", "may ban", "desktop"],
  "laptop-gaming": ["laptop", "may tinh xach tay", "notebook"],
  playstation: ["ps5", "ps4", "playstation", "play station", "dualsense", "vr2"],
  xbox: ["xbox"],
  nintendo: ["switch", "nintendo"],
  "phu-kien": ["phu kien", "tay cam", "tai nghe", "ban phim", "chuot", "headset", "keyboard", "mouse"],
};

/** Đọc ngân sách trong câu, ví dụ "dưới 20 triệu", "15tr", "khoảng 10 củ". */
function parseBudget(t) {
  const m = t.match(/(\d+(?:[.,]\d+)?)\s*(trieu|tr|cu)\b/);
  if (!m) return null;
  const value = parseFloat(m[1].replace(",", ".")) * 1_000_000;
  if (has(t, ["tren", "tro len", "hon", "lon hon"])) return { min: value, max: Infinity };
  if (has(t, ["khoang", "tam"])) return { min: value * 0.8, max: value * 1.2 };
  return { min: 0, max: value }; // mặc định hiểu là "dưới"
}

function detectCategory(t) {
  for (const [slug, words] of Object.entries(CATEGORY_WORDS)) {
    if (has(t, words)) return slug;
  }
  return null;
}

/**
 * Trả lời một tin nhắn.
 * @returns {{ text: string, products?: object[], links?: {href:string,label:string}[], quick?: string[] }}
 */
export function reply(message, products, user) {
  const t = normalize(message);
  const name = user?.name && !user.name.includes("@") ? ` ${user.name}` : "";

  if (!t) return { text: "Bạn cần mình giúp gì nè? 😊", quick: QUICK_REPLIES };
  if (wantsHuman(t)) {
    return { text: "Mình sẽ chuyển bạn sang nhân viên tư vấn nhé, vui lòng đợi trong giây lát 🙏", handoff: true };
  }


  if (has(t, ["cam on", "thank", "thanks", "tks"])) {
    return { text: "Không có gì ạ! Chúc bạn mua sắm vui vẻ 🎮 Cần gì cứ nhắn mình nhé." };
  }
  if (/^(xin chao|chao|hello|hi|hey|alo)\b/.test(t) || t === "shop oi") {
    return {
      text: `Chào bạn${name}! 👋 Mình là trợ lý GameZone. Bạn đang tìm PC, laptop hay máy chơi game?`,
      quick: QUICK_REPLIES,
    };
  }
  if (has(t, ["ship", "giao hang", "van chuyen", "phi giao", "bao lau", "khi nao nhan"])) {
    return {
      text:
        "🚚 Giao nhanh 2 giờ trong nội thành, 1–4 ngày với tỉnh khác.\n" +
        "Phí ship 30.000đ, MIỄN PHÍ cho đơn từ 2.000.000đ.",
      links: [{ href: "/chinh-sach/thanh-toan-van-chuyen", label: "Chính sách thanh toán và vận chuyển" }],
    };
  }
  if (has(t, ["doi tra", "tra hang", "hoan tien", "doi hang", "doi y"])) {
    return {
      text:
        "🔁 Lỗi do nhà sản xuất: 1 đổi 1 miễn phí trong 15 ngày đầu.\n" +
        "Đổi ý khi hàng còn nguyên seal: trả hàng trong 7 ngày (trừ 10% giá trị). Đĩa game đã bóc seal không áp dụng đổi trả.",
      links: [{ href: "/chinh-sach/doi-tra", label: "Chính sách đổi trả và hoàn tiền" }],
    };
  }
  if (has(t, ["bao hanh", "loi", "hong", "sua", "sua chua", "ve sinh", "drift", "troi"])) {
    return {
      text:
        "🛡️ Bảo hành: PC lắp sẵn 36 tháng, laptop 12–24 tháng, máy chơi game 12 tháng, phụ kiện 6–12 tháng, máy cũ 3 tháng.\n" +
        "Có nhận sửa chữa, vệ sinh máy; kiểm tra lỗi miễn phí, báo giá trước khi sửa.",
      links: [{ href: "/chinh-sach/bao-hanh-sua-chua", label: "Chính sách bảo hành và sửa chữa" }],
    };
  }
  if (has(t, ["tra gop", "gop", "tra truoc"])) {
    return { text: "💳 Trả góp qua thẻ tín dụng (đơn từ 3 triệu, kỳ hạn 6–12 tháng) được làm trực tiếp với nhân viên – website chưa trả góp tự động. Xem chi tiết tại trang /tra-gop hoặc bấm \"Chuyển sang nhân viên tư vấn\"." };
  }
  if (has(t, ["thanh toan", "chuyen khoan", "cod", "tien mat", "vnpay"])) {
    return {
      text: "Bạn có thể thanh toán khi nhận hàng (COD) hoặc thanh toán online qua VNPay (thẻ ATM, thẻ quốc tế, quét QR bằng app ngân hàng). Chọn ở bước Thanh toán nhé.",
      links: [{ href: "/chinh-sach/thanh-toan-van-chuyen", label: "Xem chi tiết" }],
    };
  }
  if (has(t, ["chinh sach", "mua hang", "dat hang the nao", "huy don"])) {
    return {
      text: "Bạn xem đầy đủ chính sách mua hàng, đổi trả, bảo hành và vận chuyển tại đây nhé.",
      links: [{ href: "/chinh-sach", label: "Các chính sách của cửa hàng" }],
    };
  }
  if (has(t, ["don hang", "kiem tra don", "don cua", "theo doi", "tra cuu don"])) {
    return {
      text: user
        ? "Bạn xem các đơn đã đặt và trạng thái ở trang Đơn hàng nhé. Hoặc tra cứu nhanh bằng mã đơn + số điện thoại."
        : "Bạn có thể tra cứu đơn bằng mã đơn + số điện thoại đặt hàng, hoặc đăng nhập để xem tất cả đơn.",
      links: [
        user ? { href: "/orders", label: "Xem đơn hàng" } : { href: "/login?next=/orders", label: "Đăng nhập" },
        { href: "/tra-cuu-don-hang", label: "Tra cứu đơn hàng" },
      ],
    };
  }

  // So sánh: "so sánh A và B"
  if (has(t, ["so sanh", "vs", "khac gi", "hay hon"])) {
    const sides = t.replace(/so sanh|khac gi|hay hon|nao|cai/g, " ").split(/ va | voi | vs |,/).map((x) => x.trim()).filter(Boolean);
    const picked = [...new Set(sides.map((side) => searchProducts(side, products)[0]).filter(Boolean))].slice(0, 3);
    if (picked.length >= 2) {
      const rows = picked.map((p) => `• ${p.name}: ${formatPrice(p.price)}${p.stock > 0 ? "" : " (tạm hết)"} – ${reasonFor(p)}`);
      const cheaper = [...picked].sort((a, b) => a.price - b.price)[0];
      return {
        text: `So sánh nhanh:\n${rows.join("\n")}\n\n${cheaper.name} rẻ hơn. Bạn có thể xem bảng so sánh chi tiết từng thông số.`,
        products: picked,
        links: [{ href: "/so-sanh", label: "Mở trang so sánh (tích “Thêm vào so sánh” ở thẻ sản phẩm)" }],
      };
    }
  }

  // Hỏi tư vấn chung chưa có ngân sách -> hỏi thêm
  if (has(t, ["tu van", "nen mua", "goi y", "chon may", "mua gi", "phu hop"]) && !parseBudget(t)) {
    const cat = detectCategory(t);
    const what = cat ? CATEGORIES.find((c) => c.slug === cat)?.name : "sản phẩm";
    return {
      text: `Mình tư vấn ${what} cho bạn nhé! Bạn cho mình biết thêm:\n1. Ngân sách khoảng bao nhiêu?\n2. Dùng để làm gì (chơi game gì, học tập, đồ họa...)?`,
      quick: cat === "laptop-gaming"
        ? ["Laptop dưới 20 triệu", "Laptop 20 – 30 triệu", "Laptop cho sinh viên đồ họa"]
        : ["PC gaming 15 triệu", "PC gaming 25 triệu", "PC chơi game AAA 40 triệu"],
    };
  }
  if (has(t, ["lien he", "hotline", "sdt", "so dien thoai", "dia chi", "cua hang o dau", "gio mo cua", "showroom"])) {
    return {
      text:
        `📞 Hotline: ${CONTACT.phoneDisplay} – ${CONTACT.hours}.\n` +
        `📧 Email: ${CONTACT.email}`,
    };
  }

  // ----- Gợi ý sản phẩm -----
  const category = detectCategory(t);
  const budget = parseBudget(t);
  const byName = searchProducts(t, products);

  const usingName = byName.length > 0 && !budget;
  let list = usingName ? byName : products;
  if (category) list = list.filter((p) => p.category === category);
  if (budget) list = list.filter((p) => p.price >= budget.min && p.price <= budget.max);
  if (budget) list = [...list].sort((a, b) => b.price - a.price); // gần ngân sách nhất trước
  list = list.filter((p) => p.stock > 0);

  if (category || budget || byName.length) {
    const catName = category ? CATEGORIES.find((c) => c.slug === category)?.name : "sản phẩm";
    const link = category
      ? { href: `/products?category=${category}`, label: `Xem tất cả ${catName}` }
      : { href: "/products", label: "Xem tất cả sản phẩm" };
    if (!list.length) {
      return {
        text: budget
          ? `Hiện chưa có ${catName} nào trong khoảng giá đó 😥 Bạn thử tăng ngân sách một chút nhé.`
          : `Hiện ${catName} này đang tạm hết hàng 😥`,
        links: [link],
      };
    }
    const top = list.slice(0, 3);
    const from = Math.min(...list.map((p) => p.price));
    if (budget) {
      const qs = new URLSearchParams({ ...(category ? { category } : {}), ...(budget.min > 0 ? { min: Math.round(budget.min) } : {}), ...(budget.max < Infinity ? { max: Math.round(budget.max) } : {}) });
      return {
        text: `Mình tìm được ${list.length} ${catName} hợp ngân sách của bạn. Đây là gói gợi ý:`,
        products: top,
        package: true,
        reasons: Object.fromEntries(top.map((p) => [p.id, reasonFor(p, budget)])),
        links: [{ href: `/products?${qs}`, label: "Xem tất cả gợi ý" }],
      };
    }
    return {
      text: budget
        ? `Mình tìm được ${list.length} ${catName} hợp ngân sách của bạn. Đây là vài gợi ý:`
        : usingName
          ? `Có ạ! Mình tìm thấy ${list.length} sản phẩm phù hợp, giá từ ${formatPrice(from)}:`
          : `GameZone đang có ${list.length} ${catName}, giá từ ${formatPrice(from)}. Gợi ý cho bạn:`,
      products: top,
      links: [link],
    };
  }

  return {
    text:
      "Xin lỗi, mình chưa hiểu ý bạn 😅 Bạn thử hỏi kiểu: \"laptop dưới 25 triệu\", \"có Xbox không\", " +
      "\"phí ship\"… hoặc gọi hotline " + CONTACT.phoneDisplay + " để được tư vấn trực tiếp nhé.",
    quick: QUICK_REPLIES,
  };
}
