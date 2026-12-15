// Nội dung các trang chính sách (tham khảo cách trình bày của các website bán đồ công nghệ phổ biến).
// Mỗi mục: { h: tiêu đề, p: [đoạn văn], list: [gạch đầu dòng], table: { head, rows } }
import { CONTACT } from "./contact";

export const POLICIES = [
  {
    slug: "mua-hang",
    title: "Chính sách mua hàng",
    icon: "🛍️",
    summary: "Cách đặt hàng, xác nhận đơn, kiểm tra hàng khi nhận và hủy đơn.",
    sections: [
      {
        h: "1. Hình thức đặt hàng",
        list: [
          "Đặt hàng trực tuyến trên website: chọn sản phẩm → Giỏ hàng → Thanh toán (cần đăng nhập).",
          `Đặt qua hotline ${CONTACT.phoneDisplay} (8:00 – 21:00 tất cả các ngày, kể cả Thứ Bảy, Chủ Nhật).`,
          `Gửi yêu cầu qua email ${CONTACT.email} hoặc chatbot tư vấn ở góc màn hình.`,
        ],
      },
      {
        h: "2. Xác nhận đơn hàng",
        p: [
          "Sau khi đặt hàng thành công, đơn ở trạng thái “Chờ xác nhận”. Nhân viên sẽ gọi điện xác nhận trong vòng 30 phút (trong giờ làm việc). Đơn đặt sau 21:00 được xác nhận vào sáng hôm sau.",
          "Với đơn có giá trị từ 30.000.000đ, cửa hàng có thể đề nghị đặt cọc 10% hoặc thanh toán trước qua VNPay.",
        ],
      },
      {
        h: "3. Giá bán và hóa đơn",
        list: [
          "Giá niêm yết trên website đã bao gồm thuế VAT; giá cuối cùng được hệ thống tính lại tại thời điểm đặt hàng.",
          "Chương trình khuyến mãi có thời hạn và số lượng giới hạn, áp dụng theo thời điểm đơn hàng được tạo.",
          "Hóa đơn điện tử (VAT) được xuất theo yêu cầu, gửi qua email trong vòng 7 ngày kể từ khi giao hàng.",
        ],
      },
      {
        h: "4. Kiểm tra hàng khi nhận (đồng kiểm)",
        list: [
          "Khách hàng được mở hộp kiểm tra ngoại quan, số lượng, phụ kiện đi kèm trước khi thanh toán cho nhân viên giao hàng.",
          "Không được bóc tem niêm phong, kích hoạt bảo hành điện tử hay cài đặt trước khi đồng ý nhận hàng.",
          "Nếu sản phẩm móp méo, sai mẫu, thiếu phụ kiện: từ chối nhận và báo ngay hotline để được giao lại miễn phí.",
        ],
      },
      {
        h: "5. Hủy đơn hàng",
        list: [
          "Khách tự hủy trong mục “Đơn hàng của tôi” khi đơn còn “Chờ xác nhận” và chưa thanh toán online.",
          "Đơn đã xác nhận, đang giao hoặc đã thanh toán online: liên hệ hotline để được hỗ trợ hủy và hoàn tiền.",
          "Cửa hàng có quyền hủy đơn khi thông tin liên hệ không chính xác, không liên lạc được sau 3 lần gọi hoặc sản phẩm hết hàng đột xuất (sẽ thông báo và hoàn tiền 100%).",
        ],
      },
      {
        h: "6. Ưu đãi Học sinh – Sinh viên (HSSV)",
        list: [
          "Giảm thêm 3% (tối đa 500.000đ) cho laptop, PC lắp sẵn và linh kiện PC.",
          "Xuất trình thẻ học sinh/sinh viên còn hạn (hoặc giấy xác nhận của trường) khi nhận hàng; nhân viên trừ trực tiếp vào số tiền thu khi giao (COD) hoặc hoàn lại phần chênh lệch (VNPay).",
          "Không cộng dồn với flash sale; mỗi thẻ áp dụng 1 lần/tháng.",
        ],
      },
    ],
  },
  {
    slug: "thanh-toan-van-chuyen",
    title: "Chính sách thanh toán và vận chuyển",
    icon: "🚚",
    summary: "Các hình thức thanh toán, phí và thời gian giao hàng.",
    sections: [
      {
        h: "1. Hình thức thanh toán",
        list: [
          "Thanh toán khi nhận hàng (COD): trả tiền mặt hoặc chuyển khoản cho nhân viên giao hàng.",
          "Thanh toán online qua VNPay: thẻ ATM nội địa, thẻ Visa/Master/JCB, quét mã QR.",
          "Trả góp qua thẻ tín dụng cho đơn từ 3.000.000đ, kỳ hạn 6 – 12 tháng (tùy ngân hàng), làm trực tiếp với nhân viên – website chưa trả góp tự động.",
        ],
      },
      {
        h: "2. Phí vận chuyển",
        table: {
          head: ["Giá trị đơn hàng", "Phí vận chuyển"],
          rows: [["Dưới 2.000.000đ", "30.000đ / đơn"], ["Từ 2.000.000đ", "Miễn phí toàn quốc"]],
        },
      },
      {
        h: "3. Thời gian giao hàng",
        table: {
          head: ["Khu vực", "Thời gian dự kiến"],
          rows: [
            ["Nội thành Hải Phòng, Hà Nội", "Giao nhanh trong 2 giờ (đơn xác nhận trước 19:00)"],
            ["Các tỉnh miền Bắc", "1 – 2 ngày làm việc"],
            ["Miền Trung, miền Nam", "2 – 4 ngày làm việc"],
            ["Huyện, xã vùng sâu vùng xa", "4 – 6 ngày làm việc"],
          ],
        },
        p: ["Thời gian có thể kéo dài vào dịp lễ, Tết hoặc do thời tiết. Cửa hàng sẽ thông báo nếu đơn bị chậm."],
      },
      {
        h: "4. Đóng gói",
        p: ["PC và máy chơi game được đóng thùng carton dày, chèn xốp chống sốc; PC lắp sẵn được cố định card đồ họa trước khi vận chuyển. Hàng giá trị cao được mua bảo hiểm vận chuyển 100% giá trị."],
      },
    ],
  },
  {
    slug: "doi-tra",
    title: "Chính sách đổi trả và hoàn tiền",
    icon: "🔁",
    summary: "Điều kiện đổi mới, trả hàng, thời hạn và cách hoàn tiền.",
    sections: [
      {
        h: "1. Thời hạn và điều kiện đổi trả",
        table: {
          head: ["Trường hợp", "Thời hạn", "Hình thức", "Phí"],
          rows: [
            ["Lỗi do nhà sản xuất", "15 ngày đầu", "Đổi sản phẩm mới cùng mẫu (1 đổi 1)", "Miễn phí"],
            ["Lỗi do nhà sản xuất", "Ngày 16 – 30", "Đổi mới hoặc trả hàng", "Trừ 10% giá trị"],
            ["Giao sai mẫu, thiếu phụ kiện", "7 ngày", "Đổi đúng sản phẩm", "Miễn phí"],
            ["Khách đổi ý (hàng còn nguyên seal)", "7 ngày", "Trả hàng, hoàn tiền", "Trừ 10% giá trị"],
            ["Máy đã qua sử dụng", "7 ngày", "Đổi máy tương đương hoặc hoàn tiền", "Miễn phí nếu lỗi"],
          ],
        },
      },
      {
        h: "2. Điều kiện sản phẩm khi đổi trả",
        list: [
          "Còn đầy đủ hộp, phụ kiện, quà tặng kèm, phiếu bảo hành và hóa đơn (nếu có).",
          "Không trầy xước, móp méo, vào nước; tem bảo hành và tem niêm phong còn nguyên.",
          "Tài khoản đã đăng nhập trên máy (PlayStation Network, Microsoft, Nintendo...) phải được đăng xuất.",
        ],
      },
      {
        h: "3. Trường hợp không áp dụng đổi trả",
        list: [
          "Đĩa game, thẻ nạp, mã tải game đã bóc seal hoặc đã kích hoạt (trừ khi đĩa lỗi không đọc được).",
          "Sản phẩm hư hỏng do người dùng: rơi vỡ, vào nước, cháy nổ do nguồn điện, tự ý tháo lắp sửa chữa.",
          "PC lắp theo cấu hình riêng của khách hàng (chỉ bảo hành từng linh kiện theo hãng).",
        ],
      },
      {
        h: "4. Quy trình đổi trả",
        list: [
          `Bước 1: Liên hệ hotline ${CONTACT.phoneDisplay} hoặc email ${CONTACT.email}, cung cấp mã đơn hàng và mô tả lỗi.`,
          "Bước 2: Gửi sản phẩm về cửa hàng hoặc chờ nhân viên đến nhận (miễn phí với lỗi do nhà sản xuất).",
          "Bước 3: Kỹ thuật viên kiểm tra trong 1 – 3 ngày làm việc và thông báo kết quả.",
          "Bước 4: Đổi sản phẩm mới hoặc hoàn tiền theo bảng trên.",
        ],
      },
      {
        h: "5. Hoàn tiền",
        p: ["Tiền được hoàn bằng đúng hình thức đã thanh toán: tiền mặt/chuyển khoản trong 1 – 3 ngày làm việc; thanh toán qua VNPay hoặc thẻ tín dụng hoàn về tài khoản trong 5 – 15 ngày làm việc tùy ngân hàng."],
      },
    ],
  },
  {
    slug: "bao-hanh-sua-chua",
    title: "Chính sách bảo hành và sửa chữa",
    icon: "🛠️",
    summary: "Thời hạn bảo hành từng nhóm sản phẩm, điều kiện bảo hành và dịch vụ sửa chữa.",
    sections: [
      {
        h: "1. Thời hạn bảo hành",
        table: {
          head: ["Nhóm sản phẩm", "Thời hạn", "Nơi bảo hành"],
          rows: [
            ["PC Gaming lắp sẵn", "36 tháng", "Tại cửa hàng, hỗ trợ tận nơi nội thành"],
            ["Laptop gaming", "12 – 24 tháng", "Trung tâm bảo hành chính hãng hoặc qua cửa hàng"],
            ["Máy chơi game (PlayStation, Xbox, Nintendo)", "12 tháng", "Tại cửa hàng"],
            ["Tay cầm, tai nghe, bàn phím, chuột", "6 – 12 tháng", "Tại cửa hàng"],
            ["Linh kiện PC (CPU, mainboard, RAM, VGA, nguồn...)", "36 tháng", "Tại cửa hàng hoặc hãng"],
            ["Màn hình", "24 tháng", "Trung tâm bảo hành chính hãng"],
            ["Máy đã qua sử dụng", "3 tháng", "Tại cửa hàng"],
            ["Đĩa game", "Đổi đĩa lỗi trong 7 ngày", "Tại cửa hàng"],
          ],
        },
      },
      {
        h: "2. Điều kiện bảo hành",
        list: [
          "Sản phẩm còn trong thời hạn bảo hành, tính từ ngày giao hàng thành công.",
          "Tem bảo hành, số serial còn nguyên vẹn, trùng khớp với thông tin trên hệ thống.",
          "Lỗi phát sinh do nhà sản xuất trong điều kiện sử dụng bình thường.",
        ],
      },
      {
        h: "3. Trường hợp không được bảo hành",
        list: [
          "Rơi vỡ, cấn móp, vào nước, côn trùng xâm nhập, cháy nổ do nguồn điện không ổn định.",
          "Tự ý tháo máy, sửa chữa, thay linh kiện hoặc can thiệp phần mềm hệ thống (jailbreak, hack firmware).",
          "Tem bảo hành bị rách, tẩy xóa; hao mòn tự nhiên (trầy xước, phai màu, pin chai theo thời gian).",
        ],
      },
      {
        h: "4. Quy trình bảo hành",
        list: [
          "Mang sản phẩm đến cửa hàng hoặc liên hệ hotline để được hướng dẫn gửi bảo hành qua đơn vị vận chuyển.",
          "Thời gian xử lý từ 7 – 15 ngày làm việc; với PC Gaming lắp sẵn, kỹ thuật viên ưu tiên xử lý trong 3 ngày.",
          "Nếu quá 15 ngày chưa sửa xong, cửa hàng cho mượn máy tương đương để khách sử dụng trong thời gian chờ.",
          "Sản phẩm bị lỗi lại cùng một bệnh từ lần thứ 3 trong thời hạn bảo hành: đổi sản phẩm mới tương đương.",
        ],
      },
      {
        h: "5. Dịch vụ sửa chữa và vệ sinh",
        p: ["Cửa hàng nhận sửa chữa cả sản phẩm hết bảo hành hoặc không mua tại cửa hàng."],
        table: {
          head: ["Dịch vụ", "Chi phí tham khảo"],
          rows: [
            ["Kiểm tra, chẩn đoán lỗi", "Miễn phí"],
            ["Vệ sinh, tra keo tản nhiệt PC / laptop", "150.000đ – 300.000đ"],
            ["Vệ sinh máy chơi game (PS4, PS5, Xbox)", "200.000đ – 350.000đ"],
            ["Thay cần analog tay cầm bị trôi (drift)", "250.000đ / bên"],
            ["Cài đặt Windows, driver, phần mềm", "100.000đ"],
            ["Thay linh kiện (màn hình, bàn phím, pin, ổ đĩa...)", "Báo giá trước khi sửa"],
          ],
        },
      },
      {
        h: "6. Cam kết sửa chữa",
        list: [
          "Báo giá rõ ràng trước khi sửa, chỉ tiến hành khi khách đồng ý; không sửa được không tính phí.",
          "Linh kiện thay thế chính hãng hoặc tương đương, bảo hành linh kiện 3 tháng.",
          "Sửa lấy ngay trong ngày với các lỗi đơn giản như vệ sinh, cài đặt phần mềm.",
        ],
      },
    ],
  },
];

POLICIES.push(
  {
    slug: "bao-mat",
    title: "Chính sách bảo mật thông tin",
    icon: "🔒",
    summary: "Website thu thập thông tin gì, dùng để làm gì và bảo vệ thông tin của bạn ra sao.",
    sections: [
      {
        h: "1. Thông tin thu thập",
        list: [
          "Tài khoản: email, tên hiển thị (username) và ảnh đại diện.",
          "Khi đặt hàng: họ tên, số điện thoại, địa chỉ nhận hàng, ghi chú.",
          "Nội dung trò chuyện với Trợ lý AI/nhân viên tư vấn (để hỗ trợ và cải thiện dịch vụ).",
          "Website KHÔNG lưu số thẻ, mật khẩu ngân hàng hay mã OTP – thanh toán thực hiện trên trang của VNPay.",
        ],
      },
      {
        h: "2. Mục đích sử dụng",
        list: [
          "Xử lý, giao hàng và chăm sóc sau bán hàng (bảo hành, đổi trả).",
          "Gửi thông báo đơn hàng, cảm ơn và thông tin giảm giá cho khách thân thiết hoặc sản phẩm trong danh sách Yêu thích.",
          "Tin nhắn gửi Trợ lý AI được xử lý bởi dịch vụ AI của Anthropic (Claude) để trả lời; không gửi kèm địa chỉ hay số điện thoại của bạn.",
        ],
      },
      {
        h: "3. Bảo vệ thông tin",
        list: [
          "Thông tin cá nhân (SĐT, địa chỉ) chỉ chủ tài khoản xem được; người khác chỉ thấy username và ảnh đại diện.",
          "Dữ liệu truyền qua HTTPS; quyền truy cập cơ sở dữ liệu được kiểm soát bằng Firestore Security Rules.",
          "Khóa bí mật (VNPay, email, AI) chỉ nằm trên máy chủ, không bao giờ gửi xuống trình duyệt.",
        ],
      },
      {
        h: "4. Quyền của bạn",
        list: [
          "Xem, sửa thông tin cá nhân trong trang Tài khoản.",
          `Yêu cầu xóa tài khoản và dữ liệu: gửi email tới ${CONTACT.email}.`,
        ],
      },
    ],
  },
  {
    slug: "cookie",
    title: "Cài đặt cookie và lưu trữ",
    icon: "🍪",
    summary: "Website lưu những gì trên trình duyệt của bạn và cách xóa.",
    sections: [
      {
        h: "1. Website dùng gì",
        p: [
          "Website KHÔNG dùng cookie quảng cáo hay theo dõi của bên thứ ba. Chỉ lưu những dữ liệu cần thiết trên trình duyệt (localStorage) để các tính năng hoạt động.",
        ],
        table: {
          head: ["Dữ liệu", "Mục đích"],
          rows: [
            ["Giỏ hàng", "Giữ sản phẩm trong giỏ khi tải lại trang"],
            ["Yêu thích, So sánh, Đã xem gần đây", "Lưu danh sách cá nhân của bạn"],
            ["Cuộc trò chuyện với Trợ lý", "Hiện lại lịch sử chat khi mở lại trang"],
            ["Phiên đăng nhập (Firebase)", "Giữ trạng thái đăng nhập"],
            ["Cấu hình Build PC đã lưu", "Mở lại cấu hình bạn đã lưu"],
          ],
        },
      },
      {
        h: "2. Cách xóa",
        list: [
          "Đăng xuất để xóa phiên đăng nhập.",
          "Xóa dữ liệu trang web trong phần Cài đặt của trình duyệt (Quyền riêng tư → Xóa dữ liệu duyệt web) để xóa toàn bộ dữ liệu đã lưu.",
        ],
      },
    ],
  }
);

export function getPolicy(slug) {
  return POLICIES.find((p) => p.slug === slug) ?? null;
}
