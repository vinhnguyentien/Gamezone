import OrderLookup from "@/components/OrderLookup";

export const metadata = {
  title: "Tra cứu đơn hàng – GameZone",
  description: "Tra cứu trạng thái đơn hàng bằng mã đơn và số điện thoại đặt hàng.",
  alternates: { canonical: "/tra-cuu-don-hang" },
};

export default function Page() {
  return <OrderLookup mode="order" />;
}
