-- Thay banner trang chủ bằng 2 ô banner mới (không đụng tới dữ liệu khác)
BEGIN;
DELETE FROM "Banner";
INSERT INTO "Banner" (id, badge, title, subtitle, features, note, image, link, cta, "sortOrder", "isActive") VALUES
('banner_hero_1', 'Thiết kế sáng tạo', 'Thiết kế sáng tạo – In ấn chuẩn màu',
 'Logo, bộ nhận diện thương hiệu, poster, banner, bao bì, ấn phẩm mạng xã hội, in hộp giấy & túi giấy, tem nhãn, bìa sách vở.',
 ARRAY['Hỗ trợ trả file nhanh','Bảo hành thiết kế không đụng hàng'], NULL,
 '/banners/banner-bao-bi.webp', '/dich-vu-thiet-ke', 'Xem dịch vụ', 0, true),
('banner_hero_2', 'Hỗ trợ đơn in tại xưởng trong ngày', 'Tem nhãn, decal lấy trong ngày', NULL,
 ARRAY['In kỹ thuật số','Cắt bế theo hình'], 'Nhận báo giá trong 3S',
 '/banners/banner-standee.webp', '/lien-he', 'Liên hệ ngay', 1, true);
COMMIT;
