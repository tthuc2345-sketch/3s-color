# 3S COLOR – Tóm tắt website thiết kế & in ấn

Website bán hàng cho studio thiết kế đồ họa và xưởng in, giao diện tiếng Việt, tông xanh navy – trắng, chạy tốt trên máy tính và điện thoại. Ảnh chụp các trang nằm trong thư mục `demo/`.

## Công nghệ
- Next.js 15 + TypeScript + Tailwind CSS (giao diện và API trong cùng một dự án)
- PostgreSQL 16 + Prisma (cơ sở dữ liệu, 18 bảng)
- Đăng nhập bằng cookie bảo mật (httpOnly), mật khẩu mã hóa bcrypt
- File khách tải lên lưu ở thư mục riêng, chỉ tải được khi có quyền

## Trang dành cho khách
| Trang | Chức năng |
|---|---|
| Trang chủ | 2 banner (ảnh bao bì + ảnh standee), dịch vụ thiết kế, sản phẩm in, kho mẫu, quy trình 6 bước |
| Dịch vụ thiết kế / Dịch vụ in ấn / Kho mẫu | Danh sách sản phẩm, lọc và sắp xếp; menu có mũi tên ⌄ xổ ra danh mục con |
| Chi tiết sản phẩm | Nhập kích thước, chọn chất liệu, số lượng → **tự tính giá**; tải file thiết kế lên; thêm vào giỏ |
| Báo giá | Tính giá nhanh cho mọi sản phẩm + form gửi yêu cầu thiết kế riêng |
| Giỏ hàng / Thanh toán | Mã giảm giá, COD hoặc chuyển khoản (hiện mã VietQR) |
| Tài khoản | Đăng ký, đăng nhập, theo dõi đơn hàng, tải file mẫu đã mua |
| Giới thiệu / Liên hệ | Nội dung sửa được trong Admin, form liên hệ |
| Nút nổi | Zalo, Facebook, Hotline (luôn hiện ở góc màn hình) |

## Trang quản trị (Admin)
- Thống kê doanh thu, biểu đồ, đơn mới
- Quản lý sản phẩm, danh mục, chất liệu, bảng giá theo số lượng, mã giảm giá
- Quản lý đơn hàng: đổi trạng thái, xác nhận thanh toán (tự mở quyền tải file cho khách)
- Quản lý khách hàng và phân quyền: Khách hàng / Biên tập / Quản lý / Quản trị
- Yêu cầu thiết kế, tin nhắn liên hệ, kho file
- **Giao diện**: đổi logo, tên website, hotline, Zalo, Facebook, tài khoản ngân hàng, nội dung giới thiệu, và 2 banner trang chủ (nhãn, tiêu đề, điểm nổi bật, nút, ảnh)

## Các thay đổi theo yêu cầu gần đây
1. Gắn logo 3S COLOR (đầu trang, chân trang, biểu tượng tab, ảnh chia sẻ mạng xã hội)
2. Thanh thông tin trên cùng chuyển sang nền trắng
3. Banner trang chủ chia 2 ô (navy đậm / xanh nhạt) với nội dung bạn gửi, rồi thu nhỏ lại
4. Gắn ảnh bao bì vào ô trái, ảnh standee vào ô phải
5. Đổi tên thương hiệu TD DESIGN → 3S COLOR trên toàn website
6. Thêm mũi tên ⌄ và menu xổ xuống cho Dịch vụ thiết kế, Dịch vụ in ấn, Kho mẫu

## Kiểm thử
- 37 bài kiểm thử tự động đều đạt (đăng ký, đăng nhập, tính giá, giỏ hàng, mã giảm giá, đặt hàng, phân quyền, tải file, admin…)
- Đã thử trực tiếp trên trình duyệt: máy tính và điện thoại

## Việc bạn nên làm trước khi đưa lên mạng
- Vào **Admin → Giao diện** điền thông tin thật: địa chỉ, hotline, Zalo, Facebook, email, tài khoản ngân hàng
- Thay ảnh sản phẩm mẫu (đang là hình minh họa tự tạo) bằng ảnh thật
- Đổi mật khẩu tài khoản admin
- Hướng dẫn cài đặt và đưa lên máy chủ: xem `README.md`

## Chạy thử trên máy
```
npm install
npx prisma migrate deploy
npm run db:seed      # tạo dữ liệu mẫu (xóa dữ liệu cũ)
npm run build
npm start            # mở http://localhost:3000
```
Cần tạo file `.env` theo mẫu `.env.example` (chuỗi kết nối PostgreSQL, khóa bí mật, tài khoản admin ban đầu).
