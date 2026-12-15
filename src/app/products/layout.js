// Trang danh mục có nhiều bộ lọc trên địa chỉ (?brand=, ?sort=...) – canonical về /products để
// Google không coi các trang lọc là trùng lặp.
export const metadata = {
  title: "Sản phẩm – PC, laptop, máy chơi game, linh kiện | GameZone",
  description: "Mua PC gaming, laptop gaming, PlayStation, Xbox, Nintendo Switch, linh kiện PC, màn hình và đĩa game. Lọc theo hãng, giá, CPU, VGA, RAM.",
  alternates: { canonical: "/products" },
};

export default function Layout({ children }) {
  return children;
}
