# Tên Chức Năng: Trạng Thái Đồng Hành & Túi Đồ Cục Bộ (`companion-state`)
- **Trạng thái:** `DONE` (Lưu Xu, Túi Quà, Hảo Cảm Lv.1-50, Tủ Đồ 4 Khe & Nhật Ký qua `localStorage` sẵn sàng đồng bộ Supabase Phase 5)
- **Cập nhật lần cuối:** 2026-12-03

## 1. Chức năng này làm gì?
Quản lý trạng thái dùng chung trên toàn app (`useCompanionStore`): số dư Xu, số lượng quà tặng, điểm Hảo Cảm (`bondXp`) và mốc cấp 1–50 cho từng bé Chibi, bộ trang phục/phụ kiện đang mặc và Sổ Nhật Ký Kỷ Niệm.

## 2. Thành phần & File liên quan
- `apps/web/src/features/companion-state/useCompanionStore.ts`
- Hàm logic thuần dùng chung: `packages/shared/src/gifts.ts` (`evaluateGiftForChibi`, `computeBondProgress`)

## 3. Đang làm tới đâu? (Checklist)
- [x] Lưu và đồng bộ phản ứng real-time bằng `useSyncExternalStore` + `localStorage`
- [x] Hỗ trợ `feedGiftToChibi`, `buyGiftWithCoins`, `claimDailySupplyBox`, `rewardPomodoroSession`, `rollBlindBoxGacha`
- [ ] Phase 5: Đồng bộ Transaction lên Supabase Postgres khi bật Auth

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-03`: Tạo store dùng chung cho Phase 3 & Phase 4 trên mọi Chibi.
