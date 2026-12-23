# 3S COLOR – Website thiết kế đồ họa & in ấn

Website thương mại điện tử kèm hệ thống quản trị vận hành cho xưởng thiết kế – in ấn:

- **Phía khách hàng:** kho mẫu, dịch vụ thiết kế / in ấn, báo giá in tự động theo kích thước – chất liệu – số lượng, upload file thiết kế, giỏ hàng, mã giảm giá, đặt hàng, theo dõi đơn, tải file sau khi thanh toán, form báo giá nhanh và khung chat tư vấn.
- **Phía quản trị:** quy trình đơn hàng 8 công đoạn, thu tiền – đặt cọc – công nợ, kho vật tư, sổ thu chi & lợi nhuận, yêu cầu báo giá, sản phẩm – bảng giá – mã giảm giá, banner & nội dung website, nhân viên & phân quyền 9 vai trò.

**Công nghệ:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Prisma 6 · PostgreSQL · JWT (jose) + bcrypt · Zod · lucide-react.

Tài liệu kèm theo:

| Tài liệu | Nội dung |
|---|---|
| [BAO-CAO-LUONG-NGHIEP-VU.md](BAO-CAO-LUONG-NGHIEP-VU.md) | Báo cáo luồng nghiệp vụ: khách hàng, đơn hàng, thanh toán, kho, thu chi, phân quyền |
| [docs/PHAN-TICH.md](docs/PHAN-TICH.md) | Phân tích yêu cầu ban đầu, sitemap, thiết kế CSDL |

---

## Mục lục

1. [Yêu cầu hệ thống](#1-yêu-cầu-hệ-thống)
2. [Cài đặt & chạy trên máy (Windows / macOS / Linux)](#2-cài-đặt--chạy-trên-máy)
3. [Biến môi trường (.env)](#3-biến-môi-trường-env)
4. [Tài khoản & dữ liệu mẫu](#4-tài-khoản--dữ-liệu-mẫu)
5. [Các lệnh thường dùng](#5-các-lệnh-thường-dùng)
6. [Kiểm thử](#6-kiểm-thử)
7. [Triển khai lên Internet](#7-triển-khai-lên-internet)
8. [Vận hành sau triển khai](#8-vận-hành-sau-triển-khai)
9. [Cấu trúc thư mục](#9-cấu-trúc-thư-mục)
10. [API](#10-api)
11. [Phân quyền](#11-phân-quyền)
12. [Bảo mật](#12-bảo-mật)
13. [Xử lý sự cố thường gặp](#13-xử-lý-sự-cố-thường-gặp)
14. [Hướng mở rộng](#14-hướng-mở-rộng)

---

## 1. Yêu cầu hệ thống

| Thành phần | Phiên bản | Ghi chú |
|---|---|---|
| Node.js | ≥ 20 (khuyến nghị 20 LTS hoặc 22 LTS) | kèm npm |
| PostgreSQL | ≥ 14 (đã kiểm thử trên 16) | CSDL chính |
| RAM khi build | ≥ 2 GB | VPS 1 GB cần thêm swap |
| Ổ đĩa | ≥ 2 GB + dung lượng file khách tải lên | file lưu trong `STORAGE_DIR` |

---

## 2. Cài đặt & chạy trên máy

### Bước 1 – Giải nén và mở thư mục dự án

Giải nén file zip, mở terminal (PowerShell trên Windows) tại thư mục `3s-color`.

### Bước 2 – Tạo cơ sở dữ liệu PostgreSQL

```sql
-- chạy trong psql hoặc pgAdmin
CREATE USER tddesign WITH PASSWORD 'dat-mat-khau-manh';
CREATE DATABASE tddesign OWNER tddesign;
```

### Bước 3 – Tạo file cấu hình `.env`

```bash
# macOS / Linux
cp .env.example .env
```

```powershell
# Windows PowerShell
Copy-Item .env.example .env
```

Mở `.env` và điền tối thiểu `DATABASE_URL`, `AUTH_SECRET`, `SEED_ADMIN_PASSWORD` (xem [mục 3](#3-biến-môi-trường-env)).
Tạo nhanh `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('base64'))"
```

### Bước 4 – Cài thư viện

```bash
npm install
```

Lệnh này tự chạy `prisma generate` để tạo Prisma Client.

### Bước 5 – Tạo bảng trong CSDL

```bash
npm run db:migrate
```

### Bước 6 – Nạp dữ liệu mẫu (tùy chọn, chỉ cho môi trường mới)

```bash
npm run db:seed
```

> ⚠️ `db:seed` **xóa toàn bộ dữ liệu cũ** rồi nạp dữ liệu mẫu (sản phẩm, danh mục, đơn demo, kho, thu chi, tài khoản nhân viên). Không chạy trên CSDL đang có dữ liệu thật.

### Bước 7 – Chạy website

```bash
# Chế độ phát triển (tự tải lại khi sửa code)
npm run dev

# Hoặc build & chạy như production
npm run build
npm start
```

Mở http://localhost:3000 (trang khách) và http://localhost:3000/admin (trang quản trị).
Đổi cổng: `npm start -- -p 3001` hoặc `npm run dev -- -p 3001`.

---

## 3. Biến môi trường (.env)

| Biến | Bắt buộc | Ví dụ / mô tả |
|---|---|---|
| `DATABASE_URL` | ✅ | `postgresql://tddesign:MAT_KHAU@localhost:5432/tddesign?schema=public` |
| `AUTH_SECRET` | ✅ | Chuỗi ngẫu nhiên ≥ 32 ký tự để ký phiên đăng nhập. Đổi giá trị này sẽ đăng xuất mọi người dùng |
| `SITE_URL` | ✅ khi production | `https://ten-mien.vn` – dùng cho sitemap, canonical, Open Graph |
| `STORAGE_DIR` | Nên có khi production | Thư mục lưu ảnh & file khách hàng, mặc định `./storage`. VD `/var/data/3s-color` |
| `SEED_ADMIN_EMAIL` | Khi seed | Email tài khoản quản trị tạo lúc seed |
| `SEED_ADMIN_PASSWORD` | Khi seed | Mật khẩu tài khoản quản trị (nên ≥ 12 ký tự) |
| `SEED_DEMO_PASSWORD` | Không | Mật khẩu cho các tài khoản demo; bỏ trống = dùng mật khẩu admin |

> File `.env` chứa thông tin bí mật: **không gửi kèm, không commit lên Git** (đã có trong `.gitignore`). File zip phát hành chỉ có `.env.example`.

---

## 4. Tài khoản & dữ liệu mẫu

Sau `npm run db:seed`:

| Vai trò | Email | Mật khẩu |
|---|---|---|
| Quản trị viên | giá trị `SEED_ADMIN_EMAIL` (mặc định `admin@tddesign.local`) | `SEED_ADMIN_PASSWORD` |
| Biên tập website | bientap@tddesign.local | `SEED_DEMO_PASSWORD` |
| Thiết kế (Designer) | thietke@tddesign.local | `SEED_DEMO_PASSWORD` |
| Sản xuất | sanxuat@tddesign.local | `SEED_DEMO_PASSWORD` |
| Nhân viên kho | kho@tddesign.local | `SEED_DEMO_PASSWORD` |
| Khách hàng | khachhang@tddesign.local, hoasen@…, ancoffee@… | `SEED_DEMO_PASSWORD` |

Dữ liệu mẫu gồm: danh mục thiết kế / in ấn / kho mẫu kèm ảnh, sản phẩm có bảng giá – chất liệu – chiết khấu số lượng, 9 đơn demo `TDDEMO1…9` ở các công đoạn khác nhau (có đặt cọc, công nợ, quá hạn), 8 vật tư kho với lịch sử nhập – xuất, 6 tháng chi phí cố định và một số khoản thu chi lẻ.

Mã giảm giá mẫu: `CHAOBAN10` (−10%, đơn từ 200.000đ), `GIAM50K` (−50.000đ, đơn từ 500.000đ).

**Ngay sau khi triển khai thật:** đăng nhập admin → đổi mật khẩu (trang Tài khoản) → vào **Banner & giao diện** để điền hotline, Zalo (số hoặc link), email, địa chỉ, giờ làm việc, logo, tài khoản ngân hàng, phí ship → tạo tài khoản nhân viên thật ở **Nhân viên & phân quyền** và khóa các tài khoản demo.

---

## 5. Các lệnh thường dùng

| Lệnh | Tác dụng |
|---|---|
| `npm run dev` | Chạy chế độ phát triển |
| `npm run build` | Build production |
| `npm start` | Chạy bản đã build (mặc định cổng 3000) |
| `npm run db:migrate` | Áp dụng migration lên CSDL (an toàn với dữ liệu thật) |
| `npm run db:seed` | Xóa & nạp dữ liệu mẫu |
| `npm run db:reset` | Xóa sạch CSDL, chạy lại migration và seed |
| `npm run typecheck` | Kiểm tra kiểu TypeScript |
| `npm run lint` | ESLint |
| `npm run test:smoke` | Bộ kiểm thử tự động (cần server đang chạy) |

---

## 6. Kiểm thử

```bash
npm run build && npm start          # terminal 1
npm run test:smoke                  # terminal 2 (mặc định gọi http://localhost:3000)
```

Đổi địa chỉ server cần kiểm thử:

```bash
BASE_URL=http://localhost:3001 npm run test:smoke          # macOS / Linux
```

```powershell
$env:BASE_URL='http://localhost:3001'; npm run test:smoke  # Windows PowerShell
```

Bộ kiểm thử (44 bài, chạy trên dữ liệu seed) gồm:

1. Công thức giá: tính theo m², theo đơn vị, chiết khấu số lượng, mã giảm giá.
2. Trang công khai trả về 200, chặn truy cập trái phép vào `/admin`, `/tai-khoan`.
3. API sản phẩm: lọc, tìm kiếm.
4. Đăng ký / đăng nhập, upload file và chặn file nguy hiểm, quyền tải file riêng tư, báo giá giỏ hàng (client không thể sửa giá), đặt hàng, theo dõi đơn.
5. Trang & API quản trị.
6. Phân quyền nhân viên: mỗi vai trò chỉ vào được đúng khu vực của mình.
7. Kho vật tư & thu chi: nhân viên kho chỉ vào được kho, không xem được giá trị tồn và tài chính; tồn kho khớp sổ nhập – xuất – kiểm kê.

---

## 7. Triển khai lên Internet

### Cách A – VPS Ubuntu 22.04/24.04 (khuyến nghị, vì cần lưu file lâu dài)

**1. Cài phần mềm**

```bash
sudo apt update && sudo apt install -y postgresql nginx unzip
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm i -g pm2
```

**2. Tạo CSDL**

```bash
sudo -u postgres createuser -P tddesign      # nhập mật khẩu mạnh
sudo -u postgres createdb -O tddesign tddesign
```

**3. Đưa mã nguồn lên và cấu hình**

```bash
sudo mkdir -p /var/www /var/data/3s-color && sudo chown $USER /var/www /var/data/3s-color
cd /var/www && unzip ~/3s-color-website.zip && cd 3s-color
cp .env.example .env && nano .env
#   DATABASE_URL=postgresql://tddesign:MAT_KHAU@localhost:5432/tddesign?schema=public
#   AUTH_SECRET=<chuỗi ngẫu nhiên>
#   SITE_URL=https://ten-mien.vn
#   STORAGE_DIR=/var/data/3s-color
#   SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD
```

**4. Cài đặt, tạo bảng, build**

```bash
npm ci
npm run db:migrate
npm run db:seed          # CHỈ chạy lần đầu nếu muốn dữ liệu mẫu
npm run build
```

> Nếu chạy seed lần đầu, ảnh mẫu được tạo trong `storage/` cạnh mã nguồn. Khi dùng `STORAGE_DIR` riêng, chép sang: `cp -r storage/* /var/data/3s-color/`.

**5. Chạy nền bằng PM2**

```bash
pm2 start npm --name 3s-color -- start
pm2 save && pm2 startup        # làm theo dòng lệnh pm2 in ra để tự chạy khi khởi động máy
```

**6. Nginx reverse proxy** – tạo `/etc/nginx/sites-available/3s-color`:

```nginx
server {
    server_name ten-mien.vn www.ten-mien.vn;
    client_max_body_size 50m;              # cho phép upload file thiết kế 50MB

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/3s-color /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

**7. Bật HTTPS**

```bash
sudo apt install -y certbot python3-certbot-nginx
sudo certbot --nginx -d ten-mien.vn -d www.ten-mien.vn
```

Trỏ bản ghi DNS `A` của tên miền về IP của VPS trước khi chạy certbot.

### Cách B – Nền tảng PaaS (Railway, Render, Fly.io…)

- Tạo dịch vụ PostgreSQL, khai báo biến môi trường như mục 3.
- Lệnh build: `npm ci && npm run db:migrate && npm run build`.
- Lệnh chạy: `npm start` (nền tảng thường cấp cổng qua biến `PORT`, Next.js tự nhận).
- **Bắt buộc gắn ổ đĩa bền vững (volume)** và trỏ `STORAGE_DIR` vào đó, nếu không ảnh và file khách tải lên sẽ mất khi khởi động lại.

> Vercel / serverless không có ổ đĩa bền vững. Muốn dùng phải đổi `src/lib/storage.ts` sang S3 / Cloudflare R2 (viết lại `savePrivate`, `readPrivate`, `savePublicImage`, `readMedia`).

### Cập nhật phiên bản mới

```bash
cd /var/www/3s-color
# chép đè mã nguồn mới (giữ nguyên .env và thư mục STORAGE_DIR)
npm ci
npm run db:migrate        # áp dụng thay đổi CSDL nếu có, không mất dữ liệu
npm run build
pm2 restart 3s-color
```

---

## 8. Vận hành sau triển khai

**Sao lưu hằng ngày** (ví dụ crontab lúc 2h sáng):

```bash
0 2 * * * pg_dump -U tddesign tddesign | gzip > /var/backups/3s-color-$(date +\%F).sql.gz
0 2 * * * tar czf /var/backups/3s-color-files-$(date +\%F).tgz -C /var/data 3s-color
```

**Khôi phục:** `gunzip -c file.sql.gz | psql -U tddesign tddesign` và giải nén lại thư mục file.

**Xem log / khởi động lại:** `pm2 logs 3s-color`, `pm2 restart 3s-color`.

**Thông tin hiển thị trên web** (hotline, Zalo, email, địa chỉ, giờ làm việc, logo, banner, ngân hàng, phí ship, nội dung giới thiệu) sửa trực tiếp ở **Quản trị → Banner & giao diện**, không cần sửa code hay build lại.

---

## 9. Cấu trúc thư mục

```
prisma/
  schema.prisma          mô hình dữ liệu (người dùng, sản phẩm, đơn hàng, thanh toán, kho, thu chi…)
  migrations/            lịch sử thay đổi CSDL
  seed.ts, art.ts        dữ liệu mẫu, ảnh minh họa SVG
public/                  logo, ảnh danh mục, banner, hình nền
scripts/                 smoke-test.ts (kiểm thử), các script SQL cập nhật dữ liệu
storage/                 (tự tạo) media/ – ảnh công khai, private/ – file thiết kế riêng tư
docs/                    PHAN-TICH.md
src/
  middleware.ts          chặn /admin, /tai-khoan, /thanh-toan khi chưa đăng nhập
  lib/                   db, session (JWT), auth, permissions, pricing, orders, finance,
                         inventory, catalog, storage, settings, format, zalo, api
  components/
    layout/              Header, Footer, FloatingContact (nút liên hệ), ChatAssistant (khung chat)
    home/                ProductShowcase (tab sản phẩm), HeroBanners…
    forms/               QuickQuoteForm (báo giá nhanh), form liên hệ, yêu cầu thiết kế…
    product/, cart/, admin/
  app/
    (shop)/              trang khách: trang chủ, giới thiệu, dịch vụ, kho mẫu, danh mục, chi tiết,
                         tìm kiếm, báo giá, giỏ hàng, thanh toán, đăng nhập/đăng ký, tài khoản, liên hệ
    admin/               trang quản trị; actions.ts, actions-kho.ts = Server Actions có kiểm tra quyền
      don-hang/          đơn hàng & chi tiết đơn (tiến độ, thu tiền, file, vật tư, lợi nhuận)
      yeu-cau/           yêu cầu báo giá + tin nhắn liên hệ
      cong-no/           thu tiền & công nợ
      kho/               kho vật tư
      thu-chi/           sổ thu chi & lợi nhuận
      san-pham/, danh-muc/, bang-gia/, ma-giam-gia/, giao-dien/, khach-hang/, tai-khoan/
    api/                 REST API (mục 10)
    media/               phục vụ ảnh do quản trị tải lên
    sitemap.ts, robots.ts
```

---

## 10. API

| Phương thức | Đường dẫn | Mô tả |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | Xác thực |
| GET | `/api/auth/me` | Người dùng hiện tại |
| PATCH | `/api/account` | Cập nhật hồ sơ, đổi mật khẩu |
| GET | `/api/products` | Tìm kiếm & lọc (`q`, `type`, `danh-muc`, `kich-thuoc`, `gia-tu`, `gia-den`, `sap-xep`, `trang`) |
| POST | `/api/price` | Tính giá một sản phẩm |
| POST | `/api/cart/quote` | Tính giá giỏ hàng + mã giảm giá + phí ship |
| POST | `/api/coupons/validate` | Kiểm tra mã giảm giá |
| POST | `/api/upload` | Tải file thiết kế (riêng tư, ≤ 50MB, lọc định dạng) |
| GET | `/api/files/:id` | Tải file – chỉ chủ file, người được cấp quyền hoặc nhân viên có quyền |
| GET / POST | `/api/orders` | Đơn của tôi / tạo đơn (giá luôn tính lại ở server) |
| POST | `/api/design-requests` | Gửi yêu cầu báo giá / thiết kế riêng (dùng chung cho trang Báo giá, form báo giá nhanh ở trang chủ và khung chat) – giới hạn 10 lần/giờ |
| POST | `/api/contact` | Gửi liên hệ |
| GET | `/api/admin/orders`, `/api/admin/customers`, `/api/admin/stats` | API quản trị (theo quyền) |

Các thao tác quản trị (đổi trạng thái đơn, thu tiền, nhập – xuất kho, ghi thu chi…) dùng **Server Actions** trong `src/app/admin/actions.ts` và `actions-kho.ts`, mỗi action đều kiểm tra quyền ở server.

---

## 11. Phân quyền

| Vai trò | Quyền |
|---|---|
| Khách hàng | Chỉ trang khách, đơn hàng và file của mình |
| Biên tập website | Dashboard, sản phẩm, danh mục, giao diện website, yêu cầu báo giá |
| Kinh doanh | Dashboard, đơn hàng, khách hàng, yêu cầu báo giá, thu tiền & công nợ |
| Thiết kế (Designer) | Dashboard, xem đơn & cập nhật tiến độ thiết kế – duyệt mẫu, gửi file cho khách, yêu cầu báo giá |
| Sản xuất | Dashboard, cập nhật tiến độ in – gia công – giao hàng, xuất vật tư cho đơn |
| Nhân viên kho | Dashboard, kho vật tư (nhập, xuất, kiểm kê); **không** thấy giá trị tồn kho và tài chính |
| Kế toán | Dashboard, đơn hàng, thu tiền & công nợ, sổ thu chi & lợi nhuận, kho (kèm giá trị tồn), khách hàng |
| Quản lý | Toàn bộ kinh doanh, vận hành, tài chính, website (trừ phân quyền) |
| Quản trị viên | Toàn quyền, bao gồm tạo nhân viên và phân quyền |

Quyền được kiểm tra **ở server** cho mọi trang và mọi thao tác (đọc lại vai trò từ CSDL mỗi lần), không chỉ ẩn nút. Menu quản trị chỉ hiện các mục mà vai trò được phép.

---

## 12. Bảo mật

- Mật khẩu băm bcrypt; phiên đăng nhập là JWT ký HS256 trong cookie `httpOnly`, `SameSite=Lax`, `Secure` khi chạy production.
- Không có khóa / mật khẩu nào trong mã nguồn – tất cả qua biến môi trường; `.env` không có trong file zip.
- Mọi dữ liệu đầu vào kiểm tra bằng Zod; giá, chiết khấu, mã giảm giá, phí ship luôn tính lại ở server.
- Thu tiền chống ghi trùng khi hai người thao tác cùng lúc; xuất kho chống xuất âm tồn.
- File khách hàng lưu ngoài thư mục public, tải qua API có kiểm tra quyền; tên file ngẫu nhiên, chặn path traversal, giới hạn định dạng và dung lượng. Ảnh SVG được phục vụ với CSP `sandbox`.
- Giới hạn tần suất cho đăng nhập, đăng ký, upload, đặt hàng, liên hệ, yêu cầu báo giá.
- Link Zalo trong cài đặt chỉ chấp nhận `http(s)` hoặc số điện thoại, tránh chèn link độc hại.
- Header bảo mật: `X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`.

---

## 13. Xử lý sự cố thường gặp

| Hiện tượng | Nguyên nhân & cách xử lý |
|---|---|
| `Can't reach database server` | PostgreSQL chưa chạy hoặc `DATABASE_URL` sai host / cổng / mật khẩu |
| `EPERM ... query_engine` khi `npm install` / `prisma generate` trên Windows | Server Next.js đang chạy giữ file – tắt server rồi chạy lại |
| Đăng nhập xong bị đá ra | `AUTH_SECRET` trống hoặc vừa đổi; bản production đặt cookie `Secure` nên cần truy cập qua HTTPS |
| Ảnh / file tải lên mất sau khi khởi động lại | Chưa đặt `STORAGE_DIR` vào ổ đĩa bền vững (PaaS) |
| Upload file lớn báo lỗi 413 | Thiếu `client_max_body_size 50m;` trong Nginx |
| Build hết RAM (`JavaScript heap out of memory`) | Thêm swap hoặc `NODE_OPTIONS=--max-old-space-size=2048 npm run build` |
| Sửa hotline / Zalo không thấy đổi | Bấm F5; thông tin lấy từ **Banner & giao diện**, không cần build lại |
| Cổng 3000 đã bị dùng | Chạy `npm start -- -p 3001` và đổi `proxy_pass` tương ứng |

---

## 14. Hướng mở rộng

- **Thanh toán online** (VNPay / MoMo): thêm route `/api/payments/...` gọi lại logic `recordPayment` để tự ghi nhận thu tiền và cấp quyền tải file.
- **Email / Zalo ZNS thông báo** khi đặt hàng, đổi trạng thái, đến hạn công nợ.
- **Chat trực tiếp với nhân viên hoặc AI** thay cho trợ lý theo kịch bản (`ChatAssistant.tsx`): tích hợp Tawk.to / Subiz, hoặc gọi API mô hình ngôn ngữ qua một route server (không để khóa API ở client).
- **Lưu trữ đám mây** S3 / R2 để chạy được trên serverless.
- Blog kiến thức in ấn, đánh giá sản phẩm, mockup 3D, xuất báo cáo Excel.
