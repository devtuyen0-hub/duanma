# Tên Chức Năng: Chế Độ Shimeji Đi Trên Màn Hình Desktop (`shimeji`)
- **Trạng thái:** `DONE` (Hỗ trợ cả Electron Transparent Overlay trên Windows lẫn Web Shimeji Playground `/shimeji`)
- **Cập nhật lần cuối:** 2026-12-04

## 1. Chức năng này làm gì?
Hiện thực cơ chế bạn đồng hành giống **Shimeji** đích thực trên Windows:
- **App Electron trong suốt (`apps/desktop`):** Tạo lớp phủ `BrowserWindow` trong suốt, không viền, luôn nổi (`screen-saver`), tự động xuyên chuột (`setIgnoreMouseEvents(true, { forward: true })`) ở vùng trống và bắt chuột khi chạm vào Chibi để cầm kéo ném có trọng lực/độ nảy, leo cạnh màn hình, đi bộ dọc thanh Taskbar Windows, ngủ `Zzz`, đổi 2D/trang phục qua khay hệ thống (`Tray`) hoặc menu chuột phải.
- **Sân chơi Shimeji trên Web (`/shimeji`) & Cầu nối HTTP cục bộ (`127.0.0.1:47831`):** Cho phép thử nghiệm vật lý Shimeji ngay trên trình duyệt và bấm nút thả nhân vật từ Web thẳng lên màn hình Windows Desktop thật.

## 2. Thành phần & File liên quan
- Engine AI & Vật lý dùng chung: `packages/chibi-engine/src/shimeji/ShimejiPetAgent.ts` & `CanvasShimejiRenderer.ts`
- App Desktop Electron: `apps/desktop/src/{main,preload,renderer}.ts`
- Trang Web & Bridge: `apps/web/src/app/shimeji/page.tsx` & `apps/web/src/features/shimeji/desktopBridge.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] Máy trạng thái AI Shimeji (`walk`, `sit`, `sleep`, `climb`, `fall`, `drag`, `happy`) + vật lý ném & nảy tường/sàn
- [x] Electron Transparent Click-Through Overlay (`apps/desktop`) chạy offline từ asset đa lớp chung
- [x] Menu chuột phải trên bé + System Tray + Cầu nối gọi bé từ Web (`127.0.0.1:47831`)
- [x] Trang `/shimeji` thử nghiệm trực tiếp trên trình duyệt

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-04`: Ra mắt hệ thống Shimeji Desktop Companion (`@mochimate/desktop` + `/shimeji` + `ShimejiPetAgent`).
