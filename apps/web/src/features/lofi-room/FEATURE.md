# Tên Chức Năng: Phòng Lofi 2.5D, Pomodoro & Trình Trộn Âm Thanh (`lofi-room`)
- **Trạng thái:** `DONE` (Hoạt động với mọi Chibi đã ra mắt tại `/room` & Gacha Hộp Mù tại `/gacha`)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Tạo không gian học & làm việc chung (`/room`) nơi người dùng đổi qua lại các bé Chibi đã mở, chọn 4 bầu không khí phòng (Sáng/Hoàng hôn/Đêm tinh tú/Mưa Lofi), bật đồng hồ Pomodoro kiếm Xu + EXP Hảo Cảm, và trộn âm thanh Mưa / Nhạc Lofi ấm bằng Web Audio API.

## 2. Thành phần & File liên quan
- `apps/web/src/app/room/page.tsx`
- `apps/web/src/features/lofi-room/ambientAudio.ts`
- `apps/web/src/app/gacha/page.tsx` (Máy Mở Hộp Mù Blind Box)

## 3. Đang làm tới đâu? (Checklist)
- [x] Đổi bạn đồng hành trực tiếp trong phòng từ `CHIBI_CATALOG`
- [x] Đồng hồ Pomodoro thưởng +120 Xu & +45 Hảo Cảm (có chế độ test 10s) + animation `study_focus` & `cheer_jump`
- [x] Trình trộn âm thanh Web Audio không phụ thuộc file ngoài + Hộp Mù `/gacha`

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-03`: Xây dựng `/room` & `/gacha` trong Phase 4 khung dùng chung cho toàn bộ các bé Chibi.
