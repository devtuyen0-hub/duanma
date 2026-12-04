# Changelog — MochiMate

Mọi thay đổi lớn (thêm chức năng, sửa kiến trúc, xóa module) đều được ghi nhận tại đây cùng với `FEATURE.md` của module tương ứng.

## [0.1.0-phase0] - 2026-12-02
### Added
- Khởi tạo monorepo `mochimate` (`pnpm` + `Turborepo`) trên nhánh `feat/phase-0-setup`.
- Thiết lập Git cục bộ cô lập cho `devtuyen0-hub/duanma` và GitHub Actions CI.
- Thiết lập hệ thống Living Docs (`docs/ARCHITECTURE.md`, `docs/PROGRESS.md`, `docs/DATABASE.md`, `scripts/check-docs.mjs`).
- Xây dựng Design System (`SquishyButton`, `PastelCard`, `CuteModal`, Web Audio `playCuteBoop`) và kiểm thử build + runtime thành công.

## [0.2.0-phase1] - 2026-12-02
### Added
- Xây dựng lõi `@mochimate/chibi-engine` (PixiJS v8): `ChibiRig`, `SpringBone`, `SquashStretch`, `ParticleEmitter`.
- Xây dựng hệ thống Mặt Độc Bản & 7 Biểu Cảm (`FaceComposer`, `EyeRig`, `MouthRig`, `CheekDeformer`, `TearAndSweatFX`, `EmotionManager`, `PersonalityMatrix`).
- Xây dựng sân khấu `ChibiStageCanvas` và trang thử nghiệm `/dev/engine-lab` kèm bộ unit tests cho engine.
- Nâng cấp hệ thống mặt & nhân vật sang phong cách truyện tranh anime chi tiết (mắt đa tầng có mi cong, mũi anime, miệng có răng/lưỡi/môi, má hồng mềm và tóc cel-shading — thay thế hoàn toàn nét gạch emoticon).

## [0.3.0-phase2-chibi1] - 2026-12-02
### Added
- Chuyển chuẩn mỹ thuật nhân vật sang minh họa Anime 2D chuẩn họa sĩ + pipeline tách nền RGBA trong suốt (`scripts/extract-chibi-sprite.mjs`, `scripts/composite-outfit-faces.mjs`).
- Nâng cấp `@mochimate/chibi-engine` thêm `SpriteChibiRig` & `mountSpriteChibiStage` hỗ trợ 60fps thở, nháy mắt tự nhiên, `SpringBone`, `SquashStretch`, và thay trang phục/phụ kiện rời.
- Hoàn thiện **Bé #1: Mochi Berry** (Phân hệ Sugar Café) với 2 bộ đồ (`Váy Tiệm Bánh` & `Áo Hoodie Thỏ Kem`) x 8 biểu cảm vẽ tay + 4 phụ kiện mắt/cầm tay tại `/chibi/mochi-berry` và hiển thị trực tiếp trên Trang chủ `/`.

### Fixed
- Sửa lỗi runtime `removeChild` trên React 19 StrictMode (`next dev`) tại `ArtistChibiStage`, `ChibiStageCanvas`, `SpriteStageController` và `StageController` bằng cách tách node mount của PixiJS ra khỏi VDOM children và thêm `AbortSignal` cleanup.

## [0.3.1-phase2-live2d-awakening] - 2026-12-02
### Added
- Nâng cấp `SpriteChibiRig` dùng lưới biến dạng mềm `MeshPlane` (Live2D-style sway cho tai/tóc/váy) và `ActionChoreographer` (5 hành động chung + tự động diễn ngẫu nhiên).
- Bổ sung 4 động tác độc quyền và **Dạng Thức Tỉnh 2D Anime Max Level** (`awakened-2d.png`) cho Bé #1 Mochi Berry (cày cấp mở miễn phí).
- Xây dựng tính năng **Cửa Sổ Desktop Nổi** (`features/desktop-window`, `/desktop-window/mochi-berry`) dùng `Document Picture-in-Picture API` kèm fallback Popup.

### Fixed & Optimized
- Tối ưu hóa chuyển động chống khựng (`SpriteChibiRig`, `SquashStretch`, `SpriteStageController`): bỏ reset vị trí tức thời khi thả kéo, thêm exponential blending cho `ActionPoseFrame`/con trỏ chuột, làm mượt `dt` jitter và giảm re-render React khi PixiJS chạy 60fps.

## [0.4.0-phase2-chibi2] - 2026-12-03
### Added
- Hoàn thiện **Bé #2: Luna Noctis** (Phân hệ Arcana Club, tính cách `tsundere`, rarity `SSR`) theo chuẩn Manhwa 2D & Chibi cel-shaded da trắng hồng Hàn Quốc đã được duyệt:
  - 2 bộ trang phục rời (`academy` Pearl Ivory/Gold & `lounge` Lilac Cardigan) x 8 biểu cảm tách nền RGBA trong suốt.
  - Dạng Thức Tỉnh 2D Manhwa (`awakened-2d.png`) và 4 động tác độc quyền (`starlight_cast`, `astrolabe_spin`, `tsun_hmph`, `awakened_eclipse_waltz`) trong `ActionChoreographer`.
- Xây dựng hệ thống duyệt **Bộ Sưu Tập Tách Riêng Phân Hệ** (`/collections` & `/collections/[series]`) không nhồi nhét nhiều nhân vật chung một màn hình.
- Tái cấu trúc trang chi tiết & cửa sổ Desktop nổi sang route động dùng chung (`/chibi/[id]` & `/desktop-window/[id]`, `ChibiDetailView`, `DesktopCompanionView`), loại bỏ lặp code.

## [0.5.0-phase3-4-framework] - 2026-12-03
### Added
- **Khung Animation & Phụ Kiện Dùng Chung (`@mochimate/shared` & `@mochimate/chibi-engine`):**
  - Thêm 6 động tác chung mới cho mọi Chibi (`stretch_yawn`, `shy_fidget`, `cheer_jump`, `study_focus`, `eat_nom`, `dislike_grimace`) trong `ActionChoreographer`.
  - Mở rộng `WardrobePanel` & `SpriteChibiRig` lên 4 khe mặc đồ rời (`outfit`, `headwear`, `eyewear`, `handheld/wings`) kèm kho `UNIVERSAL_ACCESSORIES` mở khóa theo mốc Lv.10/20/30.
- **Hệ Thống Quà Tặng Vector, Kéo–Đút–Nhai & Hảo Cảm (`gifts-and-bond`, `companion-state`):**
  - 10 vật phẩm thiết kế bằng SVG pastel (`GiftVectorIcon`), hỗ trợ kéo thả trực tiếp lên sân khấu PixiJS (`onFeedDrop` + `setFeedHover`) hoặc bấm đút, đánh giá Món Tủ `x2 EXP` / Không thích `x0.5 EXP`, Sổ Nhật Ký Kỷ Niệm, Cửa Hàng Xu và Túi Quà Ngày.
- **Phòng Lofi 2.5D (`/room`) & Máy Hộp Mù (`/gacha`):**
  - Đổi qua lại các bé Chibi đã có trong phòng, 4 chủ đề ngày/đêm/mưa, đồng hồ Pomodoro thưởng Xu + EXP, trình trộn âm thanh Web Audio và Gacha Blind Box thử nghiệm.

## [0.5.1-multilayer-and-2d-fix] - 2026-12-03
### Added & Fixed
- **Nâng cấp Animation Nhiều Lớp (`Multi-Layer Rigging`):**
  - Thêm `scripts/build-character-layers.mjs` tách lớp mềm RGBA (`body.png`, `crown.png`, `floating_prop.png` và `heads/*.png`) cho cả Chibi lẫn Dạng 2D Thức Tỉnh của Mochi Berry & Luna Noctis.
  - Nâng cấp `SpriteChibiRig` (kèm `AccessoryDrawer`) với 3 lò xo vật lý độc lập (`swaySpring`, `headTiltSpring`, `crownSpring`), cổ nghiêng đầu theo chuột, tai/mũ nảy trễ và vật thể phép thuật bay lơ lửng độc lập.
- **Sửa lỗi cửa sổ đen 2D / Desktop PiP:**
  - Cập nhật `openFloatingDesktopWindow` render trực tiếp Canvas 2D đa lớp trong `Document Picture-in-Picture` (thay cho `<iframe src>` trên `about:blank` hay bị đen khung trên Chrome Windows), giữ nút mở Popup WebGL rời và sửa ẩn/hiện phụ kiện Chibi khi mở thẳng Dạng 2D.

## [0.6.0-shimeji-desktop] - 2026-12-04
### Added
- **Ứng Dụng Desktop Shimeji Thật Trên Windows (`@mochimate/desktop`):**
  - App Electron (`apps/desktop`) với cửa sổ phủ toàn màn hình làm việc (`workArea`) **trong suốt, không viền, luôn nổi (`screen-saver`) và tự xuyên chuột (`setIgnoreMouseEvents(true, { forward: true })`)** ở vùng trống.
  - Hỗ trợ thả nhiều bé cùng lúc (`Mochi Berry` & `Luna Noctis`), đi dạo trên thanh Taskbar Windows, leo cạnh màn hình, ngồi nghỉ, ngủ `Zzz`, cầm kéo & quăng nảy theo trọng lực, menu chuột phải trên bé và `System Tray`.
- **Shimeji AI & Physics Dùng Chung (`@mochimate/chibi-engine`) & Sân Tập Web (`/shimeji`):**
  - Tạo `ShimejiPetAgent` & `CanvasShimejiRenderer` trong `packages/chibi-engine` (kèm unit test) và trang `/shimeji` kèm cầu nối HTTP cục bộ (`127.0.0.1:47831`) để gọi bé từ Web ra Desktop.
  - Đưa `CHIBI_CATALOG` dùng chung lên `@mochimate/shared` (`packages/shared/src/catalog.ts`) tránh lặp dữ liệu giữa Web và Desktop.

## [0.7.0-mailbox-quests-viral] - 2026-12-04
### Added
- **Nâng cấp Shimeji Tương Tác Xã Hội & Phụ Kiện 4 Khe:**
  - `ShimejiPetAgent.stepSocialAwareness` giúp Mochi Berry & Luna Noctis gặp nhau trên thanh Taskbar tự quay mặt chào nhau, kèm câu thoại theo tính cách và vẽ đồng bộ phụ kiện 4 khe trong `CanvasShimejiRenderer`.
- **Hòm Thư, Giftcode, Nhiệm Vụ Ngày & Blueprint DB (`/mailbox`, `prisma/schema.prisma`):**
  - Hệ thống Hòm Thư chống nhận trùng 2 lần (`claimMailAttachmentsPure`), đổi Giftcode (`MOCHIMATE2026`, `LUNANOCTIS`, `SHIMEJIFREE`), Nhiệm vụ ngày tự động đếm từ thao tác xoa đầu / đút quà / Pomodoro và Sổ cái `CreditLedger`.
- **Thanh Điều Hướng Toàn Cục (`AppTopNav`) & Xuất Thẻ 9:16 (`/share`):**
  - Thanh điều hướng thống nhất (tự ẩn ở `/desktop-window/[id]`) và trình tạo ảnh khoe 1080×1920 chuẩn TikTok/Reels.

## [0.8.0-phase5-6-stationery-fe] - 2026-12-04
### Added & Changed
- **Tái Thiết Kế Giao Diện Frontend "Neutral + Cozy Stationery Signature":**
  - Chuyển nền sang Warm Oat Paper (`#FAF7F2`) kết hợp dot-grid 24px dịu mắt, chữ Cocoa Ink (`#2A2529`) chuẩn WCAG và nhấn màu Berry Coral (`#C93B6B`) / Matcha Mint (`#257A63`) có tiết chế.
  - Tạo biểu trưng `MochiSeal`, cập nhật `PastelCard`, `SquishyButton`, `CuteModal`, `AppTopNav` (`aria-current="page"`) và bộ CSS `.mochi-table-wrapper` responsive stacked cards (`@container (width < 600px)` + `forced-colors`).
- **Backend Thực Tế Phase 5 & Phase 6 (`/api/*`, `/support`, `/admin`):**
  - Auth session cookie `HttpOnly` HMAC + adapter Supabase Auth (`/api/auth`) phân quyền `USER` / `ADMIN` + `.env.example`.
  - Tạo đơn VietQR `MC-YYYYMMDD-XXXX` (`/api/orders`), Webhook PayOS xác thực HMAC-SHA256 + chống trùng `gatewayRef` (`/api/webhooks/payos`), đồng bộ Hòm thư Server (`/api/mailbox/sync`), Support Ticket (`/api/support`) và Backoffice `/admin` (Duyệt tay đơn, Phát lại vào Hòm thư, Gửi Quà Đền Bù, Quản trị Giftcode, `AdminAuditLog`).
