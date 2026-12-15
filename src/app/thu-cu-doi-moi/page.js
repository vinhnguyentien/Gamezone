"use client";

import { useState } from "react";
import Link from "next/link";
import Breadcrumb from "@/components/Breadcrumb";
import { CONTACT } from "@/lib/contact";
import { formatPrice } from "@/lib/format";

// Giá thu tham khảo (máy đẹp, đủ phụ kiện). Chỉ mang tính minh họa cho đồ án.
const DEVICES = [
  { id: "ps5", name: "PlayStation 5 (bản ổ đĩa)", base: 8_000_000 },
  { id: "ps5d", name: "PlayStation 5 Digital", base: 6_500_000 },
  { id: "ps4pro", name: "PlayStation 4 Pro", base: 3_000_000 },
  { id: "sw-oled", name: "Nintendo Switch OLED", base: 4_500_000 },
  { id: "sw-v2", name: "Nintendo Switch V2", base: 3_200_000 },
  { id: "xsx", name: "Xbox Series X", base: 7_000_000 },
  { id: "xss", name: "Xbox Series S", base: 4_000_000 },
  { id: "vga-30", name: "Card đồ họa RTX 3060 / 3060 Ti", base: 4_000_000 },
  { id: "vga-40", name: "Card đồ họa RTX 4060 / 4060 Ti", base: 5_500_000 },
  { id: "laptop", name: "Laptop gaming (RTX 3050 – 3060)", base: 9_000_000 },
];
const CONDITIONS = [
  { id: "like-new", name: "Như mới (99%), đủ hộp", rate: 1 },
  { id: "good", name: "Đẹp (95%), trầy nhẹ", rate: 0.88 },
  { id: "fair", name: "Trầy xước nhiều, vẫn hoạt động tốt", rate: 0.72 },
  { id: "issue", name: "Có lỗi nhỏ (drift, quạt kêu...)", rate: 0.5 },
];
const BONUS = 0.05; // thu cũ đổi mới: cộng thêm 5% khi lên đời máy mới tại cửa hàng

export default function TradeInPage() {
  const [device, setDevice] = useState(DEVICES[0].id);
  const [cond, setCond] = useState(CONDITIONS[1].id);
  const [box, setBox] = useState(true);
  const [upgrade, setUpgrade] = useState(true);

  const d = DEVICES.find((x) => x.id === device);
  const c = CONDITIONS.find((x) => x.id === cond);
  const value = Math.round((d.base * c.rate * (box ? 1 : 0.95) * (upgrade ? 1 + BONUS : 1)) / 50_000) * 50_000;

  return (
    <div className="mx-auto max-w-4xl px-4 py-8">
      <Breadcrumb items={[{ label: "Thu cũ đổi mới" }]} />
      <h1 className="mt-3 text-3xl font-extrabold">♻️ Thu cũ đổi mới – định giá online</h1>
      <p className="muted mt-1">Chọn máy và tình trạng để xem giá thu tham khảo. Giá cuối cùng sau khi kỹ thuật viên kiểm tra trực tiếp.</p>

      <div className="mt-6 grid gap-6 md:grid-cols-[1fr_300px]">
        <div className="card space-y-5 p-6">
          <div>
            <label className="label" htmlFor="device">Máy cũ của bạn</label>
            <select id="device" value={device} onChange={(e) => setDevice(e.target.value)} className="input">
              {DEVICES.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          </div>
          <fieldset>
            <legend className="label">Tình trạng</legend>
            <div className="space-y-1.5">
              {CONDITIONS.map((x) => (
                <label key={x.id} className="flex cursor-pointer items-center gap-2 text-sm">
                  <input type="radio" name="cond" checked={cond === x.id} onChange={() => setCond(x.id)} className="accent-brand" />
                  {x.name}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={box} onChange={(e) => setBox(e.target.checked)} className="accent-brand" /> Còn hộp và đủ phụ kiện
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={upgrade} onChange={(e) => setUpgrade(e.target.checked)} className="accent-brand" /> Lên đời máy mới tại cửa hàng (+5% giá thu)
          </label>
        </div>
        <aside className="card h-fit space-y-3 p-6 text-center">
          <p className="text-sm font-semibold text-gray-500">Giá thu tham khảo</p>
          <p className="text-3xl font-extrabold text-price">{formatPrice(value)}</p>
          <p className="muted text-xs">Giá minh họa cho đồ án, có thể thay đổi theo thị trường.</p>
          <a href={`tel:${CONTACT.phone}`} className="btn-primary w-full">📞 Gọi đặt lịch thu máy</a>
          <Link href="/products?used=1" className="btn-outline w-full">Xem hàng cũ giá tốt</Link>
        </aside>
      </div>

      <section className="card mt-6 p-6">
        <h2 className="text-xl font-bold">Quy trình thu cũ đổi mới</h2>
        <ol className="mt-3 list-inside list-decimal space-y-1.5">
          <li>Định giá online tại trang này hoặc qua chatbox.</li>
          <li>Mang máy tới showroom (hoặc hẹn kỹ thuật viên đến nhà trong nội thành).</li>
          <li>Kiểm tra máy 15 – 30 phút, chốt giá cuối cùng.</li>
          <li>Nhận tiền mặt/chuyển khoản, hoặc trừ thẳng vào đơn máy mới (+5%).</li>
        </ol>
      </section>
    </div>
  );
}
