import OrderLookup from "@/components/OrderLookup";

export const metadata = {
  title: "Tra cứu bảo hành – GameZone",
  description: "Kiểm tra thời hạn bảo hành sản phẩm bằng mã đơn hàng và số điện thoại.",
  alternates: { canonical: "/tra-cuu-bao-hanh" },
};

export default function Page() {
  return <OrderLookup mode="warranty" />;
}
