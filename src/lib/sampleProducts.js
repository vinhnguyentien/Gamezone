// Dữ liệu mẫu. Giá chỉ mang tính minh họa.
// Ảnh: ảnh chụp từ Wikimedia Commons (xem imageCredits.js) hoặc ảnh minh họa tự vẽ
// ở public/products/<id>.svg (tạo bằng scripts/generate-product-images.mjs).
import { moreProducts } from "./moreProducts";
import { extraProducts } from "./extraProducts";
import { imageCredits } from "./imageCredits";
import { partsProducts } from "./partsProducts";
import { withExtras } from "./productExtras";

const baseProducts = [
  // ---------- PC Gaming ----------
  {
    id: "pc-gz-starter",
    name: "PC Gaming GZ Starter (i5-12400F / RTX 4060)",
    category: "pc-gaming",
    brand: "GameZone",
    price: 18990000,
    oldPrice: 20990000,
    stock: 12,
    featured: true,
    image: "",
    description:
      "Cấu hình chơi mượt các game eSports và AAA ở Full HD. Lắp ráp sẵn, bảo hành 36 tháng.",
    specs: [
      { label: "CPU", value: "Intel Core i5-12400F" },
      { label: "VGA", value: "NVIDIA GeForce RTX 4060 8GB" },
      { label: "RAM", value: "16GB DDR4 3200MHz" },
      { label: "Ổ cứng", value: "SSD NVMe 512GB" },
      { label: "Nguồn", value: "650W 80 Plus Bronze" },
    ],
  },
  {
    id: "pc-gz-pro",
    name: "PC Gaming GZ Pro (i7-14700F / RTX 4070 Super)",
    category: "pc-gaming",
    brand: "GameZone",
    price: 38990000,
    oldPrice: 41990000,
    stock: 6,
    featured: true,
    image: "",
    description:
      "Chiến game 2K max setting, livestream và làm đồ họa cùng lúc.",
    specs: [
      { label: "CPU", value: "Intel Core i7-14700F" },
      { label: "VGA", value: "NVIDIA GeForce RTX 4070 Super 12GB" },
      { label: "RAM", value: "32GB DDR5 5600MHz" },
      { label: "Ổ cứng", value: "SSD NVMe 1TB" },
      { label: "Nguồn", value: "750W 80 Plus Gold" },
    ],
  },
  {
    id: "pc-gz-ultra",
    name: "PC Gaming GZ Ultra (Ryzen 7 9800X3D / RTX 5080)",
    category: "pc-gaming",
    brand: "GameZone",
    price: 69990000,
    oldPrice: 0,
    stock: 3,
    featured: false,
    image: "",
    description: "Cỗ máy 4K đỉnh cao cho game thủ không thỏa hiệp.",
    specs: [
      { label: "CPU", value: "AMD Ryzen 7 9800X3D" },
      { label: "VGA", value: "NVIDIA GeForce RTX 5080 16GB" },
      { label: "RAM", value: "32GB DDR5 6000MHz" },
      { label: "Ổ cứng", value: "SSD NVMe Gen4 2TB" },
      { label: "Nguồn", value: "1000W 80 Plus Gold" },
    ],
  },
  // ---------- Laptop Gaming ----------
  {
    id: "laptop-rog-strix-g16",
    name: "ASUS ROG Strix G16 (i7 / RTX 4060)",
    category: "laptop-gaming",
    brand: "ASUS",
    price: 36990000,
    oldPrice: 39990000,
    stock: 8,
    featured: true,
    image: "",
    description: "Laptop gaming 16 inch màn 165Hz, tản nhiệt mạnh.",
    specs: [
      { label: "CPU", value: "Intel Core i7-13650HX" },
      { label: "VGA", value: "RTX 4060 8GB" },
      { label: "RAM", value: "16GB DDR5" },
      { label: "Màn hình", value: "16 inch FHD+ 165Hz" },
    ],
  },
  {
    id: "laptop-legion-5",
    name: "Lenovo Legion 5 (Ryzen 7 / RTX 4060)",
    category: "laptop-gaming",
    brand: "Lenovo",
    price: 33990000,
    oldPrice: 0,
    stock: 5,
    featured: false,
    image: "",
    description: "Thiết kế gọn, bàn phím tốt, màn 2.5K sắc nét.",
    specs: [
      { label: "CPU", value: "AMD Ryzen 7 7840HS" },
      { label: "VGA", value: "RTX 4060 8GB" },
      { label: "RAM", value: "16GB DDR5" },
      { label: "Màn hình", value: "16 inch 2.5K 165Hz" },
    ],
  },
  {
    id: "laptop-nitro-v15",
    name: "Acer Nitro V 15 (i5 / RTX 4050)",
    category: "laptop-gaming",
    brand: "Acer",
    price: 21990000,
    oldPrice: 23490000,
    stock: 15,
    featured: false,
    image: "",
    description: "Laptop gaming giá tốt cho học sinh, sinh viên.",
    specs: [
      { label: "CPU", value: "Intel Core i5-13420H" },
      { label: "VGA", value: "RTX 4050 6GB" },
      { label: "RAM", value: "16GB DDR5" },
      { label: "Màn hình", value: "15.6 inch FHD 144Hz" },
    ],
  },
  // ---------- PlayStation ----------
  {
    id: "ps5-slim",
    name: "Sony PlayStation 5 Slim (bản có ổ đĩa)",
    category: "playstation",
    brand: "Sony",
    price: 13490000,
    oldPrice: 14490000,
    stock: 20,
    featured: true,
    image: "",
    description:
      "PS5 phiên bản Slim nhỏ gọn hơn, SSD 1TB, kèm tay cầm DualSense.",
    specs: [
      { label: "Bộ nhớ", value: "SSD 1TB" },
      { label: "Độ phân giải", value: "Tối đa 4K 120Hz" },
      { label: "Ổ đĩa", value: "Ultra HD Blu-ray" },
      { label: "Bảo hành", value: "12 tháng" },
    ],
  },
  {
    id: "ps5-pro",
    name: "Sony PlayStation 5 Pro",
    category: "playstation",
    brand: "Sony",
    price: 19990000,
    oldPrice: 0,
    stock: 7,
    featured: true,
    image: "",
    description: "Hiệu năng đồ họa cao nhất của dòng PS5, SSD 2TB.",
    specs: [
      { label: "Bộ nhớ", value: "SSD 2TB" },
      { label: "Độ phân giải", value: "Tối đa 4K 120Hz / 8K" },
      { label: "Ổ đĩa", value: "Không (mua rời)" },
      { label: "Bảo hành", value: "12 tháng" },
    ],
  },
  {
    id: "ps-portal",
    name: "PlayStation Portal",
    category: "playstation",
    brand: "Sony",
    price: 5490000,
    oldPrice: 5990000,
    stock: 10,
    featured: false,
    image: "",
    description: "Máy chơi từ xa game PS5 qua Wi-Fi, màn hình 8 inch.",
    specs: [
      { label: "Màn hình", value: "8 inch LCD 1080p 60Hz" },
      { label: "Kết nối", value: "Wi-Fi (Remote Play)" },
    ],
  },
  // ---------- Xbox ----------
  {
    id: "xbox-series-x",
    name: "Xbox Series X 1TB",
    category: "xbox",
    brand: "Microsoft",
    price: 13990000,
    oldPrice: 0,
    stock: 9,
    featured: true,
    image: "",
    description: "Máy Xbox mạnh nhất, chơi game 4K 120fps, hỗ trợ Game Pass.",
    specs: [
      { label: "Bộ nhớ", value: "SSD 1TB" },
      { label: "Độ phân giải", value: "4K 120fps" },
      { label: "Ổ đĩa", value: "4K UHD Blu-ray" },
    ],
  },
  {
    id: "xbox-series-s",
    name: "Xbox Series S 512GB",
    category: "xbox",
    brand: "Microsoft",
    price: 8490000,
    oldPrice: 8990000,
    stock: 14,
    featured: false,
    image: "",
    description: "Nhỏ gọn, giá dễ chịu, chơi game số qua Game Pass.",
    specs: [
      { label: "Bộ nhớ", value: "SSD 512GB" },
      { label: "Độ phân giải", value: "1440p 120fps" },
      { label: "Ổ đĩa", value: "Không" },
    ],
  },
  {
    id: "xbox-360-slim",
    name: "Xbox 360 Slim 250GB (đã qua sử dụng)",
    category: "xbox",
    brand: "Microsoft",
    price: 2490000,
    oldPrice: 0,
    stock: 4,
    featured: false,
    image: "",
    description:
      "Máy cũ đẹp 95%, đã vệ sinh, kèm 1 tay cầm. Phù hợp chơi game hoài niệm.",
    specs: [
      { label: "Bộ nhớ", value: "HDD 250GB" },
      { label: "Tình trạng", value: "Đã qua sử dụng" },
      { label: "Bảo hành", value: "3 tháng" },
    ],
  },
  // ---------- Nintendo ----------
  {
    id: "switch-2",
    name: "Nintendo Switch 2",
    category: "nintendo",
    brand: "Nintendo",
    price: 12990000,
    oldPrice: 0,
    stock: 11,
    featured: true,
    image: "",
    description: "Thế hệ Switch mới, màn hình 7.9 inch, hỗ trợ 4K khi gắn dock.",
    specs: [
      { label: "Màn hình", value: "7.9 inch LCD 1080p 120Hz" },
      { label: "Bộ nhớ", value: "256GB" },
      { label: "Chế độ", value: "Cầm tay / TV / Để bàn" },
    ],
  },
  {
    id: "switch-oled",
    name: "Nintendo Switch OLED",
    category: "nintendo",
    brand: "Nintendo",
    price: 7990000,
    oldPrice: 8490000,
    stock: 13,
    featured: false,
    image: "",
    description: "Màn hình OLED 7 inch rực rỡ, chân đế rộng.",
    specs: [
      { label: "Màn hình", value: "7 inch OLED" },
      { label: "Bộ nhớ", value: "64GB" },
    ],
  },
  {
    id: "switch-lite",
    name: "Nintendo Switch Lite",
    category: "nintendo",
    brand: "Nintendo",
    price: 4690000,
    oldPrice: 0,
    stock: 18,
    featured: false,
    image: "",
    description: "Bản cầm tay nhỏ nhẹ, nhiều màu sắc.",
    specs: [
      { label: "Màn hình", value: "5.5 inch LCD" },
      { label: "Bộ nhớ", value: "32GB" },
    ],
  },
  // ---------- Phụ kiện ----------
  {
    id: "dualsense",
    name: "Tay cầm DualSense cho PS5",
    category: "phu-kien",
    brand: "Sony",
    price: 1690000,
    oldPrice: 1890000,
    stock: 30,
    featured: false,
    image: "",
    description: "Rung phản hồi xúc giác, cò thích ứng.",
    specs: [{ label: "Kết nối", value: "Bluetooth / USB-C" }],
  },
  {
    id: "xbox-controller",
    name: "Tay cầm Xbox Wireless Controller",
    category: "phu-kien",
    brand: "Microsoft",
    price: 1490000,
    oldPrice: 0,
    stock: 25,
    featured: false,
    image: "",
    description: "Dùng được cho Xbox, PC và điện thoại.",
    specs: [{ label: "Kết nối", value: "Xbox Wireless / Bluetooth" }],
  },
  {
    id: "hyperx-cloud-3",
    name: "Tai nghe HyperX Cloud III",
    category: "phu-kien",
    brand: "HyperX",
    price: 2290000,
    oldPrice: 2590000,
    stock: 16,
    featured: false,
    image: "",
    description: "Tai nghe gaming đeo êm, micro khử ồn.",
    specs: [{ label: "Kết nối", value: "3.5mm / USB-C / USB-A" }],
  },
];

// Ảnh chụp thật (kèm nguồn) nếu có, nếu không thì dùng ảnh minh họa tự vẽ.
// addedAt: thứ tự nhập hàng (dùng cho sắp xếp "Mới nhất")
const ALL = [...baseProducts, ...moreProducts, ...extraProducts, ...partsProducts].map((p, i) => ({ ...p, addedAt: 1_700_000_000_000 + i * 86_400_000 }));

export const sampleProducts = withExtras(ALL).map((p) => {
  const credit = imageCredits[p.id];
  if (credit) {
    const { url, ...rest } = credit;
    return { ...p, image: url, imageCredit: { ...rest, source: rest.source ?? "Wikimedia Commons" } };
  }
  return { ...p, image: p.image || `/products/${p.id}.svg`, imageCredit: null };
});
