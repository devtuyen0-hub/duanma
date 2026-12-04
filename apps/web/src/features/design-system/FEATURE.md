# Tên Chức Năng: Design System & Shell (`design-system`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 0 + Stationery Signature Redesign)
- **Cập nhật lần cuối:** 2026-12-04

## 1. Chức năng này làm gì?
Cung cấp ngôn ngữ thiết kế **MochiMate Stationery Signature** (trung tính ấm áp trên nền Warm Oat Paper `#FAF7F2`, lưới dot-grid 24px, chữ Cocoa Ink `#2A2529` chuẩn WCAG, nhấn Berry Coral `#C93B6B` & Matcha Mint `#257A63` vừa phải), logo hình học `MochiSeal`, các component `SquishyButton`, `PastelCard`, `CuteModal`, `AppTopNav` (`aria-current="page"`), bảng dữ liệu responsive `.mochi-table-wrapper`, và Web Audio `sound.ts`.

## 2. Thành phần & File liên quan
- `apps/web/src/app/globals.css`
- `apps/web/src/features/design-system/sound.ts`
- `apps/web/src/features/design-system/components/MochiSeal.tsx`
- `apps/web/src/features/design-system/components/AppTopNav.tsx`
- `apps/web/src/features/design-system/components/SquishyButton.tsx`
- `apps/web/src/features/design-system/components/PastelCard.tsx`
- `apps/web/src/features/design-system/components/CuteModal.tsx`

## 3. Đang làm tới đâu? (Checklist)
- [x] Hệ màu Neutral Oat Stationery + MochiSeal Signature & contrast WCAG
- [x] `SquishyButton`, `PastelCard`, `CuteModal` & `AppTopNav` đồng bộ điều hướng `/support`, `/admin`
- [x] Bảng responsive `@container (width < 600px)` + `forced-colors` + `prefers-reduced-motion`
- [x] Web Audio `playCuteBoop` không phụ thuộc file âm thanh ngoài

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Khởi tạo toàn bộ Design System trong Phase 0.
- `2026-12-04`: Tái thiết kế sang phong cách Stationery Trung Tính + Dấu Ấn MochiSeal, nâng cấp tương phản và chuẩn bảng responsive.
