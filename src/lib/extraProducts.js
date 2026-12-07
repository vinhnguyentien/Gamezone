// Đợt bổ sung 14 sản phẩm: đủ 10 PC, 10 laptop, 8 đĩa game, 8 phụ kiện. Giá chỉ mang tính minh họa.
const PS5_GAME = (genre, lang = "Tiếng Anh (phụ đề)") => [
  { label: "Hệ máy", value: "PlayStation 5" },
  { label: "Thể loại", value: genre },
  { label: "Ngôn ngữ", value: lang },
];

export const extraProducts = [
  // ---------- PC Gaming (+4) ----------
  {
    id: "pc-gz-titan", name: "PC Gaming GZ Titan (i9-14900K / RTX 4090)", category: "pc-gaming", brand: "GameZone",
    price: 99990000, oldPrice: 104990000, stock: 2, featured: false, image: "",
    description: "Cấu hình đầu bảng cho game 4K max setting, dựng phim 8K và chạy mô hình AI. Tản nhiệt nước tùy biến, vỏ case lớn nhiều quạt, nguồn 1200W đạt chuẩn Platinum.",
    specs: [
      { label: "CPU", value: "Intel Core i9-14900K" }, { label: "VGA", value: "NVIDIA GeForce RTX 4090 24GB" },
      { label: "RAM", value: "64GB DDR5 6400MHz" }, { label: "Ổ cứng", value: "SSD NVMe Gen4 4TB" }, { label: "Nguồn", value: "1200W 80 Plus Platinum" },
    ],
  },
  {
    id: "pc-gz-setup", name: "Combo Góc Gaming GZ Setup (PC + 2 màn hình + phím chuột)", category: "pc-gaming", brand: "GameZone",
    price: 45990000, oldPrice: 49990000, stock: 3, featured: true, image: "",
    description: "Trọn bộ góc gaming: PC Ryzen 7 / RTX 4070, hai màn hình 27 inch 165Hz, bàn phím cơ, chuột, tai nghe và lắp đặt tận nơi. Chỉ việc cắm điện là chơi.",
    specs: [
      { label: "CPU", value: "AMD Ryzen 7 7700" }, { label: "VGA", value: "NVIDIA GeForce RTX 4070 12GB" },
      { label: "RAM", value: "32GB DDR5" }, { label: "Màn hình", value: "2 × 27 inch 2K 165Hz" }, { label: "Kèm theo", value: "Phím cơ, chuột, tai nghe" },
    ],
  },
  {
    id: "pc-gz-phantom", name: "PC Gaming GZ Phantom (Ryzen 5 7600 / RTX 4060 Ti)", category: "pc-gaming", brand: "GameZone",
    price: 23490000, oldPrice: 0, stock: 9, featured: false, image: "",
    description: "Vỏ case kính cường lực dạng tháp cao, nhiều quạt hút gió phía trước, nền tảng AM5 dễ nâng cấp CPU đời mới. Chiến tốt game eSports và AAA ở 2K.",
    specs: [
      { label: "CPU", value: "AMD Ryzen 5 7600" }, { label: "VGA", value: "NVIDIA GeForce RTX 4060 Ti 8GB" },
      { label: "RAM", value: "16GB DDR5 6000MHz" }, { label: "Ổ cứng", value: "SSD NVMe 1TB" }, { label: "Nguồn", value: "650W 80 Plus Gold" },
    ],
  },
  {
    id: "pc-gz-classic", name: "PC GZ Retro – vỏ gỗ Art Deco (i5-12400F / GTX 1660 Super)", category: "pc-gaming", brand: "GameZone",
    price: 15990000, oldPrice: 16990000, stock: 4, featured: false, image: "",
    description: "Bản độ case độc đáo với vỏ gỗ phong cách Art Deco, hợp đặt ở phòng khách hay bàn làm việc. Chơi mượt LMHT, Valorant, CS2, FC Online; đủ sức học đồ họa cơ bản.",
    specs: [
      { label: "CPU", value: "Intel Core i5-12400F" }, { label: "VGA", value: "NVIDIA GeForce GTX 1660 Super 6GB" },
      { label: "RAM", value: "16GB DDR4 3200MHz" }, { label: "Ổ cứng", value: "SSD NVMe 500GB" }, { label: "Nguồn", value: "550W 80 Plus Bronze" },
    ],
  },

  // ---------- Laptop Gaming (+4) ----------
  {
    id: "laptop-acer-nitro-5", name: "Acer Nitro 5 AN515 (i5 / RTX 3050)", category: "laptop-gaming", brand: "Acer",
    price: 17990000, oldPrice: 19990000, stock: 11, featured: false, image: "",
    description: "Laptop gaming quốc dân với bàn phím LED đỏ, hai quạt tản nhiệt và màn 144Hz. Lựa chọn tiết kiệm cho game eSports và học tập.",
    specs: [
      { label: "CPU", value: "Intel Core i5-12500H" }, { label: "VGA", value: "RTX 3050 4GB" },
      { label: "RAM", value: "8GB DDR4 (nâng được 32GB)" }, { label: "Màn hình", value: "15.6 inch FHD 144Hz" },
    ],
  },
  {
    id: "laptop-legion-y7000p", name: "Lenovo Legion Y7000P (i7 / RTX 4060)", category: "laptop-gaming", brand: "Lenovo",
    price: 31990000, oldPrice: 0, stock: 5, featured: false, image: "",
    description: "Thiết kế xám nhôm thanh lịch, màn hình 2.5K 165Hz sắc nét, tản nhiệt Legion Coldfront giữ máy mát và êm khi chơi game nặng.",
    specs: [
      { label: "CPU", value: "Intel Core i7-13650HX" }, { label: "VGA", value: "RTX 4060 8GB" },
      { label: "RAM", value: "16GB DDR5" }, { label: "Màn hình", value: "16 inch 2.5K 165Hz" },
    ],
  },
  {
    id: "laptop-msi-gf63", name: "MSI Thin GF63 (i5 / RTX 2050)", category: "laptop-gaming", brand: "MSI",
    price: 14990000, oldPrice: 16490000, stock: 13, featured: false, image: "",
    description: "Laptop gaming mỏng nhẹ khoảng 1,86 kg, dễ mang đi học. Đủ chơi các game phổ biến ở mức cài đặt trung bình, pin dùng văn phòng cả buổi.",
    specs: [
      { label: "CPU", value: "Intel Core i5-12450H" }, { label: "VGA", value: "RTX 2050 4GB" },
      { label: "RAM", value: "8GB DDR4" }, { label: "Màn hình", value: "15.6 inch FHD 144Hz" },
    ],
  },
  {
    id: "laptop-dell-7559-used", name: "Dell Inspiron 15 7000 Gaming (đã qua sử dụng)", category: "laptop-gaming", brand: "Dell",
    price: 6490000, oldPrice: 0, stock: 3, featured: false, image: "",
    description: "Máy cũ ngoại hình đẹp, đã kiểm tra và vệ sinh, thay keo tản nhiệt. Phù hợp học tập, lập trình và chơi game nhẹ. Bảo hành 3 tháng tại cửa hàng.",
    specs: [
      { label: "CPU", value: "Intel Core i7-6700HQ" }, { label: "VGA", value: "GTX 960M 4GB" },
      { label: "RAM", value: "16GB DDR3L" }, { label: "Tình trạng", value: "Đã qua sử dụng, bảo hành 3 tháng" },
    ],
  },

  // ---------- Đĩa game (+4) ----------
  {
    id: "game-spiderman-2", name: "Đĩa game Marvel's Spider-Man 2 (PS5)", category: "dia-game", brand: "Sony",
    price: 1190000, oldPrice: 1390000, stock: 12, featured: false, image: "",
    description: "Điều khiển cả Peter Parker và Miles Morales đu dây khắp New York, đối đầu Venom và Kraven. Chỉ có trên PlayStation 5, tải cảnh gần như tức thì.",
    specs: PS5_GAME("Hành động phiêu lưu, thế giới mở", "Có phụ đề tiếng Việt"),
  },
  {
    id: "game-ff7-rebirth", name: "Đĩa game Final Fantasy VII Rebirth (PS5)", category: "dia-game", brand: "Square Enix",
    price: 1290000, oldPrice: 0, stock: 7, featured: false, image: "",
    description: "Phần hai của bộ ba làm lại huyền thoại Final Fantasy VII: Cloud và đồng đội rời Midgar, khám phá thế giới rộng lớn với hệ thống chiến đấu kết hợp hành động và chiến thuật.",
    specs: PS5_GAME("Nhập vai (JRPG)"),
  },
  {
    id: "game-tekken-8", name: "Đĩa game Tekken 8 (PS5)", category: "dia-game", brand: "Bandai Namco",
    price: 990000, oldPrice: 1190000, stock: 10, featured: false, image: "",
    description: "Dòng game đối kháng 3D nổi tiếng trở lại với đồ họa Unreal Engine 5, hệ thống Heat mới khuyến khích tấn công dồn dập. Chơi cùng bạn bè trên một máy hoặc đấu online.",
    specs: PS5_GAME("Đối kháng"),
  },
  {
    id: "game-gran-turismo-7", name: "Đĩa game Gran Turismo 7 (PS5)", category: "dia-game", brand: "Sony",
    price: 890000, oldPrice: 1090000, stock: 9, featured: false, image: "",
    description: "Mô phỏng đua xe chân thực với hơn 400 mẫu xe và hàng chục đường đua nổi tiếng. Rung phản hồi DualSense giúp cảm nhận rõ mặt đường và lực phanh.",
    specs: PS5_GAME("Đua xe mô phỏng", "Có phụ đề tiếng Việt"),
  },

  // ---------- Phụ kiện (+2) ----------
  {
    id: "mouse-g502-hero", name: "Chuột gaming Logitech G502 Hero", category: "phu-kien", brand: "Logitech",
    price: 1090000, oldPrice: 1290000, stock: 25, featured: false, image: "",
    description: "Chuột gaming bán chạy nhất của Logitech: cảm biến HERO 25K, 11 nút lập trình, con lăn siêu tốc và bộ quả nặng để chỉnh trọng lượng theo ý thích.",
    specs: [{ label: "Cảm biến", value: "HERO 25K, 25.600 DPI" }, { label: "Số nút", value: "11 nút lập trình được" }],
  },
  {
    id: "joycon-2", name: "Cặp tay cầm Joy-Con 2 (Xanh dương / Cam)", category: "phu-kien", brand: "Nintendo",
    price: 2190000, oldPrice: 0, stock: 14, featured: false, image: "",
    description: "Cặp Joy-Con 2 dành cho Nintendo Switch 2, gắn bằng nam châm, có thể dùng như chuột máy tính trong các game hỗ trợ. Thêm một bộ để chơi cùng bạn bè.",
    specs: [{ label: "Tương thích", value: "Nintendo Switch 2" }, { label: "Kết nối", value: "Bluetooth / gắn nam châm" }],
  },
];
