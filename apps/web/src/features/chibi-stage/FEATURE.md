# Tên Chức Năng: Sân Khấu Chibi WebGL (`chibi-stage`)
- **Trạng thái:** `DONE` (Hỗ trợ cả Artist Sprite Rig lẫn Lab Rig)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Mount sân khấu PixiJS v8 lên React DOM cho cả nhân vật Chibi vẽ tay tách nền (`ArtistChibiStage` + `SpriteChibiRig`) và bản test khung xương (`ChibiStageCanvas`), hỗ trợ xoa đầu, véo má, kéo nhấc lên, kéo thả quà đút ăn (Drag-to-Feed), nền trong suốt cho `/room` và thay trang phục/phụ kiện 4 khe ngay lập tức.

## 2. Thành phần & File liên quan
- `apps/web/src/features/chibi-stage/components/ArtistChibiStage.tsx`
- `apps/web/src/features/chibi-stage/components/ChibiStageCanvas.tsx`
- `apps/web/src/app/chibi/[id]/page.tsx`, `apps/web/src/app/room/page.tsx`
- `apps/web/src/app/dev/engine-lab/page.tsx`

## 3. Đang làm tới đâu? (Checklist)
- [x] Khởi tạo PixiJS v8 Canvas hỗ trợ retina & `touch-action: none`
- [x] Vùng tương tác phân tầng: Xoa đầu, Véo má, Chọc má phồng giận, Kéo thả thân
- [x] `ArtistChibiStage` chạy sprite vẽ tay 60fps + thay đồ & phụ kiện rời
- [x] Gắn trực tiếp Bé #1 Mochi Berry lên Trang chủ (Zero-login) & `/chibi/mochi-berry`

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo `ChibiStageCanvas` và `/dev/engine-lab` trong Phase 1.
- `2026-12-02`: Thêm `ArtistChibiStage` hỗ trợ sprite anime họa sĩ & thay trang phục cho Phase 2 Bé #1.
- `2026-12-02`: Sửa lỗi `NotFoundError: removeChild` trong React 19 StrictMode bằng cách tách `<div ref={hostRef} />` rỗng khỏi overlay loading và hỗ trợ `AbortSignal` khi mount/unmount PixiJS.
- `2026-12-03`: Bổ sung `onFeedDrop`, `pendingGiftReaction`, hiệu ứng há miệng chờ đồ ăn khi kéo quà qua sân khấu (`setFeedHover`), và chế độ nền trong suốt `transparentStage` cho Phòng Lofi `/room`.
