import InfoPage from "@/components/InfoPage";

export const metadata = {
  title: "Hướng dẫn mua hàng – GameZone",
  description: "Các bước đặt hàng, thanh toán COD hoặc VNPay và theo dõi đơn tại GameZone.",
  alternates: { canonical: "/huong-dan-mua-hang" },
};

export default function Page() {
  return (
    <InfoPage
      icon="🛍️"
      title="Hướng dẫn mua hàng"
      intro="Đặt hàng trên website chỉ với vài bước. Bạn cần một tài khoản đã xác minh email (hoặc đăng nhập bằng Google)."
      sections={[
        {
          h: "Các bước đặt hàng",
          list: [
            "Bước 1: Tìm sản phẩm bằng ô tìm kiếm, menu danh mục, hoặc hỏi Trợ lý AI ở góc màn hình.",
            "Bước 2: Bấm “Thêm vào giỏ” (hoặc “Mua kèm” để nhận giá ưu đãi cho món đi kèm).",
            "Bước 3: Mở giỏ hàng, kiểm tra số lượng rồi bấm “Đặt hàng”.",
            "Bước 4: Điền họ tên, số điện thoại, địa chỉ nhận hàng và chọn cách thanh toán.",
            "Bước 5: Nhận thông báo và email xác nhận; theo dõi đơn ở mục Đơn hàng hoặc trang Tra cứu đơn hàng.",
          ],
        },
        {
          h: "Thanh toán",
          list: [
            "COD: trả tiền mặt khi nhận hàng.",
            "VNPay: thẻ ATM nội địa, thẻ Visa/Mastercard/JCB hoặc quét mã QR bằng ứng dụng ngân hàng. Đơn VNPay chưa thanh toán sau 30 phút sẽ tự hủy.",
          ],
        },
      ]}
    />
  );
}
