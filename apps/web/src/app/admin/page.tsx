"use client";

import type {
  AdminAuditLogRecord,
  ManagedGiftCodeRecord,
  OrderRecord,
  SupportTicketRecord,
} from "@mochimate/shared";
import {
  CheckCircle2,
  ClipboardList,
  Coins,
  Gift,
  Lock,
  MailCheck,
  RefreshCw,
  RotateCcw,
  ShieldCheck,
  Ticket,
  XCircle,
} from "lucide-react";
import { type CSSProperties, useCallback, useEffect, useState } from "react";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

interface AdminOverviewResponse {
  adminEmail: string;
  stats: {
    totalOrders: number;
    pendingOrders: number;
    openTickets: number;
    totalRevenueVnd: number;
  };
  orders: OrderRecord[];
  tickets: SupportTicketRecord[];
  giftCodes: ManagedGiftCodeRecord[];
  auditLogs: AdminAuditLogRecord[];
}

export default function AdminBackofficePage() {
  const [tab, setTab] = useState<"orders" | "tickets" | "giftcodes" | "audit">(
    "orders"
  );
  const [data, setData] = useState<AdminOverviewResponse | null>(null);
  const [forbidden, setForbidden] = useState(false);
  const [banner, setBanner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [filterText, setFilterText] = useState("");
  const [compCoins, setCompCoins] = useState(200);
  const [compDiamonds, setCompDiamonds] = useState(15);

  const loadOverview = useCallback(async () => {
    const res = await fetch("/api/admin/overview", { cache: "no-store" });
    if (res.status === 403) {
      setForbidden(true);
      setData(null);
      return;
    }
    if (res.ok) {
      const json = (await res.json()) as AdminOverviewResponse;
      setForbidden(false);
      setData(json);
    }
  }, []);

  useEffect(() => {
    void loadOverview();
  }, [loadOverview]);

  const handleLoginDemoAdmin = async () => {
    setBusy(true);
    try {
      const res = await fetch("/api/auth", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "demo-admin" }),
      });
      if (res.ok) {
        setBanner("Đã kích hoạt phiên Admin MochiMate (admin@mochimate.app).");
        await loadOverview();
      }
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (payload: Record<string, unknown>) => {
    setBusy(true);
    try {
      const res = await fetch("/api/admin/actions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        message?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setBanner(json.error ?? "Thao tác thất bại.");
        return;
      }
      setBanner(json.message ?? "Đã thực hiện thao tác.");
      await loadOverview();
    } finally {
      setBusy(false);
    }
  };

  if (forbidden) {
    return (
      <main className="mx-auto flex min-h-[75vh] max-w-2xl items-center justify-center px-5 py-10">
        <PastelCard
          stampLabel="Admin Access Guard (403)"
          className="w-full space-y-4 text-center"
        >
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e4ddd4] bg-[#faf7f2]">
            <Lock className="h-5 w-5 text-[#2a2529]" />
          </div>
          <h1 className="text-xl font-black text-[#2a2529]">
            Khu Vực Quản Trị & Đối Soát MochiMate
          </h1>
          <p className="text-xs leading-relaxed text-[#635c64]">
            Route này chỉ mở cho tài khoản có quyền{" "}
            <strong className="text-[#2a2529]">ADMIN</strong>. Bạn có thể đăng
            nhập bằng tài khoản Admin trong danh sách{" "}
            <code>ADMIN_EMAILS</code> hoặc bấm nút Sandbox bên dưới để kiểm
            thử ngay.
          </p>
          <div className="flex justify-center gap-2 pt-1">
            <SquishyButton
              variant="primary"
              sound="chime"
              disabled={busy}
              onClick={() => void handleLoginDemoAdmin()}
            >
              <ShieldCheck className="h-4 w-4" /> Đăng nhập Admin Demo
            </SquishyButton>
          </div>
        </PastelCard>
      </main>
    );
  }

  const filteredOrders =
    data?.orders.filter((o) => {
      const q = filterText.trim().toLowerCase();
      if (!q) return true;
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.userEmail.toLowerCase().includes(q) ||
        o.status.toLowerCase().includes(q)
      );
    }) ?? [];

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-wider text-[#635c64]">
            Phase 6 • Admin Backoffice & Audit Ledger
          </p>
          <h1 className="text-2xl font-black text-[#2a2529]">
            Quản Trị Đơn Hàng, Support Ticket & Quà Đền Bù
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-[#2a2529] px-3 py-1.5 text-xs font-black text-[#faf7f2]">
            {data?.adminEmail ?? "ADMIN"}
          </span>
          <SquishyButton
            variant="secondary"
            sound="pop"
            onClick={() => void loadOverview()}
            className="px-3.5 py-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Tải lại
          </SquishyButton>
        </div>
      </header>

      {banner && (
        <div className="rounded-2xl border border-[#b7e2d5] bg-[#eaf7f2] px-4 py-3 text-xs font-extrabold text-[#257a63]">
          {banner}
        </div>
      )}

      {/* KPI Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PastelCard className="p-4">
          <p className="text-[11px] font-extrabold uppercase text-[#635c64]">
            Tổng Đơn Hàng
          </p>
          <p className="mt-1 text-2xl font-black text-[#2a2529]">
            {data?.stats.totalOrders ?? 0}
          </p>
        </PastelCard>
        <PastelCard className="p-4">
          <p className="text-[11px] font-extrabold uppercase text-[#635c64]">
            Đơn Đang Chờ (PENDING)
          </p>
          <p className="mt-1 text-2xl font-black text-[#9e5808]">
            {data?.stats.pendingOrders ?? 0}
          </p>
        </PastelCard>
        <PastelCard className="p-4">
          <p className="text-[11px] font-extrabold uppercase text-[#635c64]">
            Ticket Mở (OPEN)
          </p>
          <p className="mt-1 text-2xl font-black text-[#c93b6b]">
            {data?.stats.openTickets ?? 0}
          </p>
        </PastelCard>
        <PastelCard className="p-4">
          <p className="text-[11px] font-extrabold uppercase text-[#635c64]">
            Doanh Thu Đã Thu
          </p>
          <p className="mt-1 text-2xl font-black text-[#257a63]">
            {(data?.stats.totalRevenueVnd ?? 0).toLocaleString("vi-VN")}đ
          </p>
        </PastelCard>
      </div>

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2">
        <SquishyButton
          variant={tab === "orders" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("orders")}
          className="px-4 py-2 text-xs"
        >
          <Coins className="h-3.5 w-3.5" /> Đối Soát Đơn Hàng (
          {data?.orders.length ?? 0})
        </SquishyButton>
        <SquishyButton
          variant={tab === "tickets" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("tickets")}
          className="px-4 py-2 text-xs"
        >
          <MailCheck className="h-3.5 w-3.5" /> Xử Lý Support Ticket (
          {data?.tickets.length ?? 0})
        </SquishyButton>
        <SquishyButton
          variant={tab === "giftcodes" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("giftcodes")}
          className="px-4 py-2 text-xs"
        >
          <Ticket className="h-3.5 w-3.5" /> Quản Trị Giftcode
        </SquishyButton>
        <SquishyButton
          variant={tab === "audit" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("audit")}
          className="px-4 py-2 text-xs"
        >
          <ClipboardList className="h-3.5 w-3.5" /> AdminAuditLog (
          {data?.auditLogs.length ?? 0})
        </SquishyButton>
      </div>

      {tab === "orders" && (
        <section aria-labelledby="admin-orders-title" className="space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2
              id="admin-orders-title"
              className="text-base font-black text-[#2a2529]"
            >
              Danh Sách Đơn & Hành Động Khôi Phục
            </h2>
            <input
              type="search"
              value={filterText}
              onChange={(e) => setFilterText(e.target.value)}
              placeholder="Tìm mã đơn, email, trạng thái..."
              aria-label="Lọc đơn hàng"
              className="rounded-xl border border-[#d9cfc3] bg-white px-3.5 py-1.5 text-xs font-bold text-[#2a2529]"
            />
          </div>

          <div
            className="mochi-table-wrapper"
            tabIndex={0}
            role="region"
            aria-labelledby="admin-orders-title"
          >
            <table
              className="mochi-table"
              style={
                {
                  "--label-1": '"Người Dùng"',
                  "--label-2": '"Gói / Tiền"',
                  "--label-3": '"Trạng Thái"',
                  "--label-4": '"Gateway Ref"',
                  "--label-5": '"Thao Tác"',
                } as CSSProperties
              }
            >
              <caption>
                Mọi thao tác Duyệt tay & Phát lại vào Hòm thư đều ghi AdminAuditLog
              </caption>
              <thead>
                <tr>
                  <th scope="col">Mã Đơn</th>
                  <th scope="col">Người Dùng</th>
                  <th scope="col">Gói / Số Tiền</th>
                  <th scope="col">Trạng Thái</th>
                  <th scope="col">Gateway Ref</th>
                  <th scope="col">Thao Tác</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((ord) => (
                  <tr key={ord.id}>
                    <th scope="row" className="font-mono text-xs">
                      {ord.orderCode}
                    </th>
                    <td className="text-xs font-bold text-[#2a2529]">
                      {ord.userEmail}
                    </td>
                    <td className="text-xs font-bold">
                      {ord.packageName}
                      <span className="block text-[#c93b6b]">
                        {ord.amountVnd.toLocaleString("vi-VN")}đ
                      </span>
                    </td>
                    <td>
                      <span className="rounded-full border border-[#e4ddd4] bg-[#faf7f2] px-2.5 py-0.5 text-[11px] font-black text-[#2a2529]">
                        {ord.status}
                      </span>
                    </td>
                    <td className="font-mono text-[11px] text-[#635c64]">
                      {ord.gatewayRef ?? "—"}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1.5">
                        {(ord.status === "PENDING" ||
                          ord.status === "FAILED") && (
                          <SquishyButton
                            variant="primary"
                            sound="chime"
                            disabled={busy}
                            onClick={() =>
                              void runAction({
                                action: "MANUAL_APPROVE_ORDER",
                                orderCode: ord.orderCode,
                              })
                            }
                            className="px-2.5 py-1 text-[11px]"
                          >
                            <CheckCircle2 className="h-3 w-3" /> Duyệt tay đơn
                          </SquishyButton>
                        )}
                        {ord.status !== "PENDING" && (
                          <SquishyButton
                            variant="secondary"
                            sound="pop"
                            disabled={busy}
                            onClick={() =>
                              void runAction({
                                action: "RESEND_ORDER_MAIL",
                                orderCode: ord.orderCode,
                              })
                            }
                            className="px-2.5 py-1 text-[11px]"
                          >
                            <RotateCcw className="h-3 w-3" /> Phát lại vào Hòm
                            thư
                          </SquishyButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === "tickets" && (
        <section className="space-y-4">
          <PastelCard className="flex flex-wrap items-center justify-between gap-3 p-4">
            <div className="space-y-0.5">
              <h2 className="text-sm font-black text-[#2a2529]">
                Mức Quà Đền Bù Nhanh Khi Đóng Ticket
              </h2>
              <p className="text-xs text-[#635c64]">
                Bấm “Gửi Quà Đền Bù” sẽ đẩy thư +1 Bánh Quy và số Xu/KC cấu hình
                vào Hòm thư của chủ Ticket.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
              <label className="flex items-center gap-1">
                <span>Xu:</span>
                <input
                  type="number"
                  value={compCoins}
                  onChange={(e) => setCompCoins(Number(e.target.value) || 0)}
                  className="w-20 rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-2.5 py-1 text-xs font-black"
                />
              </label>
              <label className="flex items-center gap-1">
                <span>Kim Cương:</span>
                <input
                  type="number"
                  value={compDiamonds}
                  onChange={(e) => setCompDiamonds(Number(e.target.value) || 0)}
                  className="w-16 rounded-xl border border-[#d9cfc3] bg-[#faf7f2] px-2.5 py-1 text-xs font-black"
                />
              </label>
            </div>
          </PastelCard>

          <div className="grid gap-4 md:grid-cols-2">
            {data?.tickets.map((tkt) => (
              <PastelCard key={tkt.id} className="space-y-3">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-mono font-bold text-[#635c64]">
                    {tkt.id} • {tkt.userEmail}
                  </span>
                  <span className="rounded-full border border-[#e4ddd4] bg-[#faf7f2] px-2.5 py-0.5 text-[10px] font-black text-[#2a2529]">
                    {tkt.status}
                  </span>
                </div>
                <h3 className="text-sm font-black text-[#2a2529]">
                  {tkt.subject}
                </h3>
                <p className="text-xs text-[#635c64]">{tkt.message}</p>
                {tkt.orderCode && (
                  <p className="font-mono text-[11px] font-bold text-[#5946b2]">
                    Mã đơn liên quan: {tkt.orderCode}
                  </p>
                )}
                {tkt.adminNote && (
                  <p className="rounded-xl border border-[#b7e2d5] bg-[#eaf7f2] px-2.5 py-1.5 text-xs font-bold text-[#257a63]">
                    Ghi chú Admin: {tkt.adminNote}
                  </p>
                )}
                <div className="flex flex-wrap gap-2 pt-1">
                  <SquishyButton
                    variant="primary"
                    sound="chime"
                    disabled={busy}
                    onClick={() =>
                      void runAction({
                        action: "COMPENSATE_USER",
                        ticketId: tkt.id,
                        targetUserId: tkt.userId,
                        targetEmail: tkt.userEmail,
                        coins: compCoins,
                        diamonds: compDiamonds,
                      })
                    }
                    className="px-3 py-1.5 text-xs"
                  >
                    <Gift className="h-3.5 w-3.5" /> Gửi Quà Đền Bù
                  </SquishyButton>
                  <SquishyButton
                    variant="secondary"
                    sound="pop"
                    disabled={busy}
                    onClick={() =>
                      void runAction({
                        action: "RESOLVE_TICKET",
                        ticketId: tkt.id,
                        note: "Đã kiểm tra & xác nhận xử lý xong.",
                      })
                    }
                    className="px-3 py-1.5 text-xs"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Đóng Ticket
                  </SquishyButton>
                  <SquishyButton
                    variant="ghost"
                    sound="pop"
                    disabled={busy}
                    onClick={() =>
                      void runAction({
                        action: "REJECT_TICKET",
                        ticketId: tkt.id,
                        note: "Không đủ thông tin đối soát giao dịch.",
                      })
                    }
                    className="px-3 py-1.5 text-xs"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Từ chối
                  </SquishyButton>
                </div>
              </PastelCard>
            ))}
          </div>
        </section>
      )}

      {tab === "giftcodes" && (
        <section className="grid gap-4 md:grid-cols-2">
          {data?.giftCodes.map((gc) => (
            <PastelCard
              key={gc.code}
              className="flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-mono text-sm font-black text-[#c93b6b]">
                  {gc.code}
                </p>
                <p className="text-xs font-bold text-[#2a2529]">{gc.title}</p>
                <p className="text-[11px] text-[#635c64]">
                  +{gc.coins} Xu, +{gc.diamonds} KC • Đã dùng {gc.usageCount}/
                  {gc.maxUses}
                </p>
              </div>
              <SquishyButton
                variant={gc.active ? "secondary" : "primary"}
                sound="pop"
                disabled={busy}
                onClick={() =>
                  void runAction({
                    action: "TOGGLE_GIFTCODE",
                    giftCode: gc.code,
                  })
                }
                className="px-3.5 py-2 text-xs"
              >
                {gc.active ? "Đang MỞ (Bấm Khóa)" : "Đang KHÓA (Bấm Mở)"}
              </SquishyButton>
            </PastelCard>
          ))}
        </section>
      )}

      {tab === "audit" && (
        <section aria-labelledby="audit-title" className="space-y-3">
          <h2 id="audit-title" className="text-base font-black text-[#2a2529]">
            Nhật Ký Đối Soát Bảo Mật (`AdminAuditLog`)
          </h2>
          <div
            className="mochi-table-wrapper"
            tabIndex={0}
            role="region"
            aria-labelledby="audit-title"
          >
            <table
              className="mochi-table"
              style={
                {
                  "--label-1": '"Admin"',
                  "--label-2": '"Đối Tượng"',
                  "--label-3": '"Mô Tả"',
                  "--label-4": '"Thời Gian"',
                } as CSSProperties
              }
            >
              <caption>Ghi nhận mọi thao tác quản trị theo thời gian thực</caption>
              <thead>
                <tr>
                  <th scope="col">Hành Động</th>
                  <th scope="col">Admin</th>
                  <th scope="col">Đối Tượng</th>
                  <th scope="col">Chi Tiết</th>
                  <th scope="col">Thời Gian</th>
                </tr>
              </thead>
              <tbody>
                {data?.auditLogs.map((log) => (
                  <tr key={log.id}>
                    <th scope="row" className="font-mono text-xs text-[#c93b6b]">
                      {log.action}
                    </th>
                    <td className="text-xs font-bold">{log.adminEmail}</td>
                    <td className="font-mono text-xs">{log.targetRef}</td>
                    <td className="text-xs text-[#635c64]">{log.summary}</td>
                    <td className="text-xs text-[#635c64]">
                      {new Date(log.createdAt).toLocaleString("vi-VN")}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </main>
  );
}
