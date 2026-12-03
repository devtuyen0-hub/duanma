# Kiến Trúc Hệ Thống — MochiMate

- **Tên dự án:** MochiMate
- **Phong cách mỹ thuật:** Pastel Anime 2D nét mềm
- **3 Phân Hệ (Series) khởi đầu:**
  1. **Sugar Café** (*Tiệm Bánh & Trà Sữa*)
  2. **Arcana Club** (*Học Viện Phép Thuật*)
  3. **Lofi Focus Squad** (*Biệt Đội Tập Trung*)
- **Repository:** `https://github.com/devtuyen0-hub/duanma` (cô lập cục bộ trên tài khoản `devtuyen0-hub`)

## 1. Cấu trúc Monorepo

```text
mochimate/
├── docs/                       # Tài liệu tổng thể & bảng tiến độ toàn dự án
├── scripts/                    # Công cụ kiểm tra chất lượng & Living Docs
├── apps/
│   ├── web/                    # Next.js App Router + Tailwind + Motion + PixiJS
│   │   └── src/features/       # Mỗi thư mục chức năng bắt buộc có FEATURE.md
│   └── desktop/                # Electron Transparent Always-on-Top Shimeji Overlay
├── packages/
│   ├── chibi-engine/           # Engine PixiJS & Shimeji AI/Physics dùng chung
│   └── shared/                 # Types, catalog, gifts, constants dùng chung
└── prisma/                     # Database Schema (Supabase Postgres - Phase 5)
```

## 2. Nguyên tắc kỹ thuật cốt lõi

1. **Serverless 0đ vận hành:** Frontend + Serverless API trên Cloudflare/Vercel, DB & Auth trên Supabase, lưu trữ Asset trên Cloudflare R2 (zero egress fee), thanh toán VietQR qua PayOS/SePay.
2. **Server-Authoritative Economy:** Toàn bộ Xu, Kim Cương, Kho Quà, Hảo Cảm, Đơn hàng và Hòm thư đều lưu & xử lý giao dịch ở Server (`Transaction`), không tin dữ liệu client.
3. **Hybrid Pre-crafted Chibi + Modular Face Rig:** Toàn bộ Chibi được thiết kế/tách lớp chuẩn từ trước (tách đầu trống mặt + bộ Face Kit riêng + thông số vật lý `rigProfile.json`), đảm bảo 100% khác biệt và animation 60fps trên WebGL Canvas.
4. **Living Documentation:** Mọi chức năng trong `apps/web/src/features/*` và `packages/chibi-engine` đều phải có `FEATURE.md` cập nhật sau mỗi lần thêm/sửa/xóa code.
