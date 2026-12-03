# Tên Chức Năng: Chibi Engine Core (`@mochimate/chibi-engine`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 1 + mở rộng Phase 2)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Động cơ WebGL (PixiJS v8) chạy 60fps lắp ráp từng bé Chibi tách lớp, tính vật lý lò xo (`SpringBone`), co giãn (`SquashStretch`), khuôn mặt độc bản (`FaceComposer`, `EyeRig`, `MouthRig`, `CheekDeformer`, `TearAndSweatFX`) và bộ não cảm xúc 7 trạng thái (`EmotionManager`, `PersonalityMatrix`, `InteractionDetector`).

## 2. Thành phần & File liên quan
- `packages/chibi-engine/src/SpriteChibiRig.ts` & `SpriteStageController.ts`
- `packages/chibi-engine/src/choreography/ActionChoreographer.ts`
- `packages/chibi-engine/src/ChibiRig.ts` & `StageController.ts`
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
- [x] `SpriteChibiRig` & `mountSpriteChibiStage` (hỗ trợ sprite vẽ tay đa biểu cảm, nháy mắt tự nhiên, phụ kiện & thay trang phục)

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo khung package trong Phase 0.
- `2026-12-02`: Hoàn thiện toàn bộ lõi Engine vật lý, khuôn mặt độc bản, 7 biểu cảm & unit tests trong Phase 1.
- `2026-12-02`: Nâng cấp `EyeRig`, `MouthRig`, `FaceComposer` và `ChibiRig` sang phong cách truyện tranh anime chi tiết (mắt đa tầng, lông mi cong, mũi & bóng mũi, răng/lưỡi, tóc bóng cel-shading — bỏ kiểu nét gạch emoticon).
- `2026-12-02`: Bổ sung `SpriteChibiRig` & `SpriteStageController` cho pipeline Chibi vẽ tay chuẩn họa sĩ anime + khe mặc đồ rời.
- `2026-12-02`: Nâng cấp `SpriteChibiRig` dùng lưới biến dạng mềm `MeshPlane` (Live2D sway), thêm `ActionChoreographer` (5 hành động chung + động tác độc quyền từng bé + tự động diễn), và hỗ trợ Dạng Thức Tỉnh 2D Max Level.
- `2026-12-02`: Tối ưu hóa chống khựng: bỏ snap vị trí khi thả kéo (`handlePointerUp`), nội suy mượt mọi trục animation/nhìn theo chuột theo exponential damping, làm mượt `dt` jitter và giảm tần suất đẩy state lên React xuống 2Hz/on-change.
- `2026-12-03`: Bổ sung 4 động tác độc quyền cho Bé #2 Luna Noctis (`starlight_cast`, `astrolabe_spin`, `tsun_hmph`, `awakened_eclipse_waltz`) trong `ActionChoreographer` kèm unit test.
- `2026-12-03`: Mở rộng khung dùng chung cho mọi bé Chibi: 6 động tác chung mới (`stretch_yawn`, `shy_fidget`, `cheer_jump`, `study_focus`, `eat_nom`, `dislike_grimace`), 4 khe phụ kiện gồm `headwear` & cánh sau lưng (`starlight-wings`), cùng `setFeedHover`/`playGiftReaction`.
- `2026-12-03`: Sửa lỗi hiển thị `MeshPlane` trong `SpriteChibiRig.syncTexture`: gán rõ `geometry.width` và `geometry.height` trước khi gọi `geometry.build({})` (tránh bị giữ kích thước `0x0` từ `Texture.EMPTY`).
- `2026-12-03`: Nâng cấp `SpriteChibiRig` lên hệ thống **Multi-Layer Live2D** (tách lớp `body`, `head`, `crown`, `floating_prop` qua `scripts/build-character-layers.mjs` với 3 lò xo độc lập: `swaySpring`, `headTiltSpring`, `crownSpring` + quỹ đạo vật thể bay & vòng hào quang 2D).
- `2026-12-04`: Thêm `ShimejiPetAgent` & `CanvasShimejiRenderer` (`walk`, `sit`, `sleep`, `climb`, `drag-and-throw` có trọng lực và nảy sàn/tường) dùng chung cho app Desktop Electron (`@mochimate/desktop`) và `/shimeji`.
