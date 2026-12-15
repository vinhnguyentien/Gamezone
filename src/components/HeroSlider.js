"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { bannerImages } from "@/lib/imageCredits";

// 6 banner: Đồ bán chạy nhất của tháng, PC, PS5, tay cầm, Dragon Ball Z: Kakarot, Elden Ring.
// mode "cover": ảnh phủ kín nền; mode "contain": ảnh nằm bên phải, nền là chính ảnh đó làm mờ.
const SLIDES = [
  {
    // Slide "Đồ bán chạy nhất của tháng": đổi sản phẩm bằng cách sửa img, title, text, href bên dưới
    img: bannerImages.bestSeller, mode: "contain", badge: "🔥 Đồ bán chạy nhất của tháng",
    title: "Nintendo Switch 2",
    text: "Máy chơi game được mua nhiều nhất tháng này: màn hình 7.9 inch 120Hz, chơi 4K khi gắn dock, 256GB bộ nhớ, chơi cùng bạn bè với Joy-Con 2.",
    href: "/products/switch-2", cta: "Mua ngay – 12.990.000đ",
  },
  {
    img: bannerImages.pc, mode: "cover", badge: "PC Gaming lắp sẵn",
    title: "Nâng tầm trải nghiệm gaming",
    text: "Bộ PC cấu hình mạnh, tản nhiệt nước, LED ARGB rực rỡ. Lắp ráp sẵn, bảo hành 36 tháng.",
    href: "/products?category=pc-gaming", cta: "Xem PC Gaming",
  },
  {
    img: bannerImages.ps5, mode: "contain", badge: "PlayStation 5",
    title: "PS5 chính hãng – sẵn hàng",
    text: "Đủ phiên bản Slim, Digital và PS5 Pro. Hỗ trợ trả góp qua thẻ tín dụng, giao nhanh 2 giờ nội thành.",
    href: "/products?category=playstation", cta: "Mua PS5",
  },
  {
    img: bannerImages.controller, mode: "contain", badge: "Phụ kiện",
    title: "Tay cầm DualSense",
    text: "Rung phản hồi xúc giác, cò thích ứng – cảm nhận từng pha hành động trong game.",
    href: "/products?category=phu-kien", cta: "Xem phụ kiện",
  },
  {
    img: bannerImages.kakarot, mode: "contain", badge: "Đĩa game mới về",
    title: "Dragon Ball Z: Kakarot",
    text: "Sống lại hành trình của Son Goku từ saga Saiyan đến Buu trên PlayStation 5.",
    href: "/products/game-dbz-kakarot", cta: "Mua ngay",
  },
  {
    img: bannerImages.elden, mode: "contain", badge: "Game of the Year 2022",
    title: "Elden Ring",
    text: "Bước vào Vùng Đất Giữa – kiệt tác nhập vai thế giới mở của FromSoftware.",
    href: "/products/game-elden-ring", cta: "Mua ngay",
  },
];

export default function HeroSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => setIndex((i) => (i + 1) % SLIDES.length), 5000);
    return () => clearInterval(timer);
  }, [paused]);

  const go = (d) => setIndex((i) => (i + d + SLIDES.length) % SLIDES.length);

  return (
    <section
      className="relative h-[340px] overflow-hidden bg-gray-950 sm:h-[420px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-roledescription="carousel"
    >
      {SLIDES.map((s, i) => (
        <div
          key={s.title}
          className={`absolute inset-0 transition-opacity duration-700 ${i === index ? "opacity-100" : "pointer-events-none opacity-0"}`}
          aria-hidden={i !== index}
        >
          {/* Nền */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={s.img.url}
            alt=""
            className={`absolute inset-0 h-full w-full object-cover ${s.mode === "cover" ? "opacity-60" : "scale-110 opacity-30 blur-2xl"}`}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/55 to-black/10" />

          <div className="relative mx-auto flex h-full max-w-7xl items-center px-6 sm:px-16">
            <div className="max-w-xl text-white">
              <span className="inline-block rounded-full bg-brand px-3 py-1 text-xs font-bold uppercase tracking-wider">{s.badge}</span>
              <h2 className="mt-4 text-3xl font-black uppercase leading-tight sm:text-5xl">{s.title}</h2>
              <p className="mt-3 text-sm text-gray-200 sm:text-lg">{s.text}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link href={s.href} className="btn-primary px-6 py-2.5">{s.cta}</Link>
                <Link href="/products" className="rounded-xl border border-white/60 px-6 py-2.5 font-semibold text-white transition hover:bg-white hover:text-gray-900">
                  Xem tất cả
                </Link>
              </div>
            </div>
            {s.mode === "contain" && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.img.url}
                alt={s.title}
                className="ml-auto hidden h-[78%] max-w-[40%] object-contain drop-shadow-[0_20px_40px_rgba(0,0,0,0.6)] md:block"
              />
            )}
          </div>

          <a
            href={s.img.page}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-2 right-3 text-[10px] text-white/60 hover:text-white"
          >
            Ảnh: {s.img.author} · {s.img.license}
          </a>
        </div>
      ))}

      <button onClick={() => go(-1)} aria-label="Ảnh trước" className="absolute left-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-xl text-white backdrop-blur hover:bg-white/30 sm:flex">‹</button>
      <button onClick={() => go(1)} aria-label="Ảnh tiếp theo" className="absolute right-3 top-1/2 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-xl text-white backdrop-blur hover:bg-white/30 sm:flex">›</button>

      <div className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-2">
        {SLIDES.map((s, i) => (
          <button
            key={s.title}
            onClick={() => setIndex(i)}
            aria-label={`Ảnh ${i + 1}`}
            className={`h-1.5 rounded-full transition-all ${i === index ? "w-10 bg-brand" : "w-6 bg-white/40 hover:bg-white/70"}`}
          />
        ))}
      </div>
    </section>
  );
}

export const HERO_CREDITS = SLIDES.map((s) => ({ title: s.title, ...s.img }));
