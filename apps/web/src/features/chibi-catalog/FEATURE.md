# Tên Chức Năng: Kho Nhân Vật Chibi Độc Bản (`chibi-catalog`)
- **Trạng thái:** `IN_PROGRESS` (2/3 nhân vật Starter đã hoàn thiện)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Lưu trữ hồ sơ nhân vật Chibi vẽ tay chuẩn họa sĩ anime/manhwa theo quy trình **xong dứt điểm từng bé một**, bao gồm bộ sprite tách nền cho 7 biểu cảm + chớp mắt, 2 bộ trang phục thay thế, 4 phụ kiện riêng, 4 động tác độc quyền và Dạng Thức Tỉnh 2D Max Level.

## 2. Thành phần & File liên quan
- `apps/web/src/features/chibi-catalog/index.ts` & `utils.ts`
- `apps/web/src/features/chibi-catalog/components/ChibiDetailView.tsx` (View dùng chung cho mọi bé qua route động `/chibi/[id]`)
- `apps/web/src/features/chibi-catalog/mochiBerry.ts` (Bé #1: Mochi Berry — Sugar Café)
- `apps/web/src/features/chibi-catalog/lunaNoctis.ts` (Bé #2: Luna Noctis — Arcana Club)
- Assets: `apps/web/public/chibis/{mochi-berry,luna-noctis}/**/*.png`
- Trang chi tiết động: `apps/web/src/app/chibi/[id]/page.tsx`

## 3. Đang làm tới đâu? (Checklist)
- [x] Bé #1: Mochi Berry (Sugar Café, 2 bộ trang phục x 8 biểu cảm + Dạng Thức Tỉnh 2D Anime + 4 động tác độc quyền + 4 phụ kiện)
- [x] Bé #2: Luna Noctis (Arcana Club, 2 bộ trang phục `academy`/`lounge` x 8 biểu cảm + Dạng Thức Tỉnh 2D Manhwa + 4 động tác độc quyền + 4 phụ kiện)
- [ ] Bé #3: Nhân vật Phân hệ Lofi Focus Squad (đợi duyệt mẫu concept)

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-02`: Tạo hồ sơ & 16 sprite RGBA trong suốt cho Bé #1 Mochi Berry.
- `2026-12-02`: Bổ sung Dạng Thức Tỉnh 2D Anime (`awakened-2d.png`) và 4 động tác độc quyền cho Mochi Berry.
- `2026-12-03`: Hoàn thiện Bé #2 Luna Noctis (hệ màu Pearl Ivory/Lilac/Gold & da trắng hồng Hàn Quốc), ghép 16 sprite Chibi + 2D Manhwa, tái cấu trúc route động `/chibi/[id]` và `ChibiDetailView`.
