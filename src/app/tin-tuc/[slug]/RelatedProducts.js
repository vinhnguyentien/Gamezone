"use client";

import ProductCard from "@/components/ProductCard";
import { useProducts } from "@/lib/useProducts";

/** Sản phẩm được nhắc tới trong bài viết. */
export default function RelatedProducts({ ids }) {
  const { products } = useProducts();
  const items = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
  if (!items.length) return null;
  return (
    <section className="mt-10">
      <h2 className="text-xl font-bold">Sản phẩm trong bài</h2>
      <div className="mt-4 grid grid-cols-2 gap-4 md:grid-cols-3">
        {items.slice(0, 6).map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
