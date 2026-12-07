import { getCategory } from "@/lib/categories";

/** Ảnh sản phẩm. Không có link ảnh thì vẽ ảnh minh họa theo danh mục. */
export default function ProductImage({ product, className = "" }) {
  const cat = getCategory(product.category);
  if (product.image) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={product.image}
        alt={product.name}
        className={`h-full w-full bg-white object-contain ${className}`}
      />
    );
  }
  return (
    <div
      className={`${cat.tile ?? "tile"} flex h-full w-full flex-col items-center justify-center gap-2 rounded-xl ${className}`}
    >
      <span className="text-6xl drop-shadow">{cat.icon}</span>
      <span className="text-xs font-semibold uppercase tracking-widest text-white/90">
        {cat.name}
      </span>
    </div>
  );
}
