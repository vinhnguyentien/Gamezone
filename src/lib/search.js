// Tìm kiếm sản phẩm không phân biệt dấu tiếng Việt, có tên gọi tắt (ps5, ns, vga, rtx...).

/** Bỏ dấu tiếng Việt, chữ thường, gộp khoảng trắng. */
export function normalize(text) {
  return String(text ?? "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/đ/g, "d")
    .replace(/\s+/g, " ")
    .trim();
}

// Tên gọi tắt khách hay dùng -> từ có trong tên sản phẩm
const ALIASES = {
  ps5: "playstation 5",
  ps: "playstation",
  ns: "nintendo switch",
  sw2: "switch 2",
  xsx: "xbox series x",
  xss: "xbox series s",
  vga: "vga card do hoa",
  "card man hinh": "vga",
  psu: "nguon",
  main: "mainboard",
  ssd: "ssd",
  "tan nhiet": "tan nhiet",
};

/** Chuỗi để tìm kiếm của 1 sản phẩm (tên + hãng + thông số + từ gọi tắt). */
export function searchText(p) {
  let t = normalize(`${p.name} ${p.brand} ${(p.specs ?? []).map((s) => s.value).join(" ")}`);
  if (t.includes("playstation 5")) t += " ps5";
  if (t.includes("nintendo switch")) t += " ns";
  if (p.part?.type) t += ` ${p.part.type}`;
  return t;
}

/**
 * Tìm và xếp hạng sản phẩm: mỗi từ khóa khớp được 1 điểm, khớp trong tên được thêm điểm.
 * Trả về danh sách sản phẩm đã sắp xếp theo độ phù hợp.
 */
export function searchProducts(query, products) {
  let q = normalize(query);
  for (const [short, full] of Object.entries(ALIASES)) {
    if (new RegExp(`(^| )${short}( |$)`).test(q)) q += ` ${full}`;
  }
  const words = [...new Set(q.split(/[^a-z0-9.]+/).filter((w) => w.length >= 2))];
  if (!words.length) return [];
  return products
    .map((p) => {
      const name = normalize(p.name);
      const text = searchText(p);
      let score = 0;
      for (const w of words) {
        if (name.includes(w)) score += 2;
        else if (text.includes(w)) score += 1;
      }
      return { p, score };
    })
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (b.p.stock > 0) - (a.p.stock > 0))
    .map((x) => x.p);
}
