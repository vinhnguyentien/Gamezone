# GameZone – Website bán PC & máy chơi game

Đồ án thực tập: website bán PC gaming, laptop gaming, PlayStation, Xbox, Nintendo Switch và phụ kiện.
Công nghệ: **Next.js** (giao diện + định tuyến), **Firebase** (đăng nhập + cơ sở dữ liệu Firestore), **Vercel** (đưa web lên mạng).

## Chức năng

- Trang chủ: banner, danh mục, sản phẩm nổi bật, giảm giá sâu
- Danh sách sản phẩm: lọc theo danh mục, thương hiệu, khoảng giá; tìm kiếm; sắp xếp
- Chi tiết sản phẩm: thông số kỹ thuật, chọn số lượng, sản phẩm cùng loại
- Giỏ hàng (lưu trong trình duyệt), thanh toán COD / chuyển khoản
- Đăng ký, đăng nhập, xem lịch sử đơn hàng
- Trang quản trị: thêm/sửa/xóa sản phẩm, nạp dữ liệu mẫu, duyệt và đổi trạng thái đơn hàng, thống kê doanh thu
- Phân quyền **Quản trị viên / Nhân viên** (xem mục "Phân quyền" bên dưới)

## Phân quyền

- **Quản trị viên**: email trong `NEXT_PUBLIC_ADMIN_EMAILS` (và trong `firestore.rules`), đã xác minh. Toàn quyền.
- **Nhân viên**: quản trị viên vào **Quản trị → 👤 Nhân viên**, nhập email + tên hiển thị. Người đó đăng nhập bằng đúng
  email ấy (đã xác minh) là vào được **Trang nhân viên**. Khóa / xóa có hiệu lực ngay, không cần deploy lại.

| Chức năng | Quản trị viên | Nhân viên |
|---|:-:|:-:|
| Chat hỗ trợ khách (tiếp quản, trả lời, kết thúc) | ✅ | ✅ |
| Đơn hàng: xem, chuyển Chờ xác nhận → Đang giao → Hoàn thành | ✅ | ✅ (chỉ đi tiếp, không lùi) |
| Hủy đơn (hoàn kho) | ✅ | Chỉ đơn chưa thanh toán online |
| Sửa chữa / bảo hành: xác nhận lịch, báo giá, nhắn khách | ✅ | ✅ |
| Trả lời hỏi đáp sản phẩm | ✅ | ✅ |
| Báo cáo doanh thu (có ô "tháng này") | ✅ | ✅ |
| Sản phẩm, giá, giảm giá, nạp dữ liệu mẫu | ✅ | ❌ |
| Danh sách khách hàng, xóa đánh giá / câu hỏi, quản lý nhân viên | ✅ | ❌ |

Quyền được kiểm tra ở máy chủ (API) và Firestore rules, không chỉ ẩn nút. Luật chung nằm ở `src/lib/roles.js`.
Chat: ai bấm "Tiếp quản" thì cuộc chat gắn tên người đó, người khác chỉ xem (muốn trả lời phải "Nhận lại").
Đơn hàng và yêu cầu sửa chữa lưu lại ai đổi trạng thái, lúc nào.

## 1. Chạy trên máy (VS Code)

Cần cài [Node.js](https://nodejs.org) bản 20 trở lên.

```bash
npm install      # chỉ cần chạy lần đầu
npm run dev      # mở http://localhost:3000
```

Chưa cấu hình Firebase thì web chạy ở **chế độ demo**: dữ liệu lưu trong trình duyệt,
đăng nhập bằng email bất kỳ (dùng email quản trị trong `NEXT_PUBLIC_ADMIN_EMAILS`, mặc định `admin@gamezone.vn`, để vào trang Quản trị).

## 2. Kết nối Firebase

1. Vào https://console.firebase.google.com → **Add project** → đặt tên → tạo.
2. **Build → Authentication → Get started** → bật **Email/Password**.
3. **Build → Firestore Database → Create database** → chọn vùng `asia-southeast1` → chế độ *production*.
4. Tab **Rules** của Firestore: dán nội dung file `firestore.rules` (sửa email quản trị nếu cần) → **Publish**.
5. **Project settings (bánh răng) → General → Your apps → biểu tượng `</>`** → đăng ký web app → sao chép khối `firebaseConfig`.
6. Sao chép `.env.local.example` thành `.env.local` và điền các giá trị vào.
7. Chạy lại `npm run dev`, đăng ký tài khoản bằng email quản trị, vào **Quản trị → Nạp dữ liệu mẫu**.

## 2b. Khóa máy chủ (bắt buộc để đặt hàng) và VNPay (tùy chọn)

Đặt hàng, hủy đơn, đổi trạng thái và thanh toán chạy trên **máy chủ** (`src/app/api/...`) bằng Firebase Admin SDK,
để khách không sửa được giá hay tồn kho. Trình duyệt chỉ được **đọc** đơn hàng (xem `firestore.rules`).

1. Firebase Console → **Project settings → Service accounts → Generate new private key** → tải file JSON.
2. Lấy `client_email` và `private_key` trong file đó, điền vào `FIREBASE_CLIENT_EMAIL` và `FIREBASE_PRIVATE_KEY`
   (trong `.env.local` khi chạy máy, và trong Environment Variables của Vercel). **Không** đưa file JSON lên GitHub.
3. (Tùy chọn) VNPay sandbox: đăng ký miễn phí tại https://sandbox.vnpayment.vn/devreg/ → điền `VNPAY_TMN_CODE`,
   `VNPAY_HASH_SECRET`. Trong trang quản lý merchant sandbox, đặt **IPN URL** là
   `https://<tên-miền-của-bạn>/api/vnpay/ipn`. Thẻ test: xem trang hướng dẫn của VNPay sandbox.
4. (Tùy chọn) Email thông báo cho khách (cảm ơn khi mua hàng, báo giảm giá) qua Gmail – miễn phí:
   bật xác minh 2 bước cho Gmail → https://myaccount.google.com/apppasswords → tạo "mật khẩu ứng dụng" 16 ký tự →
   điền `GMAIL_USER` và `GMAIL_APP_PASSWORD`. Không điền thì khách vẫn nhận thông báo trong mục 🔔 của web.
5. (Tùy chọn) Trợ lý AI cho chatbox: tạo khóa API tại https://console.anthropic.com (trả phí theo lượt dùng) →
   điền `ANTHROPIC_API_KEY`. Có thể đổi mô hình bằng `ANTHROPIC_MODEL` (mặc định `claude-opus-5-5`; rẻ hơn:
   `claude-haiku-5-5`). Không điền thì chatbox tự dùng bộ trả lời theo luật có sẵn (miễn phí).
6. (Tùy chọn) Đăng nhập bằng Google: Firebase Console → Authentication → Sign-in method → bật **Google**;
   kiểm tra tên miền Vercel có trong **Authorized domains**.
7. Dán lại `firestore.rules` mới vào Firestore → Rules → Publish.
8. Đăng nhập tài khoản admin → Quản trị → bấm **➕ Nạp sản phẩm mới** để thêm sản phẩm mới mà không ghi đè dữ liệu cũ.

Bảo mật: mật khẩu do Firebase Authentication quản lý (web không lưu mật khẩu); các khóa bí mật không có tiền tố
`NEXT_PUBLIC_` nên chỉ máy chủ đọc được; thanh toán VNPay được ký và kiểm tra bằng HMAC-SHA512.

## 3. Đưa lên Vercel

1. Đẩy code lên GitHub (file `.env.local` không bị đẩy lên – đã có trong `.gitignore`).
2. Vào https://vercel.com → **Add New → Project** → chọn repo → Framework: Next.js.
3. Mục **Environment Variables**: thêm đủ các biến như trong `.env.local`.
4. **Deploy**. Sau đó vào Firebase → Authentication → Settings → **Authorized domains** → thêm tên miền `*.vercel.app` của bạn.

## Cấu trúc thư mục

```
src/
├── app/                 # mỗi thư mục là một trang
│   ├── page.js          # trang chủ
│   ├── products/        # danh sách + [id] chi tiết
│   ├── cart/  checkout/  orders/
│   ├── login/  register/
│   └── admin/           # trang quản trị
├── components/          # Header, Footer, ProductCard, ...
├── context/             # AuthContext (đăng nhập), CartContext (giỏ hàng)
└── lib/
    ├── firebase.js      # kết nối Firebase
    ├── store.js         # đọc/ghi sản phẩm, đơn hàng
    ├── sampleProducts.js# dữ liệu mẫu
    └── categories.js  format.js
```
