# Tên Chức Năng: Cửa Sổ Desktop Nổi & Thức Tỉnh 2D (`desktop-window`)
- **Trạng thái:** `DONE` (Hỗ trợ Document Picture-in-Picture + Popup fallback cho mọi Chibi qua route động)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Cho phép người chơi khi cày Hảo Cảm đạt cấp tối đa (Lv.50 — miễn phí hoàn toàn) mở khóa **Dạng Thức Tỉnh 2D Anime** có hoạt ảnh đung đưa kiểu Live2D và thả bé ra một **cửa sổ nổi luôn nằm trên màn hình Desktop** (`Document Picture-in-Picture API` hoặc cửa sổ popup `/desktop-window/[id]`).

## 2. Thành phần & File liên quan
- Helper mở cửa sổ nổi: `apps/web/src/features/desktop-window/openDesktopWindow.ts`
- Component dùng chung: `apps/web/src/features/desktop-window/components/DesktopCompanionView.tsx`
- Route cửa sổ nổi động: `apps/web/src/app/desktop-window/[id]/page.tsx`
- Engine: `packages/chibi-engine/src/SpriteChibiRig.ts` (`setAwakenedForm`, `deformMesh`)

## 3. Đang làm tới đâu? (Checklist)
- [x] `openFloatingDesktopWindow` dùng `documentPictureInPicture.requestWindow` + iframe độc lập (tránh mất WebGL context) & fallback `window.open`
- [x] Route động `/desktop-window/[id]` + `DesktopCompanionView` hỗ trợ cả Mochi Berry, Luna Noctis và các bé sau này
- [ ] Phase 5: Lưu trạng thái mở khóa cấp 50 thật từ Supabase DB (hiện đang có nút test cày cấp trên UI)

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo module `desktop-window` và route `/desktop-window/mochi-berry` trong Phase 2.
- `2026-12-03`: Tham số hóa thành `DesktopCompanionView` + route động `/desktop-window/[id]`, hỗ trợ Luna Noctis và mọi bé Chibi trong catalog.
- `2026-12-03`: Sửa triệt để lỗi cửa sổ đen ở `Document Picture-in-Picture`: render Canvas 2D nhiều lớp trực tiếp trong `pipWin` bằng URL tuyệt đối (loại bỏ `<iframe src="...">` trên `about:blank`), kèm nút chuyển popup rời.
