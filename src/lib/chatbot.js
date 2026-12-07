// "Bộ não" của chatbot: hiểu câu hỏi bằng từ khóa và trả lời.
// Không dùng AI nên không cần API key, chạy hoàn toàn trên trình duyệt.
import { CATEGORIES } from "./categories";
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
        "🚚 Giao nhanh 2 giờ trong nội thành, 2–4 ngày với tỉnh khác.\n" +
        "Phí ship 30.000đ, MIỄN PHÍ cho đơn từ 2.000.000đ.",
    };
  }
  if (has(t, ["bao hanh", "doi tra", "loi", "hong", "sua"])) {
    return {
      text:
        "🛡️ Hàng mới bảo hành chính hãng 12–36 tháng tùy sản phẩm (ghi trong thông số).\n" +
        "Máy đã qua sử dụng bảo hành 3 tháng. Lỗi do nhà sản xuất được đổi mới trong 7 ngày.",
    };
  }
  if (has(t, ["tra gop", "gop", "tra truoc"])) {
    return { text: "💳 GameZone hỗ trợ trả góp 0% qua thẻ tín dụng cho đơn từ 3 triệu, kỳ hạn 6–12 tháng." };
  }
  if (has(t, ["thanh toan", "chuyen khoan", "cod", "tien mat"])) {
    return { text: "Bạn có thể thanh toán khi nhận hàng (COD) hoặc chuyển khoản ngân hàng. Chọn ở bước Thanh toán nhé." };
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
        "📞 Hotline: 1900 0000 (ví dụ) – 8:00 đến 21:00 mỗi ngày.\n" +
        "📧 Email: hotro@gamezone.vn (ví dụ).",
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
      "\"phí ship\"… hoặc gọi hotline 1900 0000 để được tư vấn trực tiếp nhé.",
    quick: QUICK_REPLIES,
  };
}
