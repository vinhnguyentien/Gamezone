import Breadcrumb from "@/components/Breadcrumb";
import RepairCenter from "./RepairCenter";

export const metadata = {
  title: "Hỗ trợ sửa chữa & bảo hành – GameZone",
  description: "Gửi yêu cầu sửa chữa, bảo hành kèm ảnh/video thiết bị, đặt lịch mang đến cửa hàng hoặc nhân viên đến tận nơi.",
  alternates: { canonical: "/ho-tro-sua-chua" },
};

export default function Page() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <Breadcrumb items={[{ label: "Hỗ trợ sửa chữa & bảo hành" }]} />
      <h1 className="mt-3 text-3xl font-extrabold">🛠️ Hỗ trợ sửa chữa & bảo hành</h1>
      <p className="muted mt-2">
        Thiết bị gặp lỗi? Gửi yêu cầu kèm ảnh hoặc video, chọn lịch hẹn mang đến cửa hàng hoặc để nhân viên đến tận nơi.
        Giá hiển thị là giá tham khảo, cửa hàng luôn báo giá chính xác trước khi sửa.
      </p>
      <RepairCenter />
    </div>
  );
}
