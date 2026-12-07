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

## 1. Chạy trên máy (VS Code)

Cần cài [Node.js](https://nodejs.org) bản 20 trở lên.

```bash
npm install      # chỉ cần chạy lần đầu
npm run dev      # mở http://localhost:3000
```

Chưa cấu hình Firebase thì web chạy ở **chế độ demo**: dữ liệu lưu trong trình duyệt,
đăng nhập bằng email bất kỳ (dùng `admin@gamezone.vn` để vào trang Quản trị).

## 2. Kết nối Firebase

1. Vào https://console.firebase.google.com → **Add project** → đặt tên → tạo.
2. **Build → Authentication → Get started** → bật **Email/Password**.
3. **Build → Firestore Database → Create database** → chọn vùng `asia-southeast1` → chế độ *production*.
4. Tab **Rules** của Firestore: dán nội dung file `firestore.rules` (sửa email quản trị nếu cần) → **Publish**.
5. **Project settings (bánh răng) → General → Your apps → biểu tượng `</>`** → đăng ký web app → sao chép khối `firebaseConfig`.
6. Sao chép `.env.local.example` thành `.env.local` và điền các giá trị vào.
7. Chạy lại `npm run dev`, đăng ký tài khoản bằng email quản trị, vào **Quản trị → Nạp dữ liệu mẫu**.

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
