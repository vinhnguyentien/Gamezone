import InfoPage from "@/components/InfoPage";

export const metadata = {
  title: "Dịch vụ tận nhà – GameZone",
  description: "Lắp đặt PC, cài đặt máy chơi game, vệ sinh và sửa chữa tận nhà trong nội thành.",
  alternates: { canonical: "/dich-vu-tan-nha" },
};

export default function Page() {
  return (
    <InfoPage
      icon="🏠"
      title="Dịch vụ tận nhà"
      intro="Kỹ thuật viên đến tận nơi lắp đặt, cài đặt và bảo dưỡng thiết bị cho bạn trong khu vực nội thành (áp dụng tại các thành phố có showroom)."
      sections={[
        {
          h: "Các dịch vụ",
          table: {
            head: ["Dịch vụ", "Chi phí tham khảo"],
            rows: [
              ["Lắp đặt PC, màn hình, góc gaming (đơn mua tại cửa hàng)", "Miễn phí"],
              ["Cài đặt PS5 / Xbox / Switch, tạo tài khoản, tải game", "100.000đ"],
              ["Vệ sinh, tra keo tản nhiệt PC tại nhà", "250.000đ – 400.000đ"],
              ["Kiểm tra lỗi, tư vấn nâng cấp linh kiện", "Miễn phí kiểm tra, báo giá trước khi làm"],
              ["Đi dây, đi cáp gọn gàng cho góc máy", "150.000đ"],
            ],
          },
        },
        {
          h: "Cách đặt lịch",
          list: [
            "Gửi yêu cầu trực tuyến tại trang “Sửa chữa & bảo hành” (/ho-tro-sua-chua): chọn lỗi, đính kèm ảnh/video, chọn ngày giờ.",
            "Hoặc gọi hotline / nhắn chatbox ở góc màn hình, chọn “Chuyển sang nhân viên tư vấn”.",
            "Hẹn khung giờ phù hợp (8:00 – 21:00 các ngày trong tuần).",
            "Kỹ thuật viên đến đúng giờ, báo giá rõ ràng trước khi làm, thanh toán sau khi hoàn thành.",
          ],
        },
      ]}
    />
  );
}
