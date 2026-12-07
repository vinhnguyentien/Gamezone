/* eslint-disable @next/next/no-img-element -- ảnh đại diện là data URL nhỏ, không cần next/image */

const COLORS = ["bg-rose-500", "bg-sky-500", "bg-emerald-500", "bg-amber-500", "bg-violet-500", "bg-teal-500"];

/** Ảnh đại diện tròn; chưa có ảnh thì hiện chữ cái đầu của username. */
export default function Avatar({ profile, size = 40, className = "" }) {
  const name = profile?.username || "?";
  const style = { width: size, height: size, fontSize: Math.round(size * 0.42) };
  if (profile?.avatar) {
    return (
      <img
        src={profile.avatar}
        alt={`Ảnh đại diện của ${name}`}
        style={style}
        className={`shrink-0 rounded-full object-cover ring-2 ring-white ${className}`}
      />
    );
  }
  const color = COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];
  return (
    <span
      aria-hidden
      style={style}
      className={`flex shrink-0 items-center justify-center rounded-full font-bold uppercase text-white ring-2 ring-white ${color} ${className}`}
    >
      {name[0]}
    </span>
  );
}
