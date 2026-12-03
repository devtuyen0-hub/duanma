# Tên Chức Năng: Tủ Đồ 4 Khe Phối Đồ Đa Tầng (`wardrobe`)
- **Trạng thái:** `DONE` (4 khe: Trang phục, Đội đầu, Kính mắt, Cầm tay/Cánh sau lưng; dùng chung cho mọi Chibi)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Cung cấp giao diện Tủ Đồ 4 khe dùng chung (`WardrobePanel`) tự động ghép phụ kiện riêng của từng bé với kho phụ kiện chung `UNIVERSAL_ACCESSORIES` (Mũ nồi ruy băng, Tai nghe Lofi, Vòng hào quang Lv.10, Vương miện Lv.20, Cánh sao thiên thần Lv.30).

## 2. Thành phần & File liên quan
- `apps/web/src/features/wardrobe/components/WardrobePanel.tsx`
- `packages/shared/src/index.ts` (`UNIVERSAL_ACCESSORIES`, `EquippedWardrobe`)
- Render WebGL: `packages/chibi-engine/src/SpriteChibiRig.ts` (`drawHeadwear`, `drawEyewear`, `drawHandheld`, `drawBackWings`)

## 3. Đang làm tới đâu? (Checklist)
- [x] Mở rộng lên 4 khe mặc/tháo rời trên `SpriteChibiRig`
- [x] Khóa theo mốc Hảo Cảm Lv.10 / Lv.20 / Lv.30 và tự mở khóa khi đạt cấp
- [x] Lưu trang phục đang mặc của từng bé và đồng bộ ra Cửa Sổ Desktop nổi

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-03`: Hoàn thiện hệ thống Tủ Đồ 4 khe & phụ kiện chung trong Phase 3.
