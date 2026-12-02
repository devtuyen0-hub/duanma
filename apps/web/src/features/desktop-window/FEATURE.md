# Tên Chức Năng: Cửa Sổ Desktop Nổi & Thức Tỉnh 2D (`desktop-window`)
- **Trạng thái:** `DONE` (Hỗ trợ Document Picture-in-Picture + Popup fallback cho Bé #1)
- **Cập nhật lần cuối:** 2026-12-02

## 1. Chức năng này làm gì?
Cho phép người chơi khi cày Hảo Cảm đạt cấp tối đa (Lv.50 — miễn phí hoàn toàn) mở khóa **Dạng Thức Tỉnh 2D Anime** có hoạt ảnh đung đưa kiểu Live2D và thả bé ra một **cửa sổ nổi luôn nằm trên màn hình Desktop** (`Document Picture-in-Picture API` hoặc cửa sổ popup `/desktop-window/[id]`).

## 2. Thành phần & File liên quan
- Helper mở cửa sổ nổi: `apps/web/src/features/desktop-window/openDesktopWindow.ts`
- Route cửa sổ nổi cho Bé #1: `apps/web/src/app/desktop-window/mochi-berry/page.tsx`
- Engine: `packages/chibi-engine/src/SpriteChibiRig.ts` (`setAwakenedForm`, `deformMesh`)

## 3. Đang làm tới đâu? (Checklist)
- [x] `openFloatingDesktopWindow` dùng `documentPictureInPicture.requestWindow` + iframe độc lập (tránh mất WebGL context) & fallback `window.open`
- [x] Trang `/desktop-window/mochi-berry` gọn nhẹ hiển thị Dạng 2D Thức Tỉnh + chuyển Chibi/2D + kích hoạt động tác độc quyền ngay trên cửa sổ nổi
- [ ] Phase 5: Lưu trạng thái mở khóa cấp 50 thật từ Supabase DB (hiện đang có nút test cày cấp trên UI)

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo module `desktop-window` và route `/desktop-window/mochi-berry` trong Phase 2.
