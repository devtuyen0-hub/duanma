# Tên Chức Năng: Quà Tặng Vector, Kéo Đút Nhai & Điểm Hảo Cảm (`gifts-and-bond`)
- **Trạng thái:** `DONE` (10 vật phẩm vector tùy chỉnh, cơ chế Kéo-Đút-Nhai, Món Tủ x2 / Không thích x0.5, Nhật Ký & Cửa Hàng Xu)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Triển khai vòng lặp chăm sóc Chibi dùng chung cho mọi nhân vật: kéo thả hoặc bấm đút 10 món quà vector thiết kế riêng (`R`/`SR`/`SSR`/`LIMITED`), kích hoạt animation nhai `eat_nom` hoặc nhăn mặt `dislike_grimace`, tính hệ số Món Tủ x2 EXP và ghi vào Sổ Nhật Ký Kỷ Niệm từ Lv.1 đến Lv.50.

## 2. Thành phần & File liên quan
- `apps/web/src/features/gifts-and-bond/components/GiftVectorIcon.tsx`
- `apps/web/src/features/gifts-and-bond/components/GiftFeedTray.tsx`
- `apps/web/src/features/gifts-and-bond/components/MemoryDiaryCard.tsx`
- `packages/shared/src/gifts.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] 10 icon vector SVG pastel nhiều lớp (không dùng emoji thô)
- [x] Kéo thả quà lên sân khấu PixiJS + há miệng chờ sẵn & animation nhai/nhăn mặt
- [x] Cửa hàng Xu + Túi Quà Ngày Free + Sổ Nhật Ký Kỷ Niệm Lv.1-50

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-03`: Xây dựng trọn bộ tính năng quà tặng, kéo đút và hảo cảm dùng chung trong Phase 3.
