# TD DESIGN – Phân tích & thiết kế hệ thống

## 1. Phân tích yêu cầu

| Nhóm | Nội dung chính |
|---|---|
| Thương hiệu | TD DESIGN – thiết kế đồ họa & in ấn. Navy (#0B1F4B) + trắng, hiện đại – tối giản. |
| Bố cục tham khảo | Theo mô hình inhoanggia.com: top bar thông tin, header có nút "Danh mục", ô tìm kiếm, hotline, "Gửi file", "Báo giá", giỏ hàng; thanh USP; banner xoay; các khối danh mục kèm lưới sản phẩm "Chỉ từ …"; quy trình 6 bước; footer 4 cột; cụm nút Zalo/Hotline/Messenger nổi + thanh liên hệ dưới đáy trên mobile. (Chỉ tham khảo bố cục, toàn bộ nội dung/hình ảnh là của TD DESIGN.) |
| Khách hàng | Tìm kiếm, lọc (danh mục, kích thước, giá), xem ảnh, upload file, nhập kích thước/chất liệu/số lượng → tính giá tự động, gửi yêu cầu thiết kế, giỏ hàng, đặt hàng, theo dõi đơn, tải file khi được cấp quyền, đăng ký/đăng nhập. |
| Quản trị | CRUD sản phẩm/danh mục/mẫu, file thiết kế, khách hàng, đơn hàng, bảng giá (chất liệu + chiết khấu số lượng), mã giảm giá, thống kê doanh thu, chỉnh banner/logo/nội dung, phân quyền. |

## 2. Sitemap

```
/                         Trang chủ
/gioi-thieu               Giới thiệu
/dich-vu-thiet-ke         Dịch vụ thiết kế (Logo, Banner, Poster, Name card, Catalogue, Menu, Backdrop, Tem nhãn, Bao bì)
/dich-vu-in-an            Dịch vụ in ấn (In quảng cáo, in văn phòng, tem nhãn, bao bì)
/kho-mau                  Kho mẫu thiết kế có sẵn (tìm kiếm + lọc)
/danh-muc/[slug]          Sản phẩm theo danh mục
/san-pham/[slug]          Chi tiết sản phẩm + máy tính giá + upload file
/tim-kiem?q=              Tìm kiếm toàn site
/bao-gia                  Báo giá tự động + gửi yêu cầu thiết kế riêng
/gio-hang                 Giỏ hàng
/thanh-toan               Thanh toán (COD / chuyển khoản VietQR)
/dang-nhap, /dang-ky      Xác thực
/tai-khoan                Hồ sơ cá nhân
/tai-khoan/don-hang       Quản lý đơn hàng; /[code] chi tiết + tải file
/lien-he                  Liên hệ
/admin                    Dashboard thống kê
  /admin/san-pham         Sản phẩm & mẫu thiết kế (thêm/sửa/xóa, ảnh, file nguồn)
  /admin/danh-muc         Danh mục
  /admin/bang-gia         Bảng giá: chất liệu in (thêm/sửa/xóa, đơn giá) + chiết khấu theo số lượng
  /admin/ma-giam-gia      Mã giảm giá
  /admin/don-hang         Đơn hàng (đổi trạng thái, xác nhận thanh toán, cấp quyền tải file)
  /admin/khach-hang       Khách hàng
  /admin/yeu-cau          Yêu cầu thiết kế & tin nhắn liên hệ
  /admin/giao-dien        Logo, hotline, Zalo, Facebook, banner, nội dung trang
  /admin/tai-khoan        Phân quyền tài khoản quản trị
```

## 3. Cơ sở dữ liệu (PostgreSQL – Prisma)

Xem chi tiết tại `prisma/schema.prisma`. Các bảng:

- **User** (role: CUSTOMER / EDITOR / MANAGER / ADMIN)
- **Category** (type: DESIGN / PRINT / TEMPLATE)
- **Product** (type, pricingMode: FIXED / AREA / UNIT, basePrice, kích thước mặc định, tags) – **ProductImage** – **ProductMaterial** (n-n với Material)
- **Material** (pricePerM2, pricePerUnit, minPrice)
- **QuantityTier** (minQty → % chiết khấu)
- **FileAsset** (file riêng tư: kind TEMPLATE_SOURCE / CUSTOMER_UPLOAD / DELIVERY)
- **DownloadGrant** (cấp quyền tải file cho user)
- **Order** – **OrderItem** – **OrderStatusLog**
- **Coupon** (PERCENT / FIXED, minOrder, maxUses, thời hạn)
- **DesignRequest** (yêu cầu thiết kế riêng / báo giá), **ContactMessage**
- **Banner**, **Setting** (key/value: logo, hotline, nội dung…)

### Công thức tính giá (`src/lib/pricing.ts`)
- FIXED: `đơn giá = basePrice`
- UNIT: `đơn giá = basePrice + material.pricePerUnit`
- AREA: `diện tích (m²) = rộng(cm) × cao(cm) / 10 000`; `đơn giá = max(diện tích × material.pricePerM2, material.minPrice, basePrice)`
- `thành tiền = đơn giá × số lượng × (1 − chiết khấu bậc số lượng)`
- Giá luôn được tính lại ở server khi đặt hàng – client không thể sửa giá.

## 4. Cấu trúc thư mục

```
td-design/
├─ prisma/              schema.prisma, seed.ts
├─ storage/private/     file riêng tư (không public) – upload khách, file nguồn mẫu, file bàn giao
├─ storage/media/       ảnh public (sản phẩm, banner, logo) – phục vụ qua /media/...
├─ docs/                tài liệu
└─ src/
   ├─ app/
   │  ├─ (shop)/        các trang khách hàng (layout header/footer)
   │  ├─ admin/         trang quản trị (layout sidebar, bảo vệ quyền)
   │  └─ api/           REST API (auth, products, price, upload, files, orders, coupons, requests, admin…)
   ├─ components/       UI dùng chung (layout, product, cart, admin)
   ├─ lib/              db, auth, pricing, storage, permissions, validators, format
   └─ middleware.ts     chặn truy cập /admin, /tai-khoan khi chưa đăng nhập
```

## 5. Giai đoạn

1. Nền tảng: Next.js + Tailwind + Prisma + schema + seed.
2. Xác thực & phân quyền (JWT cookie httpOnly, bcrypt, middleware).
3. Giao diện khách hàng: layout, trang chủ, danh mục, kho mẫu, chi tiết, tìm kiếm, lọc.
4. Báo giá & tính giá, upload file riêng tư, giỏ hàng, thanh toán, mã giảm giá, đơn hàng.
5. Admin: CRUD, bảng giá, đơn hàng, khách hàng, thống kê, giao diện, phân quyền.
6. SEO (metadata, sitemap.xml, robots.txt), kiểm thử, hướng dẫn triển khai.
