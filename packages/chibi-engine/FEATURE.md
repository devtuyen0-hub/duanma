# Tên Chức Năng: Chibi Engine Core (`@mochimate/chibi-engine`)
- **Trạng thái:** `PLANNED` (0% — mới dựng khung package ở Phase 0)
- **Cập nhật lần cuối:** 2026-12-02

## 1. Chức năng này làm gì?
Động cơ WebGL (PixiJS) chạy 60fps để lắp ráp từng bé Chibi tách lớp, tính vật lý lò xo (`SpringBone`), co giãn (`SquashStretch`), khuôn mặt độc bản (`FaceComposer`, `EyeRig`, `MouthRig`, `CheekDeformer`) và 6+ biểu cảm đốn tim.

## 2. Thành phần & File liên quan
- Package: `packages/chibi-engine/src/index.ts`
- Shared types: `packages/shared/src/index.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] Khởi tạo package `@mochimate/chibi-engine` và liên kết `pixi.js`
- [ ] Phase 1: `ChibiRig`, `SpringBone`, `SquashStretch`
- [ ] Phase 1: `FaceComposer`, `EyeRig`, `MouthRig`, `CheekDeformer`, `TearAndSweatFX`
- [ ] Phase 1: `EmotionManager` & `InteractionDetector`

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo khung package trong Phase 0.
