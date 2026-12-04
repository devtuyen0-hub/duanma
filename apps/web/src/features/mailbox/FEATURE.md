# Tên Chức Năng: Hòm Thư, Giftcode, Nhiệm Vụ Ngày & Sổ Cái (`mailbox`)
- **Trạng thái:** `DONE` (Hòm thư chống nhận trùng 2 lần, 3 Giftcode mẫu, 3 Nhiệm vụ ngày tự động đếm và CreditLedger)
- **Cập nhật lần cuối:** 2026-12-04

## 1. Chức năng này làm gì?
Hoàn thiện vòng lặp phần thưởng của người chơi:
- **Hòm Thư (`/mailbox`):** Nhận quà chào mừng, quà Giftcode với cơ chế idempotent (`claimed` flag, chống bấm đúp).
- **Nhiệm Vụ Ngày (`DAILY_QUESTS`):** Tự động ghi nhận tiến độ khi xoa đầu bé, đút quà hoặc hoàn thành Pomodoro.
- **Sổ Cái (`CreditLedger`) & Blueprint Prisma (`prisma/schema.prisma`):** Ghi lại toàn bộ biến động Xu / Kim Cương chuẩn bị cho Supabase Postgres ở Phase 5.

## 2. Thành phần & File liên quan
- Logic thuần: `packages/shared/src/economy.ts` (`redeemGiftCodePure`, `claimMailAttachmentsPure`, `claimDailyQuestPure`)
- Giao diện: `apps/web/src/app/mailbox/page.tsx`
- Server Mailbox Sync API: `apps/web/src/app/api/mailbox/sync/route.ts`
- Database Schema: `prisma/schema.prisma`

## 3. Đang làm tới đâu? (Checklist)
- [x] Hòm thư + Nhận tất cả + chống double-claim
- [x] Hệ thống Giftcode (`MOCHIMATE2026`, `LUNANOCTIS`, `SHIMEJIFREE`)
- [x] Nhiệm vụ ngày tự động đồng bộ từ sân khấu PixiJS / Pomodoro
- [x] Đồng bộ Hòm thư Server (`/api/mailbox/sync`) cho đơn PayOS & quà đền bù Admin
- [x] `prisma/schema.prisma` khớp `docs/DATABASE.md`

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-04`: Ra mắt module Hòm Thư, Nhiệm Vụ Ngày, Giftcode, Sổ cái `CreditLedger` và `prisma/schema.prisma`.
- `2026-12-04`: Bổ sung đồng bộ Server Mailbox (`/api/mailbox/sync`) nối liền đơn PayOS & Admin CSKH.
