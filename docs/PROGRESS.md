# Bảng Tiến Độ Tổng Thể — MochiMate

> Cập nhật lần cuối: `2026-12-03`
> Quy trình: `PLANNED` -> `IN_PROGRESS` -> `TESTING` -> `DONE` (hoặc `NEEDS_UPDATE`)

## 1. Tiến Độ Theo Phase

| Phase | Tên Phase | Trạng thái | Tiến độ | Ghi chú |
| :--- | :--- | :--- | :---: | :--- |
| **Phase 0** | Monorepo, Living Docs, CI & Design System | `DONE` | 100% | Pass `check:docs`, `typecheck`, `build` & HTTP smoke test |
| **Phase 1** | Core Engine Mặt Độc Bản, Biểu Cảm & Vật Lý (`chibi-engine`) | `DONE` | 100% | Pass `check:docs`, `typecheck`, 5/5 engine tests, `build` & `/dev/engine-lab` smoke test |
| **Phase 2** | Sản Xuất Từng Bé Chibi, Khe Trang Phục & 3 Phân Hệ Đầu Tiên | `IN_PROGRESS` | 67% | Đã xong Bé #1 (Mochi Berry), Bé #2 (Luna Noctis — Arcana Club) và giao diện tách phân hệ `/collections`, chuẩn bị sang Bé #3 |
| **Phase 3** | Tủ Đồ Mặc Trang Phục (`Wardrobe`), Vật Phẩm & Hảo Cảm | `PLANNED` | 0% | 4 khe phối đồ rời + vật phẩm vector nhiều lớp (không emoji) |
| **Phase 4** | Phòng Lofi, Khám Phá Phân Hệ, Hộp Mù & Mini-Pet | `PLANNED` | 0% | Bao gồm Zero-Login Playground & Picture-in-Picture |
| **Phase 5** | Supabase DB, Auth, Chống Hack & Hòm Thư (`Mailbox`) | `PLANNED` | 0% | Transaction chống bấm đúp & Farm Pomodoro giả |
| **Phase 6** | PayOS/VietQR, Đối Soát Đơn Hàng, Support Ticket & `/admin` | `PLANNED` | 0% | Hỗ trợ gửi bù quà vào Hòm thư + Audit Log |
| **Phase 7** | Viral 9:16 Export, Tối ưu Mobile/TikTok Browser & Deploy | `PLANNED` | 0% | Hạ tầng 0đ |

## 2. Trạng Thái Từng Module Chức Năng (`FEATURE.md`)

| Module | Đường dẫn | Trạng thái | Tiến độ |
| :--- | :--- | :--- | :---: |
| Design System & Shell | `apps/web/src/features/design-system/FEATURE.md` | `DONE` | 100% |
| Chibi Engine Core | `packages/chibi-engine/FEATURE.md` | `DONE` | 100% |
| Chibi Stage WebGL | `apps/web/src/features/chibi-stage/FEATURE.md` | `DONE` | 100% |
| Chibi Catalog (Từng Bé Một) | `apps/web/src/features/chibi-catalog/FEATURE.md` | `IN_PROGRESS` | 67% |
| Bộ Sưu Tập Phân Hệ | `apps/web/src/features/collections/FEATURE.md` | `DONE` | 100% |
| Cửa Sổ Desktop & Thức Tỉnh 2D | `apps/web/src/features/desktop-window/FEATURE.md` | `DONE` | 100% |

## 3. Danh Sách Chibi Đã Sản Xuất (Quy tắc: Xong 1 bé mới làm bé tiếp theo)

| # | Tên Chibi | Phân Hệ | Tính Cách | Trạng thái | Điểm Khác Biệt Chính |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1** | **Mochi Berry** | Sugar Café | `sweet` | `DONE` | Tai thỏ, tóc hồng buộc 2 chùm cài dâu, mắt ruby highlight tim, nốt ruồi dưới mắt trái, 2 bộ đồ x 8 biểu cảm + Dạng Thức Tỉnh 2D Anime + 4 động tác độc quyền + Cửa sổ Desktop |
| **2** | **Luna Noctis** | Arcana Club | `tsundere` | `DONE` | Tóc tím đen dài kèm phụ kiện kẹp ngôi sao vàng, mắt xanh tinh tú, da trắng hồng Hàn Quốc, 2 bộ đồ (`academy` Pearl Ivory & `lounge` Cardigan Lilac) x 8 biểu cảm + Dạng Thức Tỉnh 2D Manhwa + 4 động tác độc quyền + Cửa sổ Desktop |
