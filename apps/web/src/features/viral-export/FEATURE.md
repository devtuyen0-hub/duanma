# Tên Chức Năng: Xuất Thẻ Khoe Bạn Đồng Hành 9:16 (`viral-export`)
- **Trạng thái:** `DONE` (Xuất ảnh PNG độ phân giải 1080×1920 chuẩn TikTok / Reels / Stories tại `/share`)
- **Cập nhật lần cuối:** 2026-12-04

## 1. Chức năng này làm gì?
Cho phép người chơi chọn bất kỳ bé Chibi nào, chuyển đổi giữa Dạng Chibi và Dạng 2D Thức Tỉnh, chọn chủ đề màu (`Sakura Pastel`, `Arcana Tinh Tú`, `Hoàng Hôn Lofi`), viết lời nhắn cá nhân và xuất ngay ảnh thẻ **1080×1920 (9:16)** tải về máy không cần thư viện ngoài.

## 2. Thành phần & File liên quan
- Trang tạo thẻ: `apps/web/src/app/share/page.tsx`
- Thanh điều hướng toàn cục: `apps/web/src/features/design-system/components/AppTopNav.tsx`

## 3. Đang làm tới đâu? (Checklist)
- [x] Render canvas độ phân giải chuẩn 1080×1920 (`9:16`) hỗ trợ cả Chibi lẫn 2D Thức Tỉnh
- [x] Hiển thị đúng cấp Hảo Cảm hiện tại (`Lv.X`) và 3 chủ đề khung pastel
- [x] Xuất tệp `.png` 1 chạm về máy

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-04`: Xây dựng công cụ Viral 9:16 Card Exporter `/share` và `AppTopNav`.
