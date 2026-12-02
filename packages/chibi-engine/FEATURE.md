# Tên Chức Năng: Chibi Engine Core (`@mochimate/chibi-engine`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 1)
- **Cập nhật lần cuối:** 2026-12-02

## 1. Chức năng này làm gì?
Động cơ WebGL (PixiJS v8) chạy 60fps lắp ráp từng bé Chibi tách lớp, tính vật lý lò xo (`SpringBone`), co giãn (`SquashStretch`), khuôn mặt độc bản (`FaceComposer`, `EyeRig`, `MouthRig`, `CheekDeformer`, `TearAndSweatFX`) và bộ não cảm xúc 7 trạng thái (`EmotionManager`, `PersonalityMatrix`, `InteractionDetector`).

## 2. Thành phần & File liên quan
- `packages/chibi-engine/src/ChibiRig.ts`
- `packages/chibi-engine/src/physics/SpringBone.ts` & `SquashStretch.ts`
- `packages/chibi-engine/src/face/FaceComposer.ts`, `EyeRig.ts`, `MouthRig.ts`, `CheekDeformer.ts`, `TearAndSweatFX.ts`
- `packages/chibi-engine/src/emotion/EmotionManager.ts`, `PersonalityMatrix.ts`, `InteractionDetector.ts`
- `packages/chibi-engine/src/fx/ParticleEmitter.ts`
- Unit tests: `packages/chibi-engine/tests/engine.test.mjs`

## 3. Đang làm tới đâu? (Checklist)
- [x] Khởi tạo package `@mochimate/chibi-engine` và liên kết `pixi.js`
- [x] `ChibiRig`, `SpringBone`, `SquashStretch`, `ParticleEmitter`
- [x] `FaceComposer`, `EyeRig`, `MouthRig`, `CheekDeformer`, `TearAndSweatFX`
- [x] `EmotionManager`, `PersonalityMatrix`, `InteractionDetector` + Unit Tests

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo khung package trong Phase 0.
- `2026-12-02`: Hoàn thiện toàn bộ lõi Engine vật lý, khuôn mặt độc bản, 7 biểu cảm & unit tests trong Phase 1.
- `2026-12-02`: Nâng cấp `EyeRig`, `MouthRig`, `FaceComposer` và `ChibiRig` sang phong cách truyện tranh anime chi tiết (mắt đa tầng, lông mi cong, mũi & bóng mũi, răng/lưỡi, tóc bóng cel-shading — bỏ kiểu nét gạch emoticon).
