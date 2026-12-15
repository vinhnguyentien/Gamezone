// Đợt bổ sung 30 sản phẩm: 22 linh kiện (dùng cho trang Build PC), 5 màn hình, 3 hàng đã qua sử dụng.
// Giá chỉ mang tính minh họa.
// part: thông số để Build PC kiểm tra tương thích
//   cpu      { socket, tdp }
//   mainboard{ socket, memory: "DDR4"|"DDR5", form: "ATX"|"mATX"|"ITX" }
//   ram      { memory }
//   vga      { tdp, length (mm) }
//   psu      { watt }
//   case     { forms: [...], gpuMax (mm), coolerMax (mm), radiator (mm, 0 = không lắp được tản nước) }
//   cooler   { sockets: [...], height (mm, tản khí) | radiator (mm, tản nước), tdpMax }
//   ssd      {}

const S = (pairs) => pairs.map(([label, value]) => ({ label, value }));

const parts = [
  // ---------- CPU ----------
  {
    id: "cpu-i5-14400f", name: "CPU Intel Core i5-14400F (10 nhân 16 luồng, up to 4.7GHz)", brand: "Intel",
    price: 4290000, oldPrice: 4690000, stock: 15, featured: false,
    description: "CPU tầm trung hiệu năng/giá tốt nhất cho PC chơi game Full HD – 2K. Không có nhân đồ họa, cần card rời.",
    specs: S([["Socket", "LGA1700"], ["Số nhân/luồng", "10 nhân / 16 luồng"], ["Xung nhịp tối đa", "4.7 GHz"], ["TDP", "65W (tối đa 148W)"], ["Đồ họa tích hợp", "Không"]]),
    part: { type: "cpu", socket: "LGA1700", tdp: 148 },
  },
  {
    id: "cpu-i7-14700k", name: "CPU Intel Core i7-14700K (20 nhân 28 luồng, up to 5.6GHz)", brand: "Intel",
    price: 9490000, oldPrice: 10490000, stock: 8, featured: false,
    description: "Mạnh cho cả chơi game lẫn dựng video, livestream. Mở khóa ép xung, nên đi kèm tản nhiệt nước hoặc tản khí cao cấp.",
    specs: S([["Socket", "LGA1700"], ["Số nhân/luồng", "20 nhân / 28 luồng"], ["Xung nhịp tối đa", "5.6 GHz"], ["TDP", "125W (tối đa 253W)"], ["Đồ họa tích hợp", "Intel UHD 770"]]),
    part: { type: "cpu", socket: "LGA1700", tdp: 253 },
  },
  {
    id: "cpu-ryzen5-7600", name: "CPU AMD Ryzen 5 7600 (6 nhân 12 luồng, up to 5.1GHz)", brand: "AMD",
    price: 4590000, oldPrice: 0, stock: 14, featured: false,
    description: "Nền tảng AM5 đời mới, chỉ dùng RAM DDR5, dễ nâng cấp CPU về sau. Kèm sẵn tản nhiệt Wraith Stealth.",
    specs: S([["Socket", "AM5"], ["Số nhân/luồng", "6 nhân / 12 luồng"], ["Xung nhịp tối đa", "5.1 GHz"], ["TDP", "65W"], ["Đồ họa tích hợp", "Radeon Graphics"]]),
    part: { type: "cpu", socket: "AM5", tdp: 88 },
  },
  {
    id: "cpu-ryzen7-7800x3d", name: "CPU AMD Ryzen 7 7800X3D (8 nhân 16 luồng, 3D V-Cache)", brand: "AMD",
    price: 10990000, oldPrice: 11990000, stock: 5, featured: true,
    description: "CPU chơi game hàng đầu nhờ bộ nhớ đệm 3D V-Cache 96MB, nhiệt độ mát, tiết kiệm điện.",
    specs: S([["Socket", "AM5"], ["Số nhân/luồng", "8 nhân / 16 luồng"], ["Xung nhịp tối đa", "5.0 GHz"], ["TDP", "120W"], ["Bộ nhớ đệm", "96MB L3 (3D V-Cache)"]]),
    part: { type: "cpu", socket: "AM5", tdp: 120 },
  },

  // ---------- Mainboard ----------
  {
    id: "main-b760m-ddr4", name: "Mainboard MSI PRO B760M-A DDR4 WIFI (LGA1700, mATX)", brand: "MSI",
    price: 3190000, oldPrice: 3490000, stock: 12, featured: false,
    description: "Bo mạch chủ mATX cho Intel thế hệ 12–14, dùng RAM DDR4 giá rẻ, có sẵn WiFi 6E và Bluetooth.",
    specs: S([["Socket", "LGA1700"], ["Chipset", "Intel B760"], ["Kích thước", "Micro-ATX"], ["Loại RAM", "DDR4 (4 khe, tối đa 128GB)"], ["Kết nối", "WiFi 6E, Bluetooth 5.3, 2 khe M.2"]]),
    part: { type: "mainboard", socket: "LGA1700", memory: "DDR4", form: "mATX" },
  },
  {
    id: "main-z790-ddr5", name: "Mainboard ASUS ROG STRIX Z790-F GAMING WIFI II (LGA1700, ATX)", brand: "ASUS",
    price: 9890000, oldPrice: 10490000, stock: 4, featured: false,
    description: "Bo mạch cao cấp cho CPU Intel dòng K, hỗ trợ ép xung, RAM DDR5 tốc độ cao, 5 khe M.2.",
    specs: S([["Socket", "LGA1700"], ["Chipset", "Intel Z790"], ["Kích thước", "ATX"], ["Loại RAM", "DDR5 (4 khe, tối đa 192GB)"], ["Kết nối", "WiFi 7, 2.5G LAN, 5 khe M.2"]]),
    part: { type: "mainboard", socket: "LGA1700", memory: "DDR5", form: "ATX" },
  },
  {
    id: "main-b650m-ddr5", name: "Mainboard Gigabyte B650M AORUS ELITE AX (AM5, mATX)", brand: "Gigabyte",
    price: 4690000, oldPrice: 0, stock: 10, featured: false,
    description: "Bo mạch AM5 mATX đầy đủ tính năng cho Ryzen 7000/9000, RAM DDR5, WiFi 6E.",
    specs: S([["Socket", "AM5"], ["Chipset", "AMD B650"], ["Kích thước", "Micro-ATX"], ["Loại RAM", "DDR5 (4 khe, tối đa 192GB)"], ["Kết nối", "WiFi 6E, 2.5G LAN, 2 khe M.2"]]),
    part: { type: "mainboard", socket: "AM5", memory: "DDR5", form: "mATX" },
  },
  {
    id: "main-b650-itx", name: "Mainboard ASUS ROG STRIX B650E-I GAMING WIFI (AM5, Mini-ITX)", brand: "ASUS",
    price: 7490000, oldPrice: 7990000, stock: 3, featured: false,
    description: "Bo mạch Mini-ITX nhỏ gọn cho dàn PC tí hon nhưng vẫn mạnh mẽ, hỗ trợ PCIe 5.0.",
    specs: S([["Socket", "AM5"], ["Chipset", "AMD B650E"], ["Kích thước", "Mini-ITX"], ["Loại RAM", "DDR5 (2 khe, tối đa 96GB)"], ["Kết nối", "WiFi 6E, 2.5G LAN, 2 khe M.2"]]),
    part: { type: "mainboard", socket: "AM5", memory: "DDR5", form: "ITX" },
  },

  // ---------- RAM ----------
  {
    id: "ram-ddr4-16gb", name: "RAM Kingston FURY Beast 16GB (2x8GB) DDR4 3200MHz", brand: "Kingston",
    price: 990000, oldPrice: 1190000, stock: 30, featured: false,
    description: "Kit RAM DDR4 kênh đôi phổ thông, tản nhiệt nhôm, tương thích mainboard DDR4.",
    specs: S([["Loại RAM", "DDR4"], ["Dung lượng", "16GB (2 x 8GB)"], ["Bus", "3200MHz"], ["Độ trễ", "CL16"]]),
    part: { type: "ram", memory: "DDR4" },
  },
  {
    id: "ram-ddr5-32gb", name: "RAM G.SKILL Trident Z5 RGB 32GB (2x16GB) DDR5 6000MHz", brand: "G.SKILL",
    price: 2890000, oldPrice: 3190000, stock: 20, featured: true,
    description: "Kit RAM DDR5 tốc độ cao có LED RGB, lựa chọn chuẩn cho PC gaming đời mới.",
    specs: S([["Loại RAM", "DDR5"], ["Dung lượng", "32GB (2 x 16GB)"], ["Bus", "6000MHz"], ["Độ trễ", "CL30"]]),
    part: { type: "ram", memory: "DDR5" },
  },
  {
    id: "ram-ddr5-64gb", name: "RAM Corsair Vengeance 64GB (2x32GB) DDR5 6400MHz", brand: "Corsair",
    price: 5490000, oldPrice: 0, stock: 6, featured: false,
    description: "Dung lượng lớn cho dựng phim, chạy máy ảo, làm AI và đa nhiệm nặng.",
    specs: S([["Loại RAM", "DDR5"], ["Dung lượng", "64GB (2 x 32GB)"], ["Bus", "6400MHz"], ["Độ trễ", "CL32"]]),
    part: { type: "ram", memory: "DDR5" },
  },

  // ---------- VGA ----------
  {
    id: "vga-rtx4060", name: "VGA GIGABYTE GeForce RTX 4060 WINDFORCE OC 8GB", brand: "Gigabyte",
    price: 7990000, oldPrice: 8490000, stock: 14, featured: false,
    description: "Card đồ họa Full HD tiết kiệm điện, hỗ trợ DLSS 3 và Ray Tracing, card ngắn lắp vừa mọi vỏ case.",
    specs: S([["GPU", "NVIDIA GeForce RTX 4060"], ["Bộ nhớ", "8GB GDDR6"], ["Công suất", "115W"], ["Chiều dài", "192 mm"], ["Nguồn đề nghị", "450W"]]),
    part: { type: "vga", tdp: 115, length: 192 },
  },
  {
    id: "vga-rtx4070s", name: "VGA ASUS Dual GeForce RTX 4070 SUPER OC 12GB", brand: "ASUS",
    price: 16990000, oldPrice: 17990000, stock: 7, featured: true,
    description: "Chiến 2K max setting mượt mà, DLSS 3.5, tản nhiệt 2 quạt êm ái.",
    specs: S([["GPU", "NVIDIA GeForce RTX 4070 SUPER"], ["Bộ nhớ", "12GB GDDR6X"], ["Công suất", "220W"], ["Chiều dài", "267 mm"], ["Nguồn đề nghị", "650W"]]),
    part: { type: "vga", tdp: 220, length: 267 },
  },
  {
    id: "vga-rx7800xt", name: "VGA Sapphire PULSE Radeon RX 7800 XT 16GB", brand: "AMD",
    price: 13490000, oldPrice: 0, stock: 6, featured: false,
    description: "16GB VRAM dư dả cho game 2K và texture nặng, hiệu năng/giá rất tốt.",
    specs: S([["GPU", "AMD Radeon RX 7800 XT"], ["Bộ nhớ", "16GB GDDR6"], ["Công suất", "263W"], ["Chiều dài", "280 mm"], ["Nguồn đề nghị", "700W"]]),
    part: { type: "vga", tdp: 263, length: 280 },
  },
  {
    id: "vga-rtx4080s", name: "VGA MSI GeForce RTX 4080 SUPER 16G GAMING X SLIM", brand: "MSI",
    price: 31990000, oldPrice: 33990000, stock: 3, featured: false,
    description: "Card cao cấp cho game 4K, render 3D và AI. Thiết kế slim 3 quạt.",
    specs: S([["GPU", "NVIDIA GeForce RTX 4080 SUPER"], ["Bộ nhớ", "16GB GDDR6X"], ["Công suất", "320W"], ["Chiều dài", "322 mm"], ["Nguồn đề nghị", "850W"]]),
    part: { type: "vga", tdp: 320, length: 322 },
  },

  // ---------- Nguồn ----------
  {
    id: "psu-650w-bronze", name: "Nguồn Cooler Master MWE 650W Bronze V2", brand: "Cooler Master",
    price: 1390000, oldPrice: 1590000, stock: 18, featured: false,
    description: "Nguồn 650W chuẩn 80 Plus Bronze, đủ cho cấu hình RTX 4060 / RX 7600.",
    specs: S([["Công suất", "650W"], ["Chuẩn hiệu suất", "80 Plus Bronze"], ["Dây cáp", "Liền dây"], ["Bảo hành", "36 tháng"]]),
    part: { type: "psu", watt: 650 },
  },
  {
    id: "psu-850w-gold", name: "Nguồn Corsair RM850e 850W Gold ATX 3.0", brand: "Corsair",
    price: 3090000, oldPrice: 0, stock: 10, featured: false,
    description: "Nguồn 850W Gold, dây rời, có sẵn cáp 12VHPWR cho card RTX 40 series.",
    specs: S([["Công suất", "850W"], ["Chuẩn hiệu suất", "80 Plus Gold"], ["Dây cáp", "Dây rời (full modular)"], ["Chuẩn", "ATX 3.0, PCIe 5.0"]]),
    part: { type: "psu", watt: 850 },
  },

  // ---------- Vỏ case ----------
  {
    id: "case-matx-mesh", name: "Vỏ case Xigmatek Gaming G Pro (mATX, mặt lưới, 4 quạt)", brand: "Xigmatek",
    price: 890000, oldPrice: 990000, stock: 16, featured: false,
    description: "Case mATX mặt lưới thoáng khí, tặng sẵn 4 quạt LED. Lắp tốt card dài tới 300 mm.",
    specs: S([["Hỗ trợ mainboard", "Micro-ATX, Mini-ITX"], ["Card đồ họa tối đa", "300 mm"], ["Tản khí tối đa", "160 mm"], ["Tản nước", "Tối đa 240 mm"]]),
    part: { type: "case", forms: ["mATX", "ITX"], gpuMax: 300, coolerMax: 160, radiator: 240 },
  },
  {
    id: "case-atx-o11", name: "Vỏ case Lian Li O11 Dynamic EVO (ATX, kính cường lực)", brand: "Lian Li",
    price: 3690000, oldPrice: 3990000, stock: 6, featured: true,
    description: "Case bể cá kính 2 mặt nổi tiếng, lắp được tản nước 360 mm và card đồ họa dài.",
    specs: S([["Hỗ trợ mainboard", "E-ATX, ATX, Micro-ATX, Mini-ITX"], ["Card đồ họa tối đa", "426 mm"], ["Tản khí tối đa", "167 mm"], ["Tản nước", "Tối đa 360 mm"]]),
    part: { type: "case", forms: ["ATX", "mATX", "ITX"], gpuMax: 426, coolerMax: 167, radiator: 360 },
  },

  // ---------- Tản nhiệt ----------
  {
    id: "cooler-ak620", name: "Tản nhiệt khí DeepCool AK620 (2 tháp, 2 quạt)", brand: "DeepCool",
    price: 1490000, oldPrice: 0, stock: 12, featured: false,
    description: "Tản khí 2 tháp mạnh mẽ, giải nhiệt tốt cho CPU tới 260W, chạy êm.",
    specs: S([["Loại", "Tản khí"], ["Socket hỗ trợ", "LGA1700, AM5, AM4"], ["Chiều cao", "160 mm"], ["Giải nhiệt", "Tối đa 260W"]]),
    part: { type: "cooler", sockets: ["LGA1700", "AM5", "AM4"], height: 160, tdpMax: 260 },
  },
  {
    id: "cooler-aio-360", name: "Tản nhiệt nước AIO NZXT Kraken 360 RGB", brand: "NZXT",
    price: 4290000, oldPrice: 4690000, stock: 5, featured: false,
    description: "Tản nước AIO 360 mm, màn hình LCD trên block bơm, giải nhiệt cho CPU cao cấp.",
    specs: S([["Loại", "Tản nước AIO"], ["Socket hỗ trợ", "LGA1700, AM5, AM4"], ["Kích thước két", "360 mm"], ["Giải nhiệt", "Tối đa 300W"]]),
    part: { type: "cooler", sockets: ["LGA1700", "AM5", "AM4"], radiator: 360, tdpMax: 300 },
  },

  // ---------- Ổ cứng ----------
  {
    id: "ssd-990-1tb", name: "SSD Samsung 990 EVO Plus 1TB NVMe PCIe 4.0", brand: "Samsung",
    price: 2190000, oldPrice: 2490000, stock: 22, featured: false,
    description: "SSD NVMe tốc độ đọc 7.150MB/s, khởi động Windows và load game cực nhanh.",
    specs: S([["Dung lượng", "1TB"], ["Chuẩn", "M.2 2280 NVMe PCIe 4.0"], ["Tốc độ đọc", "7.150 MB/s"], ["Tốc độ ghi", "6.300 MB/s"]]),
    part: { type: "ssd" },
  },
].map((p) => ({ ...p, category: "linh-kien", image: "" }));

const monitors = [
  {
    id: "monitor-aoc-24g2", name: "Màn hình AOC 24G2SP 24 inch IPS 165Hz", brand: "AOC",
    price: 3290000, oldPrice: 3690000, stock: 15,
    description: "Màn hình gaming phổ thông, tấm nền IPS màu đẹp, 165Hz mượt mà cho game eSports.",
    specs: S([["Kích thước", "24 inch"], ["Độ phân giải", "Full HD (1920 x 1080)"], ["Tần số quét", "165Hz"], ["Tấm nền", "IPS"], ["Thời gian phản hồi", "1ms"]]),
  },
  {
    id: "monitor-lg-27gr75q", name: "Màn hình LG UltraGear 27GR75Q 27 inch 2K 165Hz", brand: "LG",
    price: 5990000, oldPrice: 6490000, stock: 10, featured: true,
    description: "27 inch 2K sắc nét, IPS 165Hz, hỗ trợ G-Sync Compatible – kích thước vàng cho game thủ.",
    specs: S([["Kích thước", "27 inch"], ["Độ phân giải", "2K (2560 x 1440)"], ["Tần số quét", "165Hz"], ["Tấm nền", "IPS"], ["Thời gian phản hồi", "1ms"]]),
  },
  {
    id: "monitor-samsung-g5-32", name: "Màn hình cong Samsung Odyssey G5 32 inch 2K 165Hz", brand: "Samsung",
    price: 6790000, oldPrice: 0, stock: 7,
    description: "Màn cong 1000R ôm trọn tầm nhìn, VA tương phản cao, hợp game nhập vai và đua xe.",
    specs: S([["Kích thước", "32 inch (cong 1000R)"], ["Độ phân giải", "2K (2560 x 1440)"], ["Tần số quét", "165Hz"], ["Tấm nền", "VA"], ["Thời gian phản hồi", "1ms"]]),
  },
  {
    id: "monitor-asus-xg27acs", name: "Màn hình ASUS ROG Strix XG27ACS 27 inch 2K 180Hz", brand: "ASUS",
    price: 7490000, oldPrice: 7990000, stock: 6,
    description: "Fast IPS 180Hz phản hồi 1ms, chân đế công thái học, hợp cả chơi game lẫn làm đồ họa.",
    specs: S([["Kích thước", "27 inch"], ["Độ phân giải", "2K (2560 x 1440)"], ["Tần số quét", "180Hz"], ["Tấm nền", "Fast IPS"], ["Thời gian phản hồi", "1ms"]]),
  },
  {
    id: "monitor-msi-oled-4k", name: "Màn hình MSI MPG 321URX QD-OLED 32 inch 4K 240Hz", brand: "MSI",
    price: 27990000, oldPrice: 29990000, stock: 2,
    description: "QD-OLED 4K 240Hz màu đen tuyệt đối, HDR True Black 400 – đỉnh cao cho PC và PS5 Pro.",
    specs: S([["Kích thước", "32 inch"], ["Độ phân giải", "4K (3840 x 2160)"], ["Tần số quét", "240Hz"], ["Tấm nền", "QD-OLED"], ["Thời gian phản hồi", "0.03ms"]]),
  },
].map((p) => ({ featured: false, ...p, category: "man-hinh", image: "" }));

const used = [
  {
    id: "ps5-slim-used", name: "PS5 Slim bản ổ đĩa (đã qua sử dụng, 98%)", category: "playstation", brand: "Sony",
    price: 9490000, oldPrice: 13490000, stock: 3, featured: false,
    description: "Máy đã qua sử dụng, ngoại hình 98%, đã vệ sinh và kiểm tra kỹ. Đủ hộp, tay cầm DualSense và dây cáp.",
    specs: S([["Tình trạng", "Đã qua sử dụng, 98%"], ["Phụ kiện", "Hộp, tay cầm, dây nguồn, HDMI"], ["Bảo hành", "3 tháng tại cửa hàng"]]),
  },
  {
    id: "laptop-tuf-f15-used", name: "Laptop ASUS TUF F15 i5-11400H / RTX 3050 (đã qua sử dụng)", category: "laptop-gaming", brand: "ASUS",
    price: 10990000, oldPrice: 0, stock: 2, featured: false,
    description: "Laptop gaming cũ giá tốt cho sinh viên, pin còn 85%, bàn phím và màn hình đẹp, đã cài sẵn Windows.",
    specs: S([["CPU", "Intel Core i5-11400H"], ["VGA", "NVIDIA RTX 3050 4GB"], ["RAM", "16GB DDR4"], ["Ổ cứng", "SSD 512GB"], ["Tình trạng", "Đã qua sử dụng, pin 85%"]]),
  },
  {
    id: "vga-rtx3060-used", name: "VGA MSI RTX 3060 VENTUS 2X 12GB (đã qua sử dụng)", category: "linh-kien", brand: "MSI",
    price: 4990000, oldPrice: 0, stock: 4, featured: false,
    description: "Card cũ không qua đào coin, đã vệ sinh và thay keo tản nhiệt, test game 24 giờ ổn định.",
    specs: S([["GPU", "NVIDIA GeForce RTX 3060"], ["Bộ nhớ", "12GB GDDR6"], ["Công suất", "170W"], ["Chiều dài", "235 mm"], ["Tình trạng", "Đã qua sử dụng"]]),
    part: { type: "vga", tdp: 170, length: 235 },
  },
].map((p) => ({ ...p, image: "" }));

export const partsProducts = [...parts, ...monitors, ...used];
