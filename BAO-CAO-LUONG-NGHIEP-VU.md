# BÁO CÁO LUỒNG NGHIỆP VỤ – HỆ THỐNG WEBSITE & QUẢN TRỊ 3S COLOR

| | |
|---|---|
| **Đơn vị** | 3S COLOR – Thiết kế đồ họa & in ấn trọn gói |
| **Phạm vi** | Website bán hàng (khách hàng) và trang quản trị vận hành (nhân viên) |
| **Phiên bản** | 12/2026 |
| **Tài liệu liên quan** | [README.md](README.md) – cài đặt & triển khai · [docs/PHAN-TICH.md](docs/PHAN-TICH.md) – phân tích ban đầu |

> Các sơ đồ viết bằng Mermaid, hiển thị trực tiếp trên GitHub, GitLab, VS Code (extension Markdown Preview Mermaid) hoặc dán vào https://mermaid.live.

---

## Mục lục

1. [Tổng quan](#1-tổng-quan)
2. [Các tác nhân và vai trò](#2-các-tác-nhân-và-vai-trò)
3. [Luồng khách hàng tìm hiểu & tiếp nhận nhu cầu](#3-luồng-khách-hàng-tìm-hiểu--tiếp-nhận-nhu-cầu)
4. [Luồng báo giá tự động & đặt hàng online](#4-luồng-báo-giá-tự-động--đặt-hàng-online)
5. [Luồng yêu cầu báo giá / thiết kế riêng](#5-luồng-yêu-cầu-báo-giá--thiết-kế-riêng)
6. [Luồng xử lý đơn hàng 8 công đoạn](#6-luồng-xử-lý-đơn-hàng-8-công-đoạn)
7. [Luồng thanh toán, đặt cọc & công nợ](#7-luồng-thanh-toán-đặt-cọc--công-nợ)
8. [Luồng bàn giao file](#8-luồng-bàn-giao-file)
9. [Luồng kho vật tư](#9-luồng-kho-vật-tư)
10. [Luồng thu chi & lợi nhuận](#10-luồng-thu-chi--lợi-nhuận)
11. [Luồng quản lý sản phẩm, bảng giá, nội dung website](#11-luồng-quản-lý-sản-phẩm-bảng-giá-nội-dung-website)
12. [Luồng nhân sự & phân quyền](#12-luồng-nhân-sự--phân-quyền)
13. [Dashboard & cảnh báo công việc](#13-dashboard--cảnh-báo-công-việc)
14. [Quy tắc nghiệp vụ & kiểm soát](#14-quy-tắc-nghiệp-vụ--kiểm-soát)
15. [Tổng hợp dữ liệu chính](#15-tổng-hợp-dữ-liệu-chính)
16. [Đánh giá & đề xuất](#16-đánh-giá--đề-xuất)

---

## 1. Tổng quan

3S COLOR cung cấp ba nhóm dịch vụ: **thiết kế đồ họa** (logo, banner, poster, name card, catalogue, menu, backdrop, tem nhãn, bao bì), **in ấn** (in quảng cáo, in văn phòng, tem nhãn & bao bì) và **kho mẫu thiết kế có sẵn** (mua file nguồn).

Hệ thống số hóa toàn bộ chuỗi giá trị, từ lúc khách biết đến website tới khi đơn hoàn thành và được hạch toán:

```mermaid
flowchart LR
    A[Khách truy cập] --> B{Kênh tiếp nhận}
    B -->|Tự báo giá & đặt| C[Đơn hàng online]
    B -->|Form báo giá / Chat / Thiết kế riêng| D[Yêu cầu báo giá]
    B -->|Hotline / Zalo / Messenger| E[Tư vấn trực tiếp]
    D --> F[Kinh doanh tư vấn & báo giá]
    E --> F
    F --> C
    C --> G[Xác nhận & thu cọc]
    G --> H[Thiết kế → Duyệt mẫu]
    H --> I[In ấn → Gia công]
    I --> J[Giao hàng]
    J --> K[Hoàn thành & thu đủ]
    I -.xuất vật tư.-> L[(Kho vật tư)]
    G -.tiền vào.-> M[(Sổ thu chi)]
    K -.tiền vào.-> M
    L -.giá vốn.-> N[Lợi nhuận đơn]
    M --> O[Lợi nhuận tháng]
```

Các phân hệ:

| Phân hệ | Người dùng chính | Mục tiêu |
|---|---|---|
| Website bán hàng | Khách hàng | Tự tìm hiểu, tự báo giá, đặt hàng, theo dõi đơn 24/7 |
| Tiếp nhận yêu cầu | Kinh doanh, Biên tập | Không bỏ sót khách từ form, chat, trang liên hệ |
| Đơn hàng & sản xuất | Kinh doanh, Thiết kế, Sản xuất | Biết đơn đang ở công đoạn nào, ai phụ trách, hạn giao |
| Thu tiền & công nợ | Kinh doanh, Kế toán | Kiểm soát cọc, số còn nợ, đơn quá hạn |
| Kho vật tư | Kho, Sản xuất, Kế toán | Biết tồn kho, cảnh báo sắp hết, tính giá vốn |
| Thu chi & lợi nhuận | Kế toán, Quản lý | Biết lãi / lỗ theo tháng và theo từng đơn |
| Website & sản phẩm | Biên tập | Cập nhật sản phẩm, giá, banner, thông tin liên hệ không cần lập trình |
| Nhân sự & phân quyền | Quản trị viên | Mỗi người chỉ thấy và làm đúng phần việc |

---

## 2. Các tác nhân và vai trò

| Tác nhân | Mô tả | Khu vực sử dụng |
|---|---|---|
| Khách vãng lai | Chưa đăng nhập | Xem sản phẩm, tính giá, gửi yêu cầu báo giá, chat, liên hệ |
| Khách hàng | Có tài khoản | + Giỏ hàng, đặt hàng, theo dõi đơn, tải file được cấp quyền |
| Biên tập website | EDITOR | Sản phẩm, danh mục, banner & giao diện, yêu cầu báo giá |
| Kinh doanh | SALES | Đơn hàng, khách hàng, yêu cầu báo giá, thu tiền & công nợ |
| Thiết kế | DESIGNER | Đơn hàng (tiến độ thiết kế, duyệt mẫu, gửi file), yêu cầu báo giá |
| Sản xuất | PRODUCTION | Đơn hàng (in, gia công, giao), xuất vật tư cho đơn |
| Nhân viên kho | WAREHOUSE | Kho vật tư (không thấy giá trị tiền) |
| Kế toán | ACCOUNTANT | Thu tiền, công nợ, thu chi, lợi nhuận, giá trị tồn kho |
| Quản lý | MANAGER | Toàn bộ nghiệp vụ trừ phân quyền |
| Quản trị viên | ADMIN | Toàn quyền + tạo nhân viên, phân quyền |

Ma trận quyền chi tiết ở [mục 12](#12-luồng-nhân-sự--phân-quyền).

---

## 3. Luồng khách hàng tìm hiểu & tiếp nhận nhu cầu

### 3.1 Hành trình trên website

```mermaid
flowchart TD
    A[Trang chủ] --> B[Banner chính & cam kết dịch vụ]
    A --> C[Danh mục thiết kế]
    A --> D[Khu Sản phẩm & dịch vụ<br/>tab Thiết kế / In ấn / Kho mẫu + lọc nhanh]
    A --> E[Quy trình đặt in 6 bước]
    A --> F[Form Gửi yêu cầu báo giá]
    C --> G[Trang danh mục]
    D --> H[Trang chi tiết sản phẩm]
    G --> H
    H --> I[Bộ tính giá tự động]
    I --> J[Thêm vào giỏ]
    A -.mọi trang.-> K[Khung chat tư vấn]
    A -.mọi trang.-> L[Nút Zalo / Messenger / Hotline]
```

### 3.2 Các kênh tiếp nhận nhu cầu

| Kênh | Vị trí | Dữ liệu thu được | Nơi xử lý |
|---|---|---|---|
| Bộ tính giá + giỏ hàng | Trang sản phẩm | Sản phẩm, kích thước, chất liệu, số lượng, file | **Đơn hàng** |
| Form báo giá nhanh | Cuối trang chủ | Họ tên, SĐT, sản phẩm quan tâm, số lượng, chi tiết | **Yêu cầu báo giá** |
| Khung chat tư vấn | Góc phải mọi trang (mobile: nút "Nhắn tin") | Nhu cầu, chi tiết, tên, SĐT, trang đang xem | **Yêu cầu báo giá** |
| Form yêu cầu thiết kế riêng | Trang Báo giá | Dịch vụ, mô tả, ngân sách, hạn, file đính kèm | **Yêu cầu báo giá** |
| Form liên hệ | Trang Liên hệ | Họ tên, liên hệ, nội dung | **Yêu cầu báo giá → tab Liên hệ** |
| Zalo / Messenger / Hotline | Nút nổi, đầu trang, chân trang | Ngoài hệ thống | Nhân viên tạo đơn / ghi nhận thủ công |

### 3.3 Luồng khung chat tư vấn

Trợ lý tự động hỏi lần lượt và chuyển kết quả thành yêu cầu báo giá cho nhân viên gọi lại.

```mermaid
sequenceDiagram
    actor K as Khách
    participant C as Khung chat
    participant API as /api/design-requests
    participant QT as Quản trị – Yêu cầu báo giá
    Note over C: Sau 4 giây hiện bong bóng lời chào
    K->>C: Mở chat
    C->>K: Hỏi nhu cầu (4 lựa chọn nhanh hoặc tự gõ)
    K->>C: Chọn "In hộp giấy, bao bì"
    C->>K: Hỏi kích thước, số lượng, thời gian
    K->>C: Mô tả chi tiết
    C->>K: Hỏi tên
    K->>C: Nhập tên
    C->>K: Hỏi SĐT / Zalo
    K->>C: Nhập SĐT
    alt SĐT không hợp lệ
        C->>K: Nhắc nhập lại (9–15 chữ số)
    else Hợp lệ
        C->>API: Gửi yêu cầu (dịch vụ, mô tả, trang đang xem)
        API->>QT: Tạo yêu cầu trạng thái "Mới"
        C->>K: Cảm ơn + nút Gọi hotline / Chat Zalo
    end
```

Hội thoại được giữ khi khách chuyển trang. Mỗi trình duyệt gửi tối đa 10 yêu cầu/giờ để chống spam.

---

## 4. Luồng báo giá tự động & đặt hàng online

### 4.1 Công thức tính giá

Áp dụng giống nhau ở trình duyệt (xem trước) và máy chủ (chốt giá):

| Kiểu tính giá | Đơn giá gốc | Ví dụ |
|---|---|---|
| **Cố định (FIXED)** | Giá sản phẩm | Gói thiết kế logo, file mẫu |
| **Theo đơn vị (UNIT)** | Giá cơ bản + phụ phí chất liệu / đơn vị | Name card, tờ rơi |
| **Theo diện tích (AREA)** | max(Diện tích m² × giá chất liệu/m², giá tối thiểu của chất liệu, giá cơ bản) | Bạt, decal, backdrop |

- **Chiết khấu số lượng** (trừ kiểu cố định): theo bậc, ví dụ từ 100 cái giảm 5%, từ 500 cái giảm 10%.
- **Đơn giá sau chiết khấu** = Đơn giá gốc × (100 − % chiết khấu) / 100.
- **Thành tiền dòng** = Đơn giá sau chiết khấu × số lượng.
- **Mã giảm giá:** theo % hoặc số tiền cố định, có giá trị đơn tối thiểu, giới hạn lượt dùng, không vượt quá tạm tính.
- **Phí vận chuyển:** theo cài đặt; miễn phí khi tạm tính đạt ngưỡng.
- **Tổng thanh toán** = Tạm tính − Giảm giá + Phí vận chuyển.

### 4.2 Luồng đặt hàng

```mermaid
sequenceDiagram
    actor K as Khách hàng
    participant W as Website
    participant S as Máy chủ
    participant DB as CSDL
    K->>W: Chọn sản phẩm, kích thước, chất liệu, số lượng
    W->>K: Hiện giá tạm tính tức thời
    K->>W: Upload file thiết kế (tùy chọn, ≤ 50MB)
    W->>S: /api/upload – kiểm tra định dạng, lưu riêng tư
    K->>W: Thêm vào giỏ, nhập mã giảm giá
    W->>S: /api/cart/quote – tính lại giá, mã, phí ship
    K->>W: Thanh toán: thông tin nhận hàng + COD / chuyển khoản
    W->>S: /api/orders
    S->>S: Tính lại toàn bộ giá (bỏ qua giá client gửi)
    S->>DB: Tạo đơn mã TD…, trạng thái "Chờ báo giá / xác nhận"
    S->>K: Trang xác nhận + thông tin chuyển khoản
    K->>W: Theo dõi đơn trong Tài khoản → Đơn hàng
```

**Điều kiện:** khách phải đăng nhập mới thanh toán được; giỏ hàng lưu ở trình duyệt.

---

## 5. Luồng yêu cầu báo giá / thiết kế riêng

Áp dụng cho yêu cầu từ form báo giá nhanh, khung chat và form thiết kế riêng.

```mermaid
stateDiagram-v2
    [*] --> NEW: Khách gửi yêu cầu
    NEW --> PROCESSING: Nhân viên nhận xử lý,<br/>gọi lại tư vấn
    PROCESSING --> QUOTED: Đã gửi báo giá
    QUOTED --> DONE: Khách đồng ý → tạo đơn
    QUOTED --> CANCELLED: Khách không đặt
    PROCESSING --> CANCELLED
    NEW --> CANCELLED: Spam / trùng
    DONE --> [*]
    CANCELLED --> [*]
```

| Trạng thái | Ý nghĩa | Người thao tác |
|---|---|---|
| Mới | Vừa gửi, chưa ai nhận | – |
| Đang xử lý | Đã liên hệ, đang tư vấn | Kinh doanh / Biên tập / Thiết kế |
| Đã báo giá | Đã gửi giá cho khách | Kinh doanh |
| Hoàn tất | Đã chốt, chuyển thành đơn | Kinh doanh |
| Đã hủy | Khách không đặt hoặc yêu cầu không hợp lệ | Kinh doanh |

Mỗi yêu cầu lưu nguồn ("Yêu cầu báo giá nhanh từ trang chủ", "Tin nhắn từ khung chat…", trang khách đang xem) giúp đánh giá hiệu quả từng kênh. Dashboard hiện số yêu cầu mới cần xử lý.

---

## 6. Luồng xử lý đơn hàng 8 công đoạn

### 6.1 Sơ đồ trạng thái

```mermaid
stateDiagram-v2
    [*] --> PENDING: Khách đặt hàng
    PENDING --> CONFIRMED: Xác nhận / nhận cọc<br/>(tự động khi ghi nhận thu tiền)
    CONFIRMED --> DESIGNING: Bắt đầu thiết kế
    DESIGNING --> PROOFING: Gửi mẫu cho khách duyệt
    PROOFING --> DESIGNING: Khách yêu cầu sửa
    PROOFING --> PRINTING: Khách duyệt mẫu
    CONFIRMED --> PRINTING: Khách đã có file in
    PRINTING --> FINISHING: In xong
    FINISHING --> SHIPPING: Gia công & kiểm tra đạt
    SHIPPING --> COMPLETED: Giao thành công
    PENDING --> CANCELLED
    CONFIRMED --> CANCELLED
    COMPLETED --> [*]
    CANCELLED --> [*]
```

### 6.2 Trách nhiệm từng công đoạn

| # | Công đoạn | Người phụ trách | Công việc | Kết quả |
|---|---|---|---|---|
| 1 | Chờ báo giá / xác nhận | Kinh doanh | Kiểm tra yêu cầu, file, báo giá lại nếu cần | Khách đồng ý, đặt cọc |
| 2 | Đã xác nhận | Kinh doanh | Đặt **hạn giao** và **nhân viên phụ trách** | Đơn vào hàng đợi xưởng |
| 3 | Đang thiết kế | Thiết kế | Thiết kế theo yêu cầu | File mẫu |
| 4 | Chờ duyệt mẫu | Thiết kế | Gửi mẫu (upload file cho khách), nhận phản hồi | Mẫu được duyệt |
| 5 | Đang in ấn | Sản xuất | In; **xuất vật tư cho đơn** từ kho | Thành phẩm thô |
| 6 | Gia công & kiểm tra | Sản xuất | Cắt bế, cán màng, dán hộp, QC | Thành phẩm đạt |
| 7 | Đang giao hàng | Sản xuất / Kinh doanh | Giao hàng, thu COD nếu có | Khách nhận hàng |
| 8 | Hoàn thành | Kinh doanh / Kế toán | Thu đủ tiền, đóng đơn | Đơn đóng |
| – | Đã hủy | Kinh doanh / Quản lý | Hủy, hoàn tiền nếu đã thu | Đơn hủy |

- Mỗi lần đổi trạng thái được ghi vào **nhật ký đơn** (thời gian, ghi chú); khách xem được tiến độ ở trang theo dõi đơn.
- Danh sách đơn lọc được theo trạng thái, "giao hôm nay", "quá hạn", người phụ trách.
- Đơn quá hạn giao mà chưa hoàn thành được đánh dấu đỏ và đưa vào cảnh báo dashboard.

---

## 7. Luồng thanh toán, đặt cọc & công nợ

### 7.1 Ghi nhận thu tiền

```mermaid
flowchart TD
    A[Khách chuyển khoản / trả tiền mặt] --> B[Kinh doanh / Kế toán mở đơn]
    B --> C{Loại thu}
    C -->|Đặt cọc / trả một phần| D[Nhập số tiền]
    C -->|Thu đủ| E[Hệ thống lấy đúng số còn nợ]
    D --> F{Kiểm tra}
    E --> F
    F -->|Đơn đã hủy / hoàn tiền| X[Từ chối]
    F -->|Số tiền ≤ 0 hoặc > số còn nợ| X
    F -->|Hợp lệ| G[Lưu khoản thu: số tiền, hình thức, ghi chú, người thu]
    G --> H{Đã thu đủ?}
    H -->|Chưa| I[Trạng thái thanh toán: Đã cọc / trả một phần]
    H -->|Đủ| J[Trạng thái thanh toán: Đã thanh toán đủ]
    J --> K[Tự động cấp quyền tải file mẫu đã mua]
    G --> L{Đơn đang 'Chờ xác nhận'?}
    L -->|Có| M[Tự chuyển sang 'Đã xác nhận']
```

| Trạng thái thanh toán | Điều kiện |
|---|---|
| Chưa thanh toán | Đã thu = 0 |
| Đã cọc / trả một phần | 0 < Đã thu < Tổng đơn |
| Đã thanh toán đủ | Đã thu ≥ Tổng đơn |
| Đã hoàn tiền | Đã hoàn toàn bộ số đã thu |

- **Còn nợ** = Tổng đơn − Đã thu (bằng 0 nếu đơn hủy hoặc đã hoàn tiền).
- **Xóa khoản thu ghi nhầm:** tính lại số đã thu và trạng thái; không cho xóa sau khi đã hoàn tiền.
- **Hoàn tiền:** ghi một khoản âm bằng toàn bộ số đã thu, kèm lý do.
- **Chống ghi trùng:** nếu hai người cùng thu một đơn cùng lúc, chỉ một lần được ghi, người còn lại được báo thử lại.

### 7.2 Theo dõi công nợ

Trang **Thu tiền & công nợ** tổng hợp:

- Tổng công nợ, số khách đang nợ, đơn quá hạn chưa thu đủ.
- Danh sách theo khách hàng: tổng đơn, đã trả, còn nợ, đơn lâu nhất.
- Khoản thu gần đây (ai thu, bao nhiêu, đơn nào).
- Nhắc nợ: danh sách đơn đã giao / quá hạn nhưng chưa thu đủ để gọi điện / nhắn Zalo.

---

## 8. Luồng bàn giao file

```mermaid
flowchart LR
    A[Khách mua mẫu có sẵn<br/>hoặc đặt thiết kế] --> B{Loại file}
    B -->|File nguồn mẫu<br/>do biên tập tải lên| C[Tự cấp quyền khi đơn<br/>'Đã thanh toán đủ']
    B -->|File thiết kế riêng| D[Thiết kế upload<br/>'Gửi file cho khách' trong đơn]
    C --> E[Khách: Tài khoản → Đơn hàng → Tải file]
    D --> E
    E --> F[/api/files/:id kiểm tra quyền/]
    F -->|Chủ đơn / được cấp quyền / nhân viên| G[Tải xuống]
    F -->|Người khác| H[Từ chối 403]
```

- Quản lý có thể **cấp quyền thủ công** (ví dụ khách quen trả sau) hoặc **thu hồi quyền**.
- File khách upload và file bàn giao đều lưu ngoài thư mục công khai, không đoán được đường dẫn.

---

## 9. Luồng kho vật tư

### 9.1 Nghiệp vụ

```mermaid
flowchart TD
    subgraph Danh mục
        A[Tạo vật tư: tên, mã SKU, nhóm,<br/>đơn vị, mức tồn tối thiểu, NCC]
        A -->|Có tồn đầu kỳ| B[Phiếu điều chỉnh 'Tồn đầu kỳ']
    end
    subgraph Nhập kho
        C[Nhập số lượng + đơn giá] --> D[Giá vốn bình quân gia quyền mới]
        C -->|Tick 'Ghi chi phí'| E[(Tự tạo khoản chi 'Vật tư'<br/>trong sổ thu chi)]
    end
    subgraph Xuất kho
        F[Xuất số lượng, gắn mã đơn TD…] --> G{Đủ tồn?}
        G -->|Không| H[Từ chối 'Không đủ tồn kho']
        G -->|Đủ| I[Trừ tồn, ghi giá vốn tại thời điểm xuất]
        I --> J[(Giá vốn của đơn hàng)]
    end
    subgraph Kiểm kê
        K[Nhập số lượng thực tế] --> L[Phiếu điều chỉnh chênh lệch]
    end
    M[Hoàn tác phiếu gần nhất] -.chỉ phiếu cuối cùng,<br/>xóa cả khoản chi kèm theo.-> C
```

### 9.2 Quy tắc

| Quy tắc | Cách áp dụng |
|---|---|
| **Giá vốn bình quân gia quyền** | Giá mới = (Tồn cũ × Giá cũ + SL nhập × Giá nhập) / (Tồn cũ + SL nhập). VD: tồn 300 @ 2.100đ, nhập 1.000 @ 2.200đ → 2.177đ |
| **Không xuất âm** | Kiểm tra và trừ tồn trong cùng một lệnh với điều kiện "tồn ≥ số xuất" |
| **Truy vết** | Mỗi phiếu lưu loại, số lượng, đơn giá, tồn sau phiếu, đơn hàng liên quan, người lập |
| **Hoàn tác an toàn** | Chỉ hoàn tác phiếu mới nhất của vật tư để sổ luôn khớp |
| **Cảnh báo** | Vật tư có tồn ≤ mức tối thiểu hiện ở dashboard và lọc "Sắp hết" |
| **Bảo mật giá trị** | Nhân viên kho thấy số lượng; chỉ người có quyền tài chính thấy giá trị tồn và đơn giá |

---

## 10. Luồng thu chi & lợi nhuận

### 10.1 Nguồn dữ liệu

```mermaid
flowchart LR
    A[Khoản thu của đơn hàng<br/>cọc, thanh toán, hoàn tiền] --> T[Tổng thu tháng]
    B[Thu khác<br/>bán phế liệu, dịch vụ phụ…] --> T
    C[Chi vật tư<br/>tự tạo khi nhập kho] --> C2[Tổng chi tháng]
    D[Chi phí khác<br/>mặt bằng, lương, điện nước,<br/>gia công ngoài, vận chuyển, marketing…] --> C2
    T --> P[Lợi nhuận = Thu − Chi]
    C2 --> P
```

### 10.2 Báo cáo trên trang Thu chi & lợi nhuận

- Chọn tháng; 4 chỉ số: **Tổng thu**, **Tổng chi**, **Lợi nhuận**, **Biên lợi nhuận**, kèm % so với tháng trước.
- Biểu đồ và bảng **6 tháng gần nhất** (thu, chi, lãi).
- **Cơ cấu chi phí** theo hạng mục.
- **Sổ cái gộp** khoản thu đơn hàng và thu chi khác, lọc thu / chi.
- Ghi khoản thu chi mới: loại & hạng mục, số tiền, ngày, hình thức, gắn mã đơn (tùy chọn).

Báo cáo tính theo **dòng tiền thực tế**: tiền về ngày nào tính vào ngày đó, chi phí ghi theo ngày chi.

### 10.3 Lợi nhuận từng đơn

Trong chi tiết đơn (người có quyền kế toán):

| Chỉ tiêu | Cách tính |
|---|---|
| Doanh thu đơn | Tổng đơn |
| Giá vốn vật tư | Σ (SL xuất × giá vốn lúc xuất) của các phiếu xuất gắn đơn |
| Chi phí trực tiếp | Σ khoản chi gắn mã đơn (gia công ngoài, ship…) |
| **Lãi gộp** | Doanh thu − Giá vốn vật tư − Chi phí trực tiếp, kèm % biên lãi |

---

## 11. Luồng quản lý sản phẩm, bảng giá, nội dung website

```mermaid
flowchart TD
    A[Biên tập] --> B[Danh mục<br/>Thiết kế / In ấn / Kho mẫu, ảnh đại diện]
    A --> C[Sản phẩm<br/>ảnh, mô tả, kiểu tính giá, giá cơ bản,<br/>file nguồn mẫu, nổi bật, ẩn/hiện]
    D[Quản lý] --> E[Bảng giá & chất liệu<br/>giá/m², giá/đơn vị, giá tối thiểu,<br/>bậc chiết khấu số lượng]
    D --> F[Mã giảm giá<br/>% / số tiền, đơn tối thiểu, lượt dùng, hạn]
    A --> G[Banner & giao diện<br/>banner trang chủ, logo, hotline, Zalo,<br/>email, địa chỉ, giờ làm, ngân hàng,<br/>phí ship, cam kết, giới thiệu, SEO]
    B & C & E & F & G --> H[Website cập nhật ngay<br/>không cần lập trình / build lại]
```

- Ô **Zalo** nhận số điện thoại hoặc link Zalo đầy đủ (cá nhân, OA, nhóm); mọi nút Zalo trên web dùng chung giá trị này.
- Sản phẩm ẩn không hiện ở website nhưng vẫn giữ trong đơn cũ.

---

## 12. Luồng nhân sự & phân quyền

### 12.1 Quy trình

```mermaid
flowchart LR
    A[Quản trị viên] --> B[Tạo tài khoản nhân viên<br/>tên, email, mật khẩu, vai trò]
    A --> C[Đổi vai trò]
    A --> D[Khóa / mở khóa tài khoản]
    B & C & D --> E[Có hiệu lực ngay ở lần thao tác kế tiếp<br/>vì quyền đọc lại từ CSDL mỗi lần]
```

### 12.2 Ma trận quyền

| Quyền \ Vai trò | Biên tập | Kinh doanh | Thiết kế | Sản xuất | Kho | Kế toán | Quản lý | Quản trị |
|---|:-:|:-:|:-:|:-:|:-:|:-:|:-:|:-:|
| Dashboard | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ | ✅ |
| Đơn hàng | | ✅ | ✅ | ✅ | | ✅ | ✅ | ✅ |
| Thu tiền & công nợ | | ✅ | | | | ✅ | ✅ | ✅ |
| Thu chi & lợi nhuận | | | | | | ✅ | ✅ | ✅ |
| Kho vật tư | | | | ✅ | ✅ | ✅ | ✅ | ✅ |
| Khách hàng | | ✅ | | | | ✅ | ✅ | ✅ |
| Yêu cầu báo giá | ✅ | ✅ | ✅ | | | | ✅ | ✅ |
| Sản phẩm, danh mục | ✅ | | | | | | ✅ | ✅ |
| Bảng giá, mã giảm giá | | | | | | | ✅ | ✅ |
| Banner & giao diện | ✅ | | | | | | ✅ | ✅ |
| Nhân viên & phân quyền | | | | | | | | ✅ |

Nguyên tắc: **tối thiểu cần thiết** – menu chỉ hiện mục được phép, mọi trang và thao tác đều kiểm tra lại ở máy chủ.

---

## 13. Dashboard & cảnh báo công việc

| Khối | Nội dung | Ai thấy |
|---|---|---|
| Chỉ số chính | Doanh thu tháng (% so tháng trước), đơn tháng này / đơn mới, đang sản xuất / giao hôm nay, công nợ, đơn quá hạn | Theo quyền |
| Biểu đồ | Doanh thu 6 tháng | Người có quyền tài chính |
| Dải tài chính | Thu, chi, lợi nhuận tháng | Kế toán, Quản lý, Quản trị |
| Việc cần làm | Đơn chờ xác nhận, đơn chờ duyệt mẫu, đơn chưa có người phụ trách, yêu cầu báo giá mới, vật tư sắp hết | Theo quyền |
| Đơn gần đây / theo công đoạn | Số đơn ở mỗi công đoạn, đơn mới nhất | Người có quyền đơn hàng |

Mỗi thẻ là đường dẫn tới danh sách đã lọc sẵn để xử lý ngay.

---

## 14. Quy tắc nghiệp vụ & kiểm soát

| # | Quy tắc | Mục đích |
|---|---|---|
| 1 | Giá, chiết khấu, mã giảm giá, phí ship luôn tính lại ở máy chủ | Khách không thể sửa giá |
| 2 | Thu tiền không vượt số còn nợ; không thu cho đơn đã hủy / hoàn tiền | Tránh thu thừa, sai sổ |
| 3 | Ghi nhận cọc đầu tiên tự chuyển đơn sang "Đã xác nhận" | Không quên xác nhận đơn |
| 4 | Thu đủ tự cấp quyền tải file mẫu | Giao hàng số tức thì, không cấp trước khi trả tiền |
| 5 | Xuất kho không vượt tồn; hoàn tác chỉ phiếu cuối | Sổ kho luôn khớp |
| 6 | Nhập kho có thể tự ghi chi phí vật tư | Không ghi chi hai lần, không bỏ sót |
| 7 | Mọi đổi trạng thái đơn đều ghi nhật ký | Truy vết, giải quyết khiếu nại |
| 8 | File riêng tư chỉ chủ đơn / người được cấp quyền / nhân viên tải được | Bảo vệ tài sản thiết kế |
| 9 | Giới hạn tần suất đăng nhập, đăng ký, upload, đặt hàng, gửi yêu cầu | Chống dò mật khẩu, spam |
| 10 | Nhân viên kho không thấy giá trị tiền | Bảo mật thông tin tài chính |
| 11 | Thông tin liên hệ, giá, banner sửa trong quản trị | Doanh nghiệp tự vận hành, không phụ thuộc lập trình viên |

---

## 15. Tổng hợp dữ liệu chính

| Đối tượng | Thông tin chính | Liên kết |
|---|---|---|
| Người dùng | Họ tên, email, SĐT, địa chỉ, vai trò, trạng thái | Đơn hàng, khoản thu, phiếu kho |
| Danh mục / Sản phẩm | Loại, tên, ảnh, kiểu tính giá, giá, chất liệu, bậc chiết khấu | File mẫu, dòng đơn |
| Đơn hàng | Mã, khách, trạng thái, thanh toán, tạm tính, giảm giá, ship, tổng, đã thu, hạn giao, người phụ trách | Dòng đơn, khoản thu, nhật ký, phiếu xuất, khoản chi, quyền tải |
| Khoản thu đơn | Số tiền (âm = hoàn), hình thức, ghi chú, người thu, thời gian | Đơn hàng |
| Yêu cầu báo giá | Tên, SĐT, dịch vụ, mô tả, ngân sách, hạn, file, trạng thái | Khách hàng (nếu đăng nhập) |
| Vật tư | Tên, SKU, nhóm, đơn vị, tồn, tồn tối thiểu, giá vốn BQ, NCC | Phiếu kho |
| Phiếu kho | Loại (nhập / xuất / điều chỉnh), SL, đơn giá, tồn sau, ghi chú | Vật tư, đơn hàng, khoản chi |
| Khoản thu chi | Thu / chi, hạng mục, số tiền, ngày, hình thức | Đơn hàng, phiếu nhập |
| File & quyền tải | Loại file, tên, dung lượng; ai được tải | Sản phẩm, đơn, người dùng |
| Cài đặt | Hotline, Zalo, email, địa chỉ, logo, ngân hàng, phí ship… | Toàn website |

---

## 16. Đánh giá & đề xuất

### 16.1 Hiệu quả mang lại

- **Bán hàng 24/7:** khách tự báo giá và đặt hàng, giảm thời gian tư vấn lặp lại.
- **Không bỏ sót khách:** mọi yêu cầu từ form, chat, liên hệ tập trung về một nơi, có trạng thái xử lý.
- **Minh bạch tiến độ:** cả khách và nhân viên biết đơn đang ở công đoạn nào, ai phụ trách, hạn giao.
- **Kiểm soát dòng tiền:** biết chính xác ai còn nợ, bao nhiêu, đơn nào quá hạn.
- **Biết lãi thật:** lợi nhuận theo tháng và theo từng đơn, dựa trên giá vốn vật tư thực tế.
- **Phân quyền chặt:** mỗi bộ phận chỉ thấy phần việc của mình, thông tin tài chính được bảo vệ.

### 16.2 Hạn chế hiện tại

| Hạn chế | Ảnh hưởng |
|---|---|
| Chưa tích hợp cổng thanh toán online | Nhân viên phải đối soát chuyển khoản và ghi nhận thủ công |
| Chưa gửi email / Zalo thông báo tự động | Khách phải vào web xem tiến độ |
| Khung chat là trợ lý theo kịch bản | Không trả lời câu hỏi tự do; nhân viên gọi lại sau |
| Đơn từ Zalo / điện thoại nhập thủ công | Cần kỷ luật nhập liệu để số liệu đầy đủ |
| Lưu file trên ổ đĩa máy chủ | Cần sao lưu định kỳ; chưa chạy được trên nền tảng serverless |

### 16.3 Lộ trình đề xuất

1. **Giai đoạn 1 – Tự động hóa thanh toán:** VNPay / MoMo / QR ngân hàng tự đối soát, tự ghi nhận thu tiền.
2. **Giai đoạn 2 – Thông báo:** email và Zalo ZNS khi đặt hàng, gửi mẫu duyệt, giao hàng, nhắc công nợ.
3. **Giai đoạn 3 – Chăm sóc khách:** chat trực tiếp với nhân viên hoặc trợ lý AI, lịch sử khách hàng (CRM), chương trình khách thân thiết.
4. **Giai đoạn 4 – Quản trị nâng cao:** định mức vật tư theo sản phẩm (tự xuất kho khi in), báo cáo năng suất nhân viên, xuất Excel, lưu trữ đám mây.
