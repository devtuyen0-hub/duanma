# Tên Chức Năng: Design System & Shell (`design-system`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 0)
- **Cập nhật lần cuối:** 2026-12-02

## 1. Chức năng này làm gì?
Cung cấp bộ giao diện Pastel Anime 2D dễ thương (`SquishyButton`, `PastelCard`, `CuteModal` dùng `<dialog closedby="any">`, CSS physics easing) và hệ thống âm thanh phản hồi nhẹ bằng Web Audio API (`sound.ts`).

## 2. Thành phần & File liên quan
- `apps/web/src/app/globals.css`
- `apps/web/src/features/design-system/sound.ts`
- `apps/web/src/features/design-system/components/SquishyButton.tsx`
- `apps/web/src/features/design-system/components/PastelCard.tsx`
- `apps/web/src/features/design-system/components/CuteModal.tsx`

## 3. Đang làm tới đâu? (Checklist)
- [x] Bảng màu Pastel Anime 2D & CSS `linear()` spring easing + fallback
- [x] `SquishyButton` với Framer Motion spring & hỗ trợ `prefers-reduced-motion`
- [x] `CuteModal` dùng native `<dialog closedby="any">` + fallback cho Safari
- [x] Web Audio `playCuteBoop` không phụ thuộc file âm thanh ngoài

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Khởi tạo toàn bộ Design System trong Phase 0.
