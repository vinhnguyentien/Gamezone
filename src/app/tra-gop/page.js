import InfoPage from "@/components/InfoPage";

export const metadata = {
  title: "Hướng dẫn trả góp – GameZone",
  description: "Thông tin mua trả góp tại GameZone.",
  alternates: { canonical: "/tra-gop" },
};

export default function Page() {
  return (
    <InfoPage
      icon="💳"
      title="Mua trả góp"
      intro="Website hiện chỉ hỗ trợ thanh toán trực tuyến qua VNPay (trả thẳng) và thanh toán khi nhận hàng (COD). Trả góp được xử lý trực tiếp với nhân viên, chưa thực hiện tự động trên website."
      sections={[
        {
          h: "Trả góp qua thẻ tín dụng (tại cửa hàng)",
          list: [
            "Áp dụng cho đơn từ 3.000.000đ, kỳ hạn 6 – 12 tháng với thẻ tín dụng của các ngân hàng liên kết.",
            "Liên hệ hotline hoặc nhắn nhân viên qua chatbox để được kiểm tra thẻ và báo phí chuyển đổi (nếu có) trước khi mua.",
            "Mang theo thẻ tín dụng và CCCD khi đến showroom.",
          ],
        },
        {
          h: "Lưu ý",
          list: [
            "Phí chuyển đổi trả góp do ngân hàng quy định, nhân viên sẽ báo rõ trước khi khách đồng ý.",
            "Đây là đồ án thực tập – thông tin trả góp chỉ mang tính minh họa.",
          ],
        },
      ]}
    />
  );
}
