# Tên Chức Năng: Sân Khấu Chibi WebGL (`chibi-stage`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 1)
- **Cập nhật lần cuối:** 2026-12-02

## 1. Chức năng này làm gì?
Mount sân khấu PixiJS v8 lên React DOM, nối sự kiện chuột/chạm đa vùng (`head` xoa đầu, `cheek` véo/chọc má, `body` kéo nhấc lên) với `@mochimate/chibi-engine` và hiển thị bong bóng thoại cảm xúc.

## 2. Thành phần & File liên quan
- `apps/web/src/features/chibi-stage/components/ChibiStageCanvas.tsx`
- `apps/web/src/app/dev/engine-lab/page.tsx`
- Engine: `packages/chibi-engine/src/ChibiRig.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] Khởi tạo PixiJS v8 Canvas hỗ trợ retina & `touch-action: none`
- [x] Vùng tương tác phân tầng: Xoa đầu, Véo má, Chọc má phồng giận, Kéo thả thân
- [x] Trang thử nghiệm `/dev/engine-lab` test 7 biểu cảm & 5 tính cách

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo `ChibiStageCanvas` và `/dev/engine-lab` trong Phase 1.
