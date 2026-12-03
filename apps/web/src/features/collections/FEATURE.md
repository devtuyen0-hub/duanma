# Tên Chức Năng: Bộ Sưu Tập Phân Hệ Độc Lập (`collections`)
- **Trạng thái:** `DONE` (Hỗ trợ tách riêng từng Phân hệ / Faction, không nhồi chung nhiều Chibi một màn hình)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Cung cấp luồng duyệt nhân vật tách biệt theo từng **Phân Hệ (Series/Faction)**:
- `/collections`: Hiển thị 3 thẻ phân hệ khởi đầu (`Sugar Café`, `Arcana Club`, `Lofi Focus Squad`) kèm ảnh đại diện tĩnh gọn nhẹ.
- `/collections/[series]`: Hiển thị danh sách các bé Chibi thuộc riêng phân hệ đó và đường dẫn sang phòng tương tác `/chibi/[id]`.

## 2. Thành phần & File liên quan
- `apps/web/src/app/collections/page.tsx`
- `apps/web/src/app/collections/[series]/page.tsx`
- Dữ liệu catalog: `apps/web/src/features/chibi-catalog/index.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] Trang `/collections` tách riêng 3 phân hệ
- [x] Trang `/collections/[series]` lọc nhân vật theo từng phân hệ & có placeholder khi phân hệ chưa ra mắt bé nào
- [x] Dùng thumbnail tĩnh thay vì mount nhiều WebGL stage cùng lúc để tối ưu FPS

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-03`: Tạo tính năng Bộ Sưu Tập tách riêng từng Phân Hệ khi ra mắt Bé #2 Luna Noctis.
