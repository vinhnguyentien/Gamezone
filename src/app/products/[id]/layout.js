import { sampleProducts } from "@/lib/sampleProducts";
import { getCategory } from "@/lib/categories";

// Tiêu đề, mô tả riêng cho từng trang sản phẩm (lấy từ dữ liệu mẫu – trùng mã với sản phẩm trên cửa hàng)
export async function generateMetadata({ params }) {
  const { id } = await params;
  const p = sampleProducts.find((x) => x.id === id);
  if (!p) return { title: "Sản phẩm – GameZone" };
  const title = `${p.name} – ${getCategory(p.category).name} chính hãng | GameZone`;
  const description = `${p.name}: ${p.description ?? ""}`.slice(0, 160);
  return {
    title,
    description,
    alternates: { canonical: `/products/${p.id}` },
    openGraph: { title, description, images: p.image ? [p.image] : [] },
  };
}

export default function Layout({ children }) {
  return children;
}
