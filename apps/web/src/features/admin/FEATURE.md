# Tên Chức Năng: Quản Trị Đối Soát & CSKH (`admin`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 6 Backoffice)
- **Cập nhật lần cuối:** 2026-12-04

## 1. Chức năng này làm gì?
Khu vực quản trị bảo vệ theo quyền `ADMIN` (`/admin`), cho phép đối soát đơn hàng (`PENDING`/`PAID`/`SENT_TO_MAILBOX`/`CLAIMED`), duyệt tay đơn, bấm 1 nút **Phát lại vào Hòm thư**, xử lý Support Ticket kèm **Gửi Quà Đền Bù**, bật/tắt Giftcode và lưu vết bắt buộc vào `AdminAuditLog`.

## 2. Thành phần & File liên quan
- `apps/web/src/app/admin/page.tsx`
- `apps/web/src/app/api/admin/overview/route.ts`
- `apps/web/src/app/api/admin/actions/route.ts`
- `apps/web/src/server/auth.ts`
- `apps/web/src/server/db.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] Kiểm tra quyền `ADMIN` phía server (`403` guard + Sandbox Admin Switch)
- [x] Bảng đối soát đơn hàng responsive + Duyệt tay đơn + Phát lại vào Hòm thư
- [x] Hàng chờ Support Ticket + Gửi Quà Đền Bù qua Hòm thư
- [x] Quản trị Giftcode & Bảng nhật ký `AdminAuditLog`

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-04`: Khởi tạo khu vực Quản trị Backoffice Phase 6.
