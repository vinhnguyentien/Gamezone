// Thông tin bán hàng bổ sung cho sản phẩm mẫu (quà tặng, mua kèm giá ưu đãi, flash sale).
// gifts: quà tặng kèm (chỉ để hiển thị)
// bundles: [{ id, discount }] – mua kèm sản phẩm <id> trong cùng đơn thì giảm <discount> đồng cho món mua kèm
//          (máy chủ kiểm tra lại khi tạo đơn nên khách không tự sửa được)
// flash: { hours, percent, quota } – flash sale tạo khi nạp dữ liệu mẫu, kéo dài <hours> giờ, giới hạn <quota> suất

export const productExtras = {
  "pc-gz-starter": {
    gifts: ["Bàn phím + chuột gaming GameZone", "Lót chuột cỡ lớn 80 x 30 cm"],
    bundles: [{ id: "monitor-aoc-24g2", discount: 500000 }, { id: "hyperx-cloud-3", discount: 300000 }],
    flash: { hours: 72, percent: 8, quota: 10 },
  },
  "pc-gz-pro": {
    gifts: ["Tai nghe gaming GameZone", "Cài đặt Windows + driver miễn phí trọn đời"],
    bundles: [{ id: "monitor-lg-27gr75q", discount: 700000 }],
  },
  "pc-gz-ultra": {
    gifts: ["Ghế gaming GameZone", "Vệ sinh máy miễn phí 2 năm"],
    bundles: [{ id: "monitor-msi-oled-4k", discount: 2000000 }],
  },
  "laptop-rog-strix-g16": {
    gifts: ["Balo ROG", "Chuột không dây ASUS"],
    bundles: [{ id: "mouse-deathadder-v3", discount: 300000 }],
    flash: { hours: 48, percent: 6, quota: 5 },
  },
  "laptop-legion-5": { gifts: ["Balo Legion", "Bộ vệ sinh laptop"] },
  "laptop-nitro-v15": { gifts: ["Balo Acer Nitro"], bundles: [{ id: "mouse-g502-hero", discount: 200000 }] },
  "ps5-slim": {
    gifts: ["Đĩa game EA Sports FC", "Dán màn hình + bọc tay cầm"],
    bundles: [{ id: "dualsense", discount: 250000 }, { id: "game-gow-ragnarok", discount: 150000 }],
    flash: { hours: 72, percent: 5, quota: 20 },
  },
  "ps5-pro": { gifts: ["Tay cầm DualSense thứ 2 giảm 30%"], bundles: [{ id: "dualsense", discount: 400000 }] },
  "switch-2": {
    gifts: ["Bao đựng chống sốc", "Cường lực màn hình"],
    bundles: [{ id: "joycon-2", discount: 300000 }, { id: "switch-pro-controller", discount: 200000 }],
  },
  "switch-oled": { gifts: ["Bao đựng chống sốc"], bundles: [{ id: "switch-pro-controller", discount: 200000 }] },
  "xbox-series-x": { gifts: ["Game Pass Ultimate 1 tháng"], bundles: [{ id: "xbox-controller", discount: 250000 }] },
  "xbox-series-s": { gifts: ["Game Pass Ultimate 1 tháng"] },
  "cpu-ryzen7-7800x3d": {
    gifts: ["Keo tản nhiệt Arctic MX-6"],
    bundles: [{ id: "main-b650m-ddr5", discount: 300000 }, { id: "ram-ddr5-32gb", discount: 200000 }],
    flash: { hours: 48, percent: 7, quota: 8 },
  },
  "cpu-i5-14400f": { bundles: [{ id: "main-b760m-ddr4", discount: 200000 }, { id: "ram-ddr4-16gb", discount: 100000 }] },
  "vga-rtx4070s": { gifts: ["Giá đỡ card chống cong"], bundles: [{ id: "psu-850w-gold", discount: 300000 }] },
  "monitor-lg-27gr75q": { gifts: ["Cáp DisplayPort 2m"], flash: { hours: 24, percent: 10, quota: 6 } },
  "game-black-myth-wukong": { flash: { hours: 24, percent: 15, quota: 15 } },
};

/** Thêm quà tặng, mua kèm và flash sale (tính mốc thời gian lúc gọi) vào danh sách sản phẩm. */
export function withExtras(products, now = Date.now()) {
  return products.map((p) => {
    const extra = productExtras[p.id];
    if (!extra) return p;
    const { flash, ...rest } = extra;
    const out = { ...p, ...rest };
    if (flash && !p.sale) {
      out.sale = { type: "percent", value: flash.percent, start: now, end: now + flash.hours * 3600_000, quota: flash.quota };
    }
    return out;
  });
}
