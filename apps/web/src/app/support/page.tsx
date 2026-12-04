"use client";

import {
  type AuthUserSession,
  type OrderRecord,
  type OrderStatus,
  type SupportTicketRecord,
  TOPUP_PACKAGES,
  type TopupPackage,
} from "@mochimate/shared";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  CreditCard,
  Headphones,
  LogIn,
  LogOut,
  Mail,
  QrCode,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { type CSSProperties, useCallback, useEffect, useState } from "react";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { VietQrMatrixSvg } from "@/features/support/components/VietQrMatrixSvg";

interface CapabilitiesInfo {
  supabaseConfigured: boolean;
  postgresConfigured: boolean;
  payosConfigured: boolean;
  modeLabel: string;
}

interface CreatedOrderState {
  order: OrderRecord;
  vietqr: {
    bankBin: string;
    accountNo: string;
    accountName: string;
    amountVnd: number;
    transferContent: string;
  };
  sandboxPreview: {
    orderCode: string;
    amountVnd: number;
    gatewayRef: string;
    status: "PAID";
    signature: string;
  } | null;
}

const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; className: string; icon: typeof CheckCircle2 }
> = {
  PENDING: {
    label: "Chờ thanh toán",
    className: "border-[#edd9b1] bg-[#fef5e4] text-[#9e5808]",
    icon: Clock,
  },
  PAID: {
    label: "Đã thu tiền",
    className: "border-[#b7e2d5] bg-[#eaf7f2] text-[#257a63]",
    icon: CheckCircle2,
  },
  SENT_TO_MAILBOX: {
    label: "Đã gửi Hòm thư",
    className: "border-[#dbd4fa] bg-[#f1eeff] text-[#5946b2]",
    icon: Mail,
  },
  CLAIMED: {
    label: "Đã nhận vào ví",
    className: "border-[#b7e2d5] bg-[#eaf7f2] text-[#257a63]",
    icon: Sparkles,
  },
  FAILED: {
    label: "Thất bại",
    className: "border-[#f0c7d6] bg-[#fdf0f4] text-[#c93b6b]",
    icon: AlertCircle,
  },
};

export default function SupportAndBillingPage() {
  const [session, setSession] = useState<AuthUserSession | null>(null);
  const [capabilities, setCapabilities] = useState<CapabilitiesInfo | null>(
    null
  );
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [activeOrder, setActiveOrder] = useState<CreatedOrderState | null>(
    null
  );
  const [statusBanner, setStatusBanner] = useState<{
    tone: "mint" | "berry";
    text: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  // Auth form
  const [emailInput, setEmailInput] = useState("demo@mochimate.app");
  const [passwordInput, setPasswordInput] = useState("");

  // Support ticket form
  const [ticketOrderCode, setTicketOrderCode] = useState("");
  const [ticketCategory, setTicketCategory] =
    useState<SupportTicketRecord["category"]>("TOPUP_MISSING");
  const [ticketSubject, setTicketSubject] = useState("");
  const [ticketMessage, setTicketMessage] = useState("");

  const refreshAll = useCallback(async () => {
    const [authRes, ordRes, supRes] = await Promise.all([
      fetch("/api/auth", { cache: "no-store" }),
      fetch("/api/orders", { cache: "no-store" }),
      fetch("/api/support", { cache: "no-store" }),
    ]);

    if (authRes.ok) {
      const a = (await authRes.json()) as {
        session: AuthUserSession | null;
        capabilities: CapabilitiesInfo;
      };
      setSession(a.session);
      setCapabilities(a.capabilities);
    }
    if (ordRes.ok) {
      const o = (await ordRes.json()) as { orders: OrderRecord[] };
      setOrders(o.orders ?? []);
    }
    if (supRes.ok) {
      const t = (await supRes.json()) as { tickets: SupportTicketRecord[] };
      setTickets(t.tickets ?? []);
    }
  }, []);

  useEffect(() => {
    void refreshAll();
  }, [refreshAll]);

  const handleAuthAction = async (mode: "demo-user" | "demo-admin" | "email") => {
    setBusy(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          email: emailInput,
          password: passwordInput,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        error?: string;
        session?: AuthUserSession;
      };
      if (!res.ok || !data.ok) {
        setStatusBanner({
          tone: "berry",
          text: data.error ?? "Đăng nhập thất bại.",
        });
        return;
      }
      setStatusBanner({
        tone: "mint",
        text: `Đã đăng nhập phiên: ${data.session?.email} (Quyền ${data.session?.role}).`,
      });
      await refreshAll();
    } finally {
      setBusy(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth", { method: "DELETE" });
    setStatusBanner({
      tone: "mint",
      text: "Đã đăng xuất phiên hiện tại (quay về chế độ Khách Sandbox).",
    });
    await refreshAll();
  };

  const handleCreateOrder = async (pkg: TopupPackage) => {
    setBusy(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ packageId: pkg.id }),
      });
      const data = (await res.json()) as CreatedOrderState & {
        ok?: boolean;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatusBanner({
          tone: "berry",
          text: data.error ?? "Không thể tạo đơn hàng.",
        });
        return;
      }
      setActiveOrder(data);
      setTicketOrderCode(data.order.orderCode);
      setStatusBanner({
        tone: "mint",
        text: `Đã khởi tạo đơn ${data.order.orderCode} (${pkg.priceVnd.toLocaleString("vi-VN")}đ). Quét VietQR hoặc test Webhook ngay bên dưới.`,
      });
      await refreshAll();
    } finally {
      setBusy(false);
    }
  };

  const handleTriggerSandboxWebhook = async (isDuplicateTest = false) => {
    if (!activeOrder?.sandboxPreview) return;
    setBusy(true);
    try {
      const res = await fetch("/api/webhooks/payos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(activeOrder.sandboxPreview),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        idempotentDuplicate?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setStatusBanner({
          tone: "berry",
          text: data.error ?? "Webhook từ chối.",
        });
        return;
      }
      setStatusBanner({
        tone: data.idempotentDuplicate || isDuplicateTest ? "mint" : "mint",
        text: data.message ?? "Webhook thành công.",
      });
      await refreshAll();
    } finally {
      setBusy(false);
    }
  };

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const res = await fetch("/api/support", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          orderCode: ticketOrderCode || undefined,
          category: ticketCategory,
          subject: ticketSubject,
          message: ticketMessage,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setStatusBanner({
          tone: "berry",
          text: data.error ?? "Gửi ticket thất bại.",
        });
        return;
      }
      setTicketSubject("");
      setTicketMessage("");
      setStatusBanner({
        tone: "mint",
        text: "Đã gửi Support Ticket lên hệ thống! Admin có thể xử lý tại /admin.",
      });
      await refreshAll();
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-7 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#635c64]">
            Phase 5 & 6 • PayOS VietQR, Auth & Customer Support
          </p>
          <h1 className="text-2xl font-black text-[#2a2529]">
            Cổng Nạp Xu VietQR, Lịch Sử Đơn Hàng & Hỗ Trợ
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4ddd4] bg-white px-3.5 py-1.5 text-xs font-extrabold text-[#2a2529]">
            <span className="h-2 w-2 rounded-full bg-[#257a63]" />
            {capabilities?.modeLabel ?? "Đang kiểm tra môi trường..."}
          </span>
          <SquishyButton
            variant="ghost"
            sound="pop"
            onClick={() => void refreshAll()}
            className="px-3 py-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Làm mới
          </SquishyButton>
        </div>
      </header>

      {statusBanner && (
        <div
          className={`rounded-2xl border px-4 py-3 text-xs font-extrabold ${
            statusBanner.tone === "mint"
              ? "border-[#b7e2d5] bg-[#eaf7f2] text-[#257a63]"
              : "border-[#f0c7d6] bg-[#fdf0f4] text-[#c93b6b]"
          }`}
        >
          {statusBanner.text}
        </div>
      )}

      {/* Account Session & Quick Switch Card */}
      <PastelCard stampLabel="Phiên Đăng Nhập & Quyền Hạn">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <UserCheck className="h-4 w-4 text-[#257a63]" />
              <span className="text-sm font-black text-[#2a2529]">
                {session
                  ? `${session.displayName} (${session.email})`
                  : "Chế độ Khách Sandbox (user-demo-mochimate)"}
              </span>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                  session?.role === "ADMIN"
                    ? "bg-[#2a2529] text-[#faf7f2]"
                    : "border border-[#e4ddd4] bg-[#faf7f2] text-[#635c64]"
                }`}
              >
                ROLE: {session?.role ?? "GUEST"}
              </span>
            </div>
            <p className="text-xs text-[#635c64]">
              {capabilities?.supabaseConfigured
                ? "Đã phát hiện biến môi trường Supabase Auth — đăng nhập bằng email/password thực tế."
                : "Chế độ Local Sandbox đang bật (chưa có .env.local): dùng cookie HMAC HttpOnly thực tế & cho phép chuyển nhanh tài khoản test."}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <input
              type="email"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="Email..."
              aria-label="Email đăng nhập"
              className="rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-3 py-1.5 text-xs font-bold text-[#2a2529] outline-none focus:border-[#2a2529]"
            />
            {capabilities?.supabaseConfigured && (
              <input
                type="password"
                value={passwordInput}
                onChange={(e) => setPasswordInput(e.target.value)}
                placeholder="Mật khẩu..."
                aria-label="Mật khẩu"
                className="rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-3 py-1.5 text-xs font-bold text-[#2a2529] outline-none focus:border-[#2a2529]"
              />
            )}
            <SquishyButton
              variant="secondary"
              sound="pop"
              disabled={busy}
              onClick={() => void handleAuthAction("email")}
              className="px-3.5 py-1.5 text-xs"
            >
              <LogIn className="h-3.5 w-3.5" /> Đăng nhập Email
            </SquishyButton>
            <SquishyButton
              variant="ghost"
              sound="pop"
              disabled={busy}
              onClick={() => void handleAuthAction("demo-admin")}
              className="px-3.5 py-1.5 text-xs"
            >
              <ShieldCheck className="h-3.5 w-3.5" /> Admin Demo
            </SquishyButton>
            {session && (
              <SquishyButton
                variant="ghost"
                sound="pop"
                onClick={() => void handleLogout()}
                className="px-3 py-1.5 text-xs"
              >
                <LogOut className="h-3.5 w-3.5" /> Thoát
              </SquishyButton>
            )}
          </div>
        </div>
      </PastelCard>

      {/* Top-up Packages + Live VietQR Sandbox */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 text-lg font-black text-[#2a2529]">
            <CreditCard className="h-5 w-5 text-[#c93b6b]" />
            Chọn Gói Nạp Xu (Giao Quà Thẳng Vào Hòm Thư)
          </h2>
          <Link
            href="/mailbox"
            className="text-xs font-extrabold text-[#257a63] hover:underline"
          >
            Mở Hòm Thư để nhận quà →
          </Link>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {TOPUP_PACKAGES.map((pkg) => (
            <PastelCard
              key={pkg.id}
              interactive
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-[#e4ddd4] bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-extrabold text-[#635c64]">
                    {pkg.badge}
                  </span>
                  <span className="text-base font-black text-[#c93b6b]">
                    {pkg.priceVnd.toLocaleString("vi-VN")}đ
                  </span>
                </div>
                <h3 className="text-lg font-black text-[#2a2529]">{pkg.name}</h3>
                <p className="text-xs leading-relaxed text-[#635c64]">
                  {pkg.description}
                </p>
                <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-black">
                  <span className="rounded-full bg-[#fef5e4] px-2.5 py-0.5 text-[#9e5808]">
                    +{pkg.coins} Xu
                  </span>
                  <span className="rounded-full bg-[#f1eeff] px-2.5 py-0.5 text-[#5946b2]">
                    +{pkg.diamonds} Kim Cương
                  </span>
                </div>
              </div>

              <SquishyButton
                variant="primary"
                sound="chime"
                disabled={busy}
                onClick={() => void handleCreateOrder(pkg)}
                className="w-full py-2.5 text-xs"
              >
                <QrCode className="h-4 w-4" /> Tạo Mã VietQR Nạp Ngay
              </SquishyButton>
            </PastelCard>
          ))}
        </div>

        {activeOrder && (
          <PastelCard
            stampLabel={`Đơn ${activeOrder.order.orderCode}`}
            className="border-[#2a2529]/25 bg-[#fcfaf7]"
          >
            <div className="grid items-center gap-6 md:grid-cols-[auto_1fr]">
              <VietQrMatrixSvg
                orderCode={activeOrder.order.orderCode}
                amountVnd={activeOrder.order.amountVnd}
              />
              <div className="space-y-3">
                <h3 className="text-base font-black text-[#2a2529]">
                  Thông tin Chuyển khoản VietQR — {activeOrder.order.packageName}
                </h3>
                <div className="grid gap-2 text-xs sm:grid-cols-2">
                  <div className="rounded-xl border border-[#e4ddd4] bg-white px-3 py-2">
                    <span className="text-[#635c64]">Ngân hàng / STK:</span>
                    <p className="font-black text-[#2a2529]">
                      MB Bank ({activeOrder.vietqr.bankBin}) •{" "}
                      {activeOrder.vietqr.accountNo}
                    </p>
                  </div>
                  <div className="rounded-xl border border-[#e4ddd4] bg-white px-3 py-2">
                    <span className="text-[#635c64]">Nội dung chuyển khoản:</span>
                    <p className="font-black text-[#c93b6b]">
                      {activeOrder.vietqr.transferContent}
                    </p>
                  </div>
                </div>

                {activeOrder.sandboxPreview ? (
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <SquishyButton
                      variant="primary"
                      sound="chime"
                      disabled={busy}
                      onClick={() => void handleTriggerSandboxWebhook(false)}
                      className="px-4 py-2 text-xs"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Test Thanh Toán
                      Thành Công (PayOS HMAC)
                    </SquishyButton>
                    <SquishyButton
                      variant="secondary"
                      sound="pop"
                      disabled={busy}
                      onClick={() => void handleTriggerSandboxWebhook(true)}
                      className="px-4 py-2 text-xs"
                    >
                      Test Bắn Trùng Webhook (Idempotency)
                    </SquishyButton>
                    <Link href="/mailbox">
                      <SquishyButton
                        variant="ghost"
                        sound="boop"
                        className="px-3.5 py-2 text-xs"
                      >
                        Mở Hòm Thư Nhận Quà →
                      </SquishyButton>
                    </Link>
                  </div>
                ) : (
                  <p className="text-xs font-bold text-[#257a63]">
                    Đang chờ webhook xác nhận từ PayOS Live Gateway...
                  </p>
                )}
              </div>
            </div>
          </PastelCard>
        )}
      </section>

      {/* Orders History Responsive Table */}
      <section aria-labelledby="orders-table-heading" className="space-y-3">
        <h2
          id="orders-table-heading"
          className="text-lg font-black text-[#2a2529]"
        >
          Lịch Sử Giao Dịch & Trạng Thái Đơn ({orders.length})
        </h2>
        <div
          className="mochi-table-wrapper"
          tabIndex={0}
          role="region"
          aria-labelledby="orders-table-heading"
        >
          <table
            className="mochi-table"
            style={
              {
                "--label-1": '"Gói Nạp"',
                "--label-2": '"Số Tiền"',
                "--label-3": '"Trạng Thái"',
                "--label-4": '"Cổng / Ref"',
                "--label-5": '"Thời Gian"',
              } as CSSProperties
            }
          >
            <caption>
              Theo dõi vòng đời đơn: PENDING → PAID → SENT_TO_MAILBOX → CLAIMED
            </caption>
            <thead>
              <tr>
                <th scope="col">Mã Đơn</th>
                <th scope="col">Gói Nạp</th>
                <th scope="col">Số Tiền</th>
                <th scope="col">Trạng Thái</th>
                <th scope="col">Cổng / Ref</th>
                <th scope="col">Cập Nhật</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((ord) => {
                const meta = ORDER_STATUS_META[ord.status];
                const Icon = meta.icon;
                return (
                  <tr key={ord.id}>
                    <th scope="row" className="font-mono text-xs">
                      {ord.orderCode}
                    </th>
                    <td className="font-bold text-[#2a2529]">
                      {ord.packageName}
                    </td>
                    <td className="font-black text-[#2a2529]">
                      {ord.amountVnd.toLocaleString("vi-VN")}đ
                    </td>
                    <td>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${meta.className}`}
                      >
                        <Icon className="h-3 w-3" /> {meta.label}
                      </span>
                    </td>
                    <td className="text-xs text-[#635c64]">
                      {ord.gatewayRef ?? "Chờ PayOS"}
                    </td>
                    <td className="text-xs text-[#635c64]">
                      {new Date(ord.updatedAt).toLocaleString("vi-VN")}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      {/* Support Ticket Creation + History */}
      <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <PastelCard stampLabel="Gửi Yêu Cầu Hỗ Trợ" className="space-y-4">
          <h2 className="flex items-center gap-2 text-base font-black text-[#2a2529]">
            <Headphones className="h-4 w-4 text-[#c93b6b]" />
            Báo Lỗi Giao Dịch hoặc Quà Hòm Thư
          </h2>
          <form onSubmit={(e) => void handleSubmitTicket(e)} className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="space-y-1 text-xs font-bold text-[#635c64]">
                <span>Phân loại</span>
                <select
                  value={ticketCategory}
                  onChange={(e) =>
                    setTicketCategory(
                      e.target.value as SupportTicketRecord["category"]
                    )
                  }
                  className="w-full rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-3 py-2 text-xs font-bold text-[#2a2529]"
                >
                  <option value="TOPUP_MISSING">Chưa nhận được tiền nạp</option>
                  <option value="MAIL_NOT_RECEIVED">
                    Quà Hòm Thư bị thiếu / hết hạn
                  </option>
                  <option value="BUG_REPORT">Báo lỗi kỹ thuật</option>
                  <option value="OTHER">Yêu cầu khác</option>
                </select>
              </label>

              <label className="space-y-1 text-xs font-bold text-[#635c64]">
                <span>Mã đơn liên quan (nếu có)</span>
                <input
                  type="text"
                  value={ticketOrderCode}
                  onChange={(e) => setTicketOrderCode(e.target.value)}
                  placeholder="VD: MC-20261204-88A1"
                  className="w-full rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-3 py-2 text-xs font-bold text-[#2a2529]"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs font-bold text-[#635c64]">
              <span>Tiêu đề</span>
              <input
                type="text"
                required
                value={ticketSubject}
                onChange={(e) => setTicketSubject(e.target.value)}
                placeholder="VD: Nhờ kiểm tra giúp đơn nạp vừa chuyển khoản"
                className="w-full rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-3 py-2 text-xs font-bold text-[#2a2529]"
              />
            </label>

            <label className="block space-y-1 text-xs font-bold text-[#635c64]">
              <span>Nội dung chi tiết</span>
              <textarea
                required
                rows={3}
                value={ticketMessage}
                onChange={(e) => setTicketMessage(e.target.value)}
                placeholder="Mô tả thời gian chuyển khoản hoặc vấn đề bạn gặp phải..."
                className="w-full rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-3 py-2 text-xs font-bold text-[#2a2529]"
              />
            </label>

            <SquishyButton
              type="submit"
              variant="primary"
              sound="chime"
              disabled={busy}
              className="w-full py-2.5 text-xs"
            >
              <Send className="h-3.5 w-3.5" /> Gửi Support Ticket
            </SquishyButton>
          </form>
        </PastelCard>

        <PastelCard stampLabel="Danh Sách Ticket Của Bạn" className="space-y-3">
          <h2 className="text-base font-black text-[#2a2529]">
            Tiến Độ Xử Lý CSKH ({tickets.length})
          </h2>
          <div className="space-y-2.5">
            {tickets.map((tkt) => (
              <div
                key={tkt.id}
                className="rounded-2xl border border-[#e4ddd4] bg-[#faf7f2] p-3.5 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-black text-[#2a2529]">
                    {tkt.subject}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-black ${
                      tkt.status === "RESOLVED"
                        ? "bg-[#eaf7f2] text-[#257a63]"
                        : tkt.status === "REJECTED"
                          ? "bg-[#fdf0f4] text-[#c93b6b]"
                          : "bg-[#fef5e4] text-[#9e5808]"
                    }`}
                  >
                    {tkt.status}
                  </span>
                </div>
                <p className="mt-1 text-[#635c64]">{tkt.message}</p>
                {tkt.orderCode && (
                  <p className="mt-1 font-mono text-[11px] font-bold text-[#5946b2]">
                    Đơn liên kết: {tkt.orderCode}
                  </p>
                )}
                {tkt.adminNote && (
                  <p className="mt-2 rounded-xl border border-[#b7e2d5] bg-[#eaf7f2] px-2.5 py-1.5 font-bold text-[#257a63]">
                    Phản hồi Admin: {tkt.adminNote}
                  </p>
                )}
              </div>
            ))}
          </div>
        </PastelCard>
      </section>
    </main>
  );
}
