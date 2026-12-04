# Bảng Tiến Độ Tổng Thể — MochiMate

> Cập nhật lần cuối: `2026-12-04`
> Quy trình: `PLANNED` -> `IN_PROGRESS` -> `TESTING` -> `DONE` (hoặc `NEEDS_UPDATE`)

## 1. Tiến Độ Theo Phase

| Phase | Tên Phase | Trạng thái | Tiến độ | Ghi chú |
| :--- | :--- | :--- | :---: | :--- |
| **Phase 0** | Monorepo, Living Docs, CI & Design System | `DONE` | 100% | Pass `check:docs`, `typecheck`, `build` & HTTP smoke test |
| **Phase 1** | Core Engine Mặt Độc Bản, Biểu Cảm & Vật Lý (`chibi-engine`) | `DONE` | 100% | Pass `check:docs`, `typecheck`, 5/5 engine tests, `build` & `/dev/engine-lab` smoke test |
| **Phase 2** | Sản Xuất Từng Bé Chibi, Khe Trang Phục & 3 Phân Hệ Đầu Tiên | `IN_PROGRESS` | 67% | Đã xong Bé #1 (Mochi Berry), Bé #2 (Luna Noctis — Arcana Club) và giao diện tách phân hệ `/collections`; tạm dừng làm bé mới để hoàn thiện khung tính năng chung trước |
| **Phase 3** | Tủ Đồ Mặc Trang Phục (`Wardrobe`), Vật Phẩm & Hảo Cảm | `DONE` | 100% | Khung Tủ Đồ 4 khe chung + 10 quà vector + Kéo-Đút-Nhai + Món Tủ x2 / Không thích x0.5 + Cày Hảo Cảm Lv.1–50 & Nhật Ký + Cửa hàng Xu |
| **Phase 4** | Phòng Lofi, Khám Phá Phân Hệ, Hộp Mù & Mini-Pet | `DONE` | 100% | Đã hoàn thiện Phòng Lofi `/room` (Pomodoro + Web Audio mixer + Đổi bé), Bộ sưu tập `/collections`, Hộp Mù `/gacha` & Cửa sổ nổi Desktop |
| **Phase 5** | Supabase DB, Auth, Chống Hack & Hòm Thư (`Mailbox`) | `DONE` | 100% | Hoàn thiện Server Auth (`HttpOnly` HMAC + adapter Supabase Auth), PayOS HMAC webhook idempotency, Server Mailbox Sync (`/api/mailbox/sync`), Giftcode, Nhiệm vụ ngày & `prisma/schema.prisma` |
| **Phase 6** | PayOS/VietQR, Đối Soát Đơn Hàng, Support Ticket & `/admin` | `DONE` | 100% | Hoàn thiện cổng nạp VietQR `/support`, Support Ticket, và Backoffice `/admin` (Duyệt tay đơn, Phát lại Hòm thư, Gửi Quà Đền Bù, Quản trị Giftcode, `AdminAuditLog`) |
| **Phase 7** | Viral 9:16 Export, Tối ưu Mobile/TikTok Browser & Deploy | `IN_PROGRESS` | 50% | Đã hoàn thiện công cụ xuất ảnh thẻ 9:16 1080×1920 (`/share`) & thanh điều hướng `AppTopNav`; chờ deploy sản xuất |

## 2. Trạng Thái Từng Module Chức Năng (`FEATURE.md`)

| Module | Đường dẫn | Trạng thái | Tiến độ |
| :--- | :--- | :--- | :---: |
| Design System & Shell | `apps/web/src/features/design-system/FEATURE.md` | `DONE` | 100% |
| Chibi Engine Core | `packages/chibi-engine/FEATURE.md` | `DONE` | 100% |
| Chibi Stage WebGL | `apps/web/src/features/chibi-stage/FEATURE.md` | `DONE` | 100% |
| Chibi Catalog (Từng Bé Một) | `apps/web/src/features/chibi-catalog/FEATURE.md` | `IN_PROGRESS` | 67% |
| Bộ Sưu Tập Phân Hệ | `apps/web/src/features/collections/FEATURE.md` | `DONE` | 100% |
| Trạng Thái Đồng Hành (`companion-state`) | `apps/web/src/features/companion-state/FEATURE.md` | `DONE` | 100% |
| Quà Vector & Hảo Cảm (`gifts-and-bond`) | `apps/web/src/features/gifts-and-bond/FEATURE.md` | `DONE` | 100% |
| Tủ Đồ 4 Khe (`wardrobe`) | `apps/web/src/features/wardrobe/FEATURE.md` | `DONE` | 100% |
| Phòng Lofi & Hộp Mù (`lofi-room`) | `apps/web/src/features/lofi-room/FEATURE.md` | `DONE` | 100% |
| Shimeji Desktop (`shimeji` + `apps/desktop`) | `apps/web/src/features/shimeji/FEATURE.md` | `DONE` | 100% |
| Hòm Thư, Giftcode & Nhiệm Vụ (`mailbox`) | `apps/web/src/features/mailbox/FEATURE.md` | `DONE` | 100% |
| Nạp Xu VietQR, Auth & Hỗ Trợ (`support`) | `apps/web/src/features/support/FEATURE.md` | `DONE` | 100% |
| Quản Trị Đối Soát & CSKH (`admin`) | `apps/web/src/features/admin/FEATURE.md` | `DONE` | 100% |
| Thẻ Khoe Viral 9:16 (`viral-export`) | `apps/web/src/features/viral-export/FEATURE.md` | `DONE` | 100% |
| Cửa Sổ Desktop & Thức Tỉnh 2D | `apps/web/src/features/desktop-window/FEATURE.md` | `DONE` | 100% |

## 3. Danh Sách Chibi Đã Sản Xuất (Quy tắc: Xong 1 bé mới làm bé tiếp theo)

| # | Tên Chibi | Phân Hệ | Tính Cách | Trạng thái | Điểm Khác Biệt Chính |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Mochi Berry** | Sugar Café | `sweet` | `DONE` | Tai thỏ, tóc hồng buộc 2 chùm cài dâu, mắt ruby highlight tim, nốt ruồi dưới mắt trái, 2 bộ đồ x 8 biểu cảm + Dạng Thức Tỉnh 2D Anime + 4 động tác độc quyền + Cửa sổ Desktop |
| **2** | **Luna Noctis** | Arcana Club | `tsundere` | `DONE` | Tóc tím đen dài kèm phụ kiện kẹp ngôi sao vàng, mắt xanh tinh tú, da trắng hồng Hàn Quốc, 2 bộ đồ (`academy` Pearl Ivory & `lounge` Cardigan Lilac) x 8 biểu cảm + Dạng Thức Tỉnh 2D Manhwa + 4 động tác độc quyền + Cửa sổ Desktop |
