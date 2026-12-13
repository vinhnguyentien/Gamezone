// "Bộ não" của chatbot: hiểu câu hỏi bằng từ khóa và trả lời.
// Không dùng AI nên không cần API key, chạy hoàn toàn trên trình duyệt.
import { CATEGORIES } from "./categories";
import { CONTACT } from "./contact";
import { formatPrice } from "./format";

/** Bỏ dấu tiếng Việt, chữ thường, để so khớp từ khóa dễ hơn. */
export function normalize(text) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

// Khớp nguyên từ/cụm từ (để "hong" không khớp nhầm trong "khong")
const has = (text, words) =>
  words.some((w) => new RegExp(`(^|[^a-z0-9])${w}([^a-z0-9]|$)`).test(text));

export const QUICK_REPLIES = [
  "PC Gaming dưới 20 triệu",
  "Có PS5 không?",
  "Nintendo Switch",
  "Đĩa game PS5",
  "Phí giao hàng",
  "Bảo hành",
  "Trả góp",
];

// Từ khóa → danh mục
const CATEGORY_WORDS = {
  // đặt trước PlayStation để "đĩa game ps5" được hiểu là đĩa game
  "dia-game": ["dia game", "dia ps5", "bang game", "game dia", "tua game"],
  "pc-gaming": ["pc", "may tinh ban", "may ban", "case", "desktop"],
  "laptop-gaming": ["laptop", "may tinh xach tay", "notebook"],
  playstation: ["ps5", "ps4", "playstation", "play station", "dualsense", "vr2"],
  xbox: ["xbox"],
  nintendo: ["switch", "nintendo"],
  "phu-kien": ["phu kien", "tay cam", "tai nghe", "ban phim", "chuot", "man hinh", "headset", "keyboard", "mouse"],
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

/** Tìm sản phẩm theo tên (mỗi từ trong câu khớp với tên sản phẩm). */
function searchByName(t, products) {
  const stop = new Set(["co", "khong", "ban", "mua", "gia", "bao", "nhieu", "cho", "minh", "toi", "em", "anh", "chi", "nao", "con", "hang", "may", "the", "la", "va", "voi"]);
  const words = t.split(/[^a-z0-9]+/).filter((w) => w.length >= 2 && !stop.has(w));
  if (!words.length) return [];
  return products
    .map((p) => {
      let name = normalize(`${p.name} ${p.brand}`);
      // Tên gọi tắt khách hay dùng
      if (name.includes("playstation 5")) name += " ps5";
      if (name.includes("nintendo switch")) name += " ns";
      return { p, score: words.filter((w) => name.includes(w)).length };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.p);
}

/**
 * Trả lời một tin nhắn.
 * @returns {{ text: string, products?: object[], links?: {href:string,label:string}[], quick?: string[] }}
 */
export function reply(message, products, user) {
  const t = normalize(message);
  const name = user?.name && !user.name.includes("@") ? ` ${user.name}` : "";

  if (!t) return { text: "Bạn cần mình giúp gì nè? 😊", quick: QUICK_REPLIES };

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
    return { text: "💳 Cửa hàng hỗ trợ trả góp 0% qua thẻ tín dụng cho đơn từ 3 triệu, kỳ hạn 6–12 tháng." };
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
  if (has(t, ["don hang", "kiem tra don", "don cua", "theo doi"])) {
    return {
      text: user ? "Bạn xem các đơn đã đặt và trạng thái ở trang Đơn hàng nhé." : "Bạn đăng nhập để xem các đơn đã đặt nhé.",
      links: [user ? { href: "/orders", label: "Xem đơn hàng" } : { href: "/login?next=/orders", label: "Đăng nhập" }],
    };
  }
  if (has(t, ["lien he", "hotline", "sdt", "so dien thoai", "dia chi", "cua hang o dau", "gio mo cua", "nhan vien", "tu van vien"])) {
    return {
      text:
        `📞 Hotline: ${CONTACT.phoneDisplay} – ${CONTACT.hours}.\n` +
        `📧 Email: ${CONTACT.email}`,
    };
  }

  // ----- Gợi ý sản phẩm -----
  const category = detectCategory(t);
  const budget = parseBudget(t);
  const byName = searchByName(t, products);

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
