// Bài viết Tin tức / Review / Hướng dẫn (nội dung tự viết cho đồ án).
// Mỗi bài: { slug, title, category, date, cover (emoji), tile (màu nền), excerpt, body: [{ h?, p?, list? }], products: [mã sản phẩm liên quan] }

export const POSTS = [
  {
    slug: "build-pc-20-trieu-2026",
    title: "Build PC chơi game 20 triệu: chọn linh kiện thế nào cho đáng tiền?",
    category: "Hướng dẫn",
    date: "2026-12-01",
    cover: "🧩",
    tile: "bg-amber-600",
    excerpt: "Với 20 triệu đồng, bạn có thể ráp một bộ PC chiến mượt game AAA ở Full HD và eSports ở 2K. Đây là cách phân bổ ngân sách hợp lý.",
    body: [
      { p: "Nguyên tắc chung khi build PC chơi game là dồn nhiều tiền nhất cho card đồ họa (VGA), sau đó tới CPU. Mainboard, RAM, nguồn chỉ cần đủ tốt và tương thích, không nên mua dư." },
      {
        h: "Phân bổ ngân sách gợi ý",
        list: [
          "Card đồ họa: khoảng 40% (RTX 4060 hoặc tương đương).",
          "CPU: khoảng 20% (Core i5-14400F hoặc Ryzen 5 7600).",
          "Mainboard + RAM: khoảng 20% – chọn đúng socket và đúng loại RAM (DDR4 hay DDR5).",
          "Nguồn, SSD, vỏ case: phần còn lại. Nguồn nên từ 650W, có chứng nhận 80 Plus.",
        ],
      },
      { h: "Những lỗi hay gặp", p: ["Mua mainboard DDR4 nhưng lại chọn RAM DDR5 (hoặc ngược lại), chọn case quá nhỏ không vừa card dài, hoặc mua nguồn không đủ công suất. Công cụ Build PC của cửa hàng tự kiểm tra các lỗi này giúp bạn."] },
      { p: "Hãy thử trang Build PC: chọn lần lượt CPU → Mainboard → RAM → VGA → Nguồn → Case → Tản nhiệt, hệ thống sẽ báo ngay nếu linh kiện không tương thích và tính tổng tiền theo thời gian thực." },
    ],
    products: ["cpu-i5-14400f", "main-b760m-ddr4", "ram-ddr4-16gb", "vga-rtx4060", "psu-650w-bronze"],
  },
  {
    slug: "review-ps5-pro",
    title: "Đánh giá PS5 Pro: có đáng nâng cấp từ PS5 thường?",
    category: "Review",
    date: "2026-11-20",
    cover: "🎮",
    tile: "bg-blue-600",
    excerpt: "PS5 Pro mạnh hơn rõ rệt ở chế độ hiệu năng, hình ảnh sắc nét hơn nhờ công nghệ upscale mới. Nhưng ai mới thật sự cần?",
    body: [
      { p: "PS5 Pro tập trung vào ba điểm: GPU mạnh hơn, Ray Tracing tốt hơn và công nghệ upscale PSSR giúp game vừa sắc nét vừa giữ khung hình cao." },
      {
        h: "Ưu điểm",
        list: ["Chơi chế độ đồ họa đẹp nhưng vẫn mượt hơn hẳn PS5 thường.", "Ổ SSD 2TB rộng rãi.", "Hợp với TV 4K 120Hz."],
      },
      { h: "Nhược điểm", list: ["Giá cao, không kèm ổ đĩa (phải mua thêm nếu muốn chơi đĩa).", "Với TV Full HD, khác biệt không nhiều."] },
      { h: "Kết luận", p: ["Nếu bạn có TV 4K và chơi nhiều game AAA, PS5 Pro rất đáng tiền. Nếu dùng TV Full HD hoặc chủ yếu chơi game nhẹ, PS5 Slim là lựa chọn tiết kiệm hơn."] },
    ],
    products: ["ps5-pro", "ps5-disc-drive", "ps5-slim"],
  },
  {
    slug: "chon-man-hinh-gaming",
    title: "Chọn màn hình gaming: 24 hay 27 inch, 144Hz hay 240Hz?",
    category: "Hướng dẫn",
    date: "2026-11-08",
    cover: "🖥",
    tile: "bg-cyan-700",
    excerpt: "Kích thước, độ phân giải và tần số quét phải đi cùng nhau – và phải hợp với card đồ họa bạn đang có.",
    body: [
      { p: "Màn hình là thứ bạn nhìn mỗi ngày, nhưng chọn sai thông số sẽ lãng phí sức mạnh của PC hoặc ngược lại khiến game bị giật." },
      {
        h: "Công thức dễ nhớ",
        list: [
          "24 inch + Full HD + 144–165Hz: hợp game eSports, card tầm RTX 4060.",
          "27 inch + 2K + 165–180Hz: 'điểm ngọt' cho đa số game thủ, card từ RTX 4060 Ti / 4070.",
          "32 inch + 4K + OLED: cho card cao cấp hoặc chơi console đời mới.",
        ],
      },
      { h: "Tấm nền", p: ["IPS màu đẹp, góc nhìn rộng; VA tương phản cao, hợp phòng tối; OLED đen tuyệt đối, phản hồi gần như tức thì nhưng giá cao."] },
    ],
    products: ["monitor-aoc-24g2", "monitor-lg-27gr75q", "monitor-msi-oled-4k"],
  },
  {
    slug: "switch-2-co-gi-moi",
    title: "Nintendo Switch 2 có gì mới so với Switch đời đầu?",
    category: "Tin tức",
    date: "2026-10-25",
    cover: "🕹️",
    tile: "bg-rose-600",
    excerpt: "Màn hình lớn hơn, Joy-Con gắn nam châm, hiệu năng mạnh hơn nhiều lần – đây là những điểm khác biệt đáng chú ý.",
    body: [
      { p: "Switch 2 giữ nguyên ý tưởng máy chơi game 'lai' vừa cầm tay vừa cắm TV, nhưng nâng cấp gần như mọi mặt." },
      { list: ["Màn hình 7.9 inch Full HD, hỗ trợ 120Hz.", "Joy-Con 2 gắn bằng nam châm, có thể dùng như chuột.", "Xuất hình 4K khi cắm dock.", "Chơi được phần lớn game Switch đời đầu."] },
      { p: "Nếu bạn chưa có Switch, Switch 2 là lựa chọn hiển nhiên. Nếu đang có Switch OLED, hãy cân nhắc theo các game độc quyền bạn muốn chơi." },
    ],
    products: ["switch-2", "switch-2-bundle", "joycon-2"],
  },
  {
    slug: "bao-quan-may-choi-game",
    title: "5 mẹo giữ máy chơi game và PC bền, mát, ít hỏng",
    category: "Mẹo hay",
    date: "2026-10-10",
    cover: "🛠️",
    tile: "bg-slate-800",
    excerpt: "Bụi và nhiệt là kẻ thù số một của đồ điện tử. Vài thói quen nhỏ giúp máy chạy bền hơn nhiều năm.",
    body: [
      {
        list: [
          "Đặt máy nơi thoáng, cách tường ít nhất 10 cm, không để trong tủ kín.",
          "Vệ sinh bụi định kỳ 6–12 tháng, thay keo tản nhiệt cho PC/laptop sau 2 năm.",
          "Dùng ổ cắm có chống sét, tránh rút điện khi máy đang cập nhật.",
          "Tay cầm bị trôi analog: vệ sinh hoặc thay cần sớm, đừng cố dùng.",
          "Không bóc tem bảo hành, giữ hóa đơn để được hỗ trợ khi cần.",
        ],
      },
      { p: "Cửa hàng có dịch vụ vệ sinh, tra keo và kiểm tra miễn phí – xem trang Chính sách bảo hành và sửa chữa để biết chi phí." },
    ],
    products: ["cooler-ak620", "dualsense"],
  },
  {
    slug: "game-ps5-dang-choi-cuoi-nam",
    title: "Top game PS5 đáng chơi nhất dịp cuối năm",
    category: "Review",
    date: "2026-09-28",
    cover: "💿",
    tile: "bg-violet-600",
    excerpt: "Từ hành động nhập vai đến đối kháng, đây là những tựa game PS5 được game thủ yêu thích và đánh giá cao.",
    body: [
      { p: "Danh sách dưới đây phù hợp nhiều gu khác nhau, đều có bản đĩa tại cửa hàng." },
      { list: ["Black Myth: Wukong – hành động nhập vai lấy cảm hứng Tây Du Ký.", "Elden Ring – thế giới mở rộng lớn, độ khó cao.", "God of War Ragnarök – cốt truyện cảm xúc, chiến đấu mãn nhãn.", "Tekken 8 – đối kháng chơi cùng bạn bè cực vui.", "Gran Turismo 7 – mô phỏng đua xe chân thực."] },
    ],
    products: ["game-black-myth-wukong", "game-elden-ring", "game-gow-ragnarok", "game-tekken-8"],
  },
];

export function getPost(slug) {
  return POSTS.find((p) => p.slug === slug) ?? null;
}

export function formatPostDate(iso) {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}
