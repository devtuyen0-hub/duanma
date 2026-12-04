# Tên Chức Năng: Cổng Nạp Xu VietQR, Auth & Hỗ Trợ (`support`)
- **Trạng thái:** `DONE` (100% phạm vi Phase 5 & User Billing)
- **Cập nhật lần cuối:** 2026-12-04

## 1. Chức năng này làm gì?
Cung cấp trải nghiệm đăng nhập phiên (`HttpOnly` signed session / Supabase Auth), tạo đơn nạp Xu VietQR với mã đơn chuẩn `MC-YYYYMMDD-XXXX`, hiển thị mã QR xác định + nút test Webhook PayOS HMAC-SHA256 idempotent, lịch sử giao dịch theo vòng đời `PENDING → PAID → SENT_TO_MAILBOX → CLAIMED`, và biểu mẫu gửi Support Ticket liên kết mã đơn.

## 2. Thành phần & File liên quan
- `apps/web/src/app/support/page.tsx`
- `apps/web/src/features/support/components/VietQrMatrixSvg.tsx`
- `apps/web/src/app/api/auth/route.ts`
- `apps/web/src/app/api/orders/route.ts`
- `apps/web/src/app/api/webhooks/payos/route.ts`
- `apps/web/src/app/api/support/route.ts`
- `packages/shared/src/billing.ts`

## 3. Đang làm tới đâu? (Checklist)
- [x] `TOPUP_PACKAGES`, `generateOrderCode` & máy trạng thái `isValidOrderTransition`
- [x] API `/api/auth`, `/api/orders`, `/api/webhooks/payos` (HMAC-SHA256 + `gatewayRef` idempotency)
- [x] QR SVG (`VietQrMatrixSvg`) & Sandbox Webhook Test + Lịch sử giao dịch responsive
- [x] Hỗ trợ khách hàng `/api/support` & danh sách Ticket cá nhân

## 4. Lịch sử thay đổi (Thêm / Sửa / Xóa)
- `2026-12-04`: Khởi tạo module Nạp Xu VietQR, Auth Session & Support Ticket.
