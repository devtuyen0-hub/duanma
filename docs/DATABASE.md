# Thiết Kế Cơ Sở Dữ Liệu — MochiMate

> Tài liệu mô tả lược đồ dữ liệu (sẽ triển khai thực tế bằng Prisma + Supabase Postgres ở Phase 5).

## Nhóm Bảng Dự Kiến

1. **Người dùng & Ví (`User`, `CreditLedger`):**
   - Lưu thông tin đăng nhập, role (`USER` | `ADMIN`), số dư Xu & Kim Cương tính từ sổ cái bất biến (`CreditLedger`).
2. **Phân hệ & Kho Chibi (`Series`, `ChibiCatalog`, `UserOwnedChibi`):**
   - `ChibiCatalog` lưu cấu hình `rigProfile`, `faceProfile`, độ hiếm (`R` | `SR` | `SSR` | `LIMITED`), tính cách, sở thích món ăn.
   - `UserOwnedChibi` lưu điểm Hảo Cảm (`affectionXp`, `bondLevel`), trang phục đang mặc (`equippedSlots`), trạng thái đã mở khóa nhật ký của từng user với từng bé.
3. **Vật phẩm, Trang phục & Túi đồ (`ItemCatalog`, `OutfitCatalog`, `UserInventory`, `UserWardrobe`, `DailyClaimLog`):**
   - Quản lý quà tặng thiết kế riêng, hệ thống trang phục/phụ kiện 4 khe (`outfit`, `headwear`, `eyewear`, `handheld`), nhật ký nhận quà miễn phí mỗi ngày.
4. **Đơn hàng & Hòm thư (`Order`, `MailMessage`, `MailAttachment`):**
   - Theo dõi vòng đời đơn hàng: `PENDING -> PAID -> SENT_TO_MAILBOX -> CLAIMED`.
   - Mọi quà mua gói, giftcode, quà đền bù đều đi qua `MailMessage` gắn với `orderId`.
5. **Hỗ trợ & Nhật ký Admin (`SupportTicket`, `GiftCode`, `AdminAuditLog`):**
   - Lưu khiếu nại theo mã đơn và ghi vết mọi thao tác can thiệp của Admin.
