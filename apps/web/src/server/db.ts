import { promises as fs } from "node:fs";
import path from "node:path";
import {
  type AdminAuditLogRecord,
  buildPackageAttachment,
  generateOrderCode,
  GIFT_CODES,
  isValidOrderTransition,
  type ManagedGiftCodeRecord,
  type OrderRecord,
  type ServerMailRecord,
  type SupportTicketRecord,
  TOPUP_PACKAGES,
} from "@mochimate/shared";
import { verifyPayosWebhook } from "./crypto";

export interface LocalDbSchema {
  orders: OrderRecord[];
  mails: ServerMailRecord[];
  tickets: SupportTicketRecord[];
  auditLogs: AdminAuditLogRecord[];
  giftCodes: ManagedGiftCodeRecord[];
  processedGatewayRefs: string[];
}

function getDbFilePath(): string {
  return path.resolve(process.cwd(), ".mochimate-local-db.json");
}

function createInitialDb(): LocalDbSchema {
  const now = new Date();
  const earlier = new Date(now.getTime() - 1000 * 60 * 90).toISOString();
  const expire = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30).toISOString();
  const sampleOrderCode = "MC-20261204-88A1";
  const sampleMailId = "srv-mail-seed-1";

  return {
    orders: [
      {
        id: "ord-seed-1",
        orderCode: sampleOrderCode,
        userId: "user-demo-mochimate",
        userEmail: "demo@mochimate.app",
        packageId: "pack_starter_tea",
        packageName: "Gói Trà Sữa Mở Đầu",
        amountVnd: 29000,
        status: "SENT_TO_MAILBOX",
        gateway: "PAYOS_VIETQR",
        gatewayRef: "PAYOS-SEED-88A1",
        mailId: sampleMailId,
        createdAt: earlier,
        updatedAt: earlier,
      },
    ],
    mails: [
      {
        id: sampleMailId,
        userId: "user-demo-mochimate",
        sourceType: "order",
        title: `Đơn nạp ${sampleOrderCode} đã hoàn tất`,
        sender: "MochiMate Billing Center",
        body: "Cảm ơn bạn đã ủng hộ MochiMate! Quà từ gói Trà Sữa Mở Đầu đã được chuyển thẳng vào Hòm Thư an toàn.",
        createdAt: earlier,
        expiresAt: expire,
        attachment: {
          coins: 300,
          diamonds: 15,
          giftId: "butter_cookie",
          giftQty: 2,
        },
        claimed: false,
        claimedAt: null,
        sourceOrderCode: sampleOrderCode,
      },
    ],
    tickets: [
      {
        id: "tkt-seed-1",
        userId: "user-demo-mochimate",
        userEmail: "demo@mochimate.app",
        orderCode: sampleOrderCode,
        category: "MAIL_NOT_RECEIVED",
        subject: "Kiểm tra đồng bộ Hòm Thư sau thanh toán",
        message: "Mình vừa chuyển khoản gói Trà Sữa Mở Đầu, admin kiểm tra giúp mình nhé!",
        status: "OPEN",
        adminNote: null,
        createdAt: earlier,
        updatedAt: earlier,
      },
    ],
    auditLogs: [
      {
        id: "audit-seed-1",
        adminEmail: "system@mochimate.app",
        action: "CREATE_GIFTCODE",
        targetRef: "MOCHIMATE2026",
        summary: "Khởi tạo danh sách Giftcode & Sổ cái đối soát mặc định.",
        createdAt: earlier,
      },
    ],
    giftCodes: GIFT_CODES.map((gc) => ({
      code: gc.code,
      title: gc.title,
      coins: gc.attachment.coins ?? 0,
      diamonds: gc.attachment.diamonds ?? 0,
      active: true,
      usageCount: gc.code === "MOCHIMATE2026" ? 14 : 5,
      maxUses: 1000,
    })),
    processedGatewayRefs: ["PAYOS-SEED-88A1"],
  };
}

let writeMutex: Promise<void> = Promise.resolve();

async function readDbUnlocked(): Promise<LocalDbSchema> {
  const filePath = getDbFilePath();
  try {
    const raw = await fs.readFile(filePath, "utf8");
    const parsed = JSON.parse(raw) as LocalDbSchema;
    if (!parsed || !Array.isArray(parsed.orders)) {
      const fresh = createInitialDb();
      await fs.writeFile(filePath, JSON.stringify(fresh, null, 2), "utf8");
      return fresh;
    }
    return parsed;
  } catch {
    const fresh = createInitialDb();
    try {
      await fs.writeFile(filePath, JSON.stringify(fresh, null, 2), "utf8");
    } catch {
      // Ignore read-only disk fallback
    }
    return fresh;
  }
}

async function writeDbUnlocked(db: LocalDbSchema): Promise<void> {
  const filePath = getDbFilePath();
  const tmpPath = `${filePath}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(db, null, 2), "utf8");
  await fs.rename(tmpPath, filePath);
}

export async function runDbTransaction<T>(
  fn: (db: LocalDbSchema) => Promise<T> | T
): Promise<T> {
  let result!: T;
  const task = writeMutex.then(async () => {
    const db = await readDbUnlocked();
    result = await fn(db);
    await writeDbUnlocked(db);
  });
  writeMutex = task.then(
    () => undefined,
    () => undefined
  );
  await task;
  return result;
}

export async function readDbSnapshot(): Promise<LocalDbSchema> {
  await writeMutex;
  return readDbUnlocked();
}

export function createOrderInDb(
  db: LocalDbSchema,
  input: { userId: string; userEmail: string; packageId: string }
): { ok: true; order: OrderRecord } | { ok: false; error: string } {
  const pkg = TOPUP_PACKAGES.find((item) => item.id === input.packageId);
  if (!pkg) {
    return { ok: false, error: "Gói nạp không tồn tại." };
  }

  let orderCode = generateOrderCode();
  const existingCodes = new Set(db.orders.map((o) => o.orderCode));
  while (existingCodes.has(orderCode)) {
    orderCode = generateOrderCode();
  }

  const now = new Date().toISOString();
  const order: OrderRecord = {
    id: `ord-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    orderCode,
    userId: input.userId,
    userEmail: input.userEmail,
    packageId: pkg.id,
    packageName: pkg.name,
    amountVnd: pkg.priceVnd,
    status: "PENDING",
    gateway: "PAYOS_VIETQR",
    gatewayRef: null,
    mailId: null,
    createdAt: now,
    updatedAt: now,
  };

  db.orders.unshift(order);
  return { ok: true, order };
}

function pushOrderMailToDb(
  db: LocalDbSchema,
  order: OrderRecord,
  noteOverride?: string
): ServerMailRecord {
  const pkg =
    TOPUP_PACKAGES.find((p) => p.id === order.packageId) ?? TOPUP_PACKAGES[0];
  const now = new Date();
  const expire = new Date(now.getTime() + 1000 * 60 * 60 * 24 * 30);

  const mail: ServerMailRecord = {
    id: `srv-mail-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: order.userId,
    sourceType: "order",
    title: noteOverride
      ? `[Phát lại] Đơn nạp ${order.orderCode}`
      : `Đơn nạp ${order.orderCode} đã thanh toán`,
    sender: "MochiMate Billing Center",
    body:
      noteOverride ||
      `Thanh toán ${order.amountVnd.toLocaleString("vi-VN")}đ cho ${order.packageName} đã xác nhận. Mời bạn nhận quà trong Hòm Thư!`,
    createdAt: now.toISOString(),
    expiresAt: expire.toISOString(),
    attachment: buildPackageAttachment(pkg),
    claimed: false,
    claimedAt: null,
    sourceOrderCode: order.orderCode,
  };

  db.mails.unshift(mail);
  return mail;
}

export function processVerifiedPayosWebhookInDb(
  db: LocalDbSchema,
  input: {
    orderCode: string;
    amountVnd: number;
    gatewayRef: string;
    status: string;
    signature: string;
  }
):
  | {
      ok: true;
      idempotentDuplicate: boolean;
      order: OrderRecord;
      mail: ServerMailRecord | null;
      message: string;
    }
  | { ok: false; statusCode: number; error: string } {
  const validSig = verifyPayosWebhook(
    {
      orderCode: input.orderCode,
      amountVnd: input.amountVnd,
      gatewayRef: input.gatewayRef,
      status: input.status,
    },
    input.signature
  );
  if (!validSig) {
    return {
      ok: false,
      statusCode: 401,
      error: "Chữ ký HMAC-SHA256 PayOS không hợp lệ.",
    };
  }

  const order = db.orders.find((o) => o.orderCode === input.orderCode);
  if (!order) {
    return {
      ok: false,
      statusCode: 404,
      error: `Không tìm thấy đơn hàng ${input.orderCode}.`,
    };
  }

  if (db.processedGatewayRefs.includes(input.gatewayRef)) {
    return {
      ok: true,
      idempotentDuplicate: true,
      order,
      mail: null,
      message: `Webhook trùng gatewayRef=${input.gatewayRef} đã được bỏ qua an toàn (idempotent).`,
    };
  }

  if (order.amountVnd !== input.amountVnd) {
    return {
      ok: false,
      statusCode: 400,
      error: `Số tiền webhook (${input.amountVnd}) không khớp đơn (${order.amountVnd}).`,
    };
  }

  if (order.status === "SENT_TO_MAILBOX" || order.status === "CLAIMED") {
    db.processedGatewayRefs.push(input.gatewayRef);
    return {
      ok: true,
      idempotentDuplicate: true,
      order,
      mail: null,
      message: "Đơn đã giao vào Hòm thư trước đó, không phát trùng quà.",
    };
  }

  const now = new Date().toISOString();
  if (input.status !== "PAID") {
    if (isValidOrderTransition(order.status, "FAILED")) {
      order.status = "FAILED";
      order.gatewayRef = input.gatewayRef;
      order.updatedAt = now;
    }
    db.processedGatewayRefs.push(input.gatewayRef);
    return {
      ok: true,
      idempotentDuplicate: false,
      order,
      mail: null,
      message: `Cập nhật đơn ${order.orderCode} sang FAILED.`,
    };
  }

  if (!isValidOrderTransition(order.status, "PAID")) {
    return {
      ok: false,
      statusCode: 409,
      error: `Trạng thái đơn hiện tại (${order.status}) không thể chuyển sang PAID.`,
    };
  }

  order.status = "PAID";
  order.gatewayRef = input.gatewayRef;
  order.updatedAt = now;

  const mail = pushOrderMailToDb(db, order);
  order.status = "SENT_TO_MAILBOX";
  order.mailId = mail.id;
  order.updatedAt = new Date().toISOString();
  db.processedGatewayRefs.push(input.gatewayRef);

  return {
    ok: true,
    idempotentDuplicate: false,
    order,
    mail,
    message: `Đã xác thực PayOS & gửi quà đơn ${order.orderCode} vào Hòm thư!`,
  };
}

export function claimServerMailInDb(
  db: LocalDbSchema,
  input: { userId: string; mailId: string }
):
  | { ok: true; mail: ServerMailRecord; order: OrderRecord | null }
  | { ok: false; error: string } {
  const mail = db.mails.find(
    (m) => m.id === input.mailId && m.userId === input.userId
  );
  if (!mail) {
    return { ok: false, error: "Không tìm thấy thư thuộc tài khoản này." };
  }
  if (mail.claimed) {
    return { ok: false, error: "Thư này đã được nhận trước đó." };
  }

  const now = new Date().toISOString();
  mail.claimed = true;
  mail.claimedAt = now;

  let linkedOrder: OrderRecord | null = null;
  if (mail.sourceOrderCode) {
    const ord = db.orders.find((o) => o.orderCode === mail.sourceOrderCode);
    if (ord && ord.status === "SENT_TO_MAILBOX") {
      ord.status = "CLAIMED";
      ord.updatedAt = now;
    }
    linkedOrder = ord ?? null;
  }

  return { ok: true, mail, order: linkedOrder };
}

export function runAdminActionInDb(
  db: LocalDbSchema,
  input: {
    adminEmail: string;
    action:
      | "MANUAL_APPROVE_ORDER"
      | "RESEND_ORDER_MAIL"
      | "COMPENSATE_USER"
      | "RESOLVE_TICKET"
      | "REJECT_TICKET"
      | "TOGGLE_GIFTCODE";
    orderCode?: string;
    ticketId?: string;
    targetUserId?: string;
    targetEmail?: string;
    coins?: number;
    diamonds?: number;
    giftCode?: string;
    note?: string;
  }
): { ok: true; message: string } | { ok: false; error: string } {
  const now = new Date().toISOString();
  const auditId = `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

  if (input.action === "MANUAL_APPROVE_ORDER") {
    const ord = db.orders.find((o) => o.orderCode === input.orderCode);
    if (!ord) return { ok: false, error: "Không tìm thấy mã đơn." };
    if (ord.status === "SENT_TO_MAILBOX" || ord.status === "CLAIMED") {
      return { ok: false, error: "Đơn này đã được giao vào Hòm thư rồi." };
    }
    ord.status = "PAID";
    ord.gateway = "MANUAL_ADMIN";
    ord.gatewayRef = ord.gatewayRef ?? `MANUAL-${Date.now()}`;
    const mail = pushOrderMailToDb(db, ord);
    ord.status = "SENT_TO_MAILBOX";
    ord.mailId = mail.id;
    ord.updatedAt = now;

    db.auditLogs.unshift({
      id: auditId,
      adminEmail: input.adminEmail,
      action: "MANUAL_APPROVE_ORDER",
      targetRef: ord.orderCode,
      summary: `Duyệt tay đơn ${ord.orderCode} (${ord.userEmail}) & gửi vào Hòm thư.`,
      createdAt: now,
    });
    return {
      ok: true,
      message: `Đã duyệt tay đơn ${ord.orderCode} và đẩy quà vào Hòm thư.`,
    };
  }

  if (input.action === "RESEND_ORDER_MAIL") {
    const ord = db.orders.find((o) => o.orderCode === input.orderCode);
    if (!ord) return { ok: false, error: "Không tìm thấy mã đơn để phát lại." };
    if (ord.status === "PENDING") {
      return {
        ok: false,
        error: "Đơn vẫn đang PENDING, hãy dùng nút Duyệt tay đơn nếu đã nhận tiền.",
      };
    }

    const existingUnclaimed = db.mails.find(
      (m) => m.sourceOrderCode === ord.orderCode && !m.claimed
    );
    if (existingUnclaimed) {
      return {
        ok: false,
        error: "Người chơi vẫn đang có thư chưa nhận của đơn này trong Hòm thư.",
      };
    }

    const resentMail = pushOrderMailToDb(
      db,
      ord,
      input.note?.trim() ||
        `[CSKH Phát Lại] Admin phát lại gói ${ord.packageName} cho đơn ${ord.orderCode}.`
    );
    ord.status = "SENT_TO_MAILBOX";
    ord.mailId = resentMail.id;
    ord.updatedAt = now;

    db.auditLogs.unshift({
      id: auditId,
      adminEmail: input.adminEmail,
      action: "RESEND_ORDER_MAIL",
      targetRef: ord.orderCode,
      summary: `Phát lại thư quà đơn ${ord.orderCode} tới ${ord.userEmail}.`,
      createdAt: now,
    });
    return {
      ok: true,
      message: `Đã phát lại quà đơn ${ord.orderCode} vào Hòm thư của ${ord.userEmail}.`,
    };
  }

  if (input.action === "COMPENSATE_USER") {
    const targetUserId = input.targetUserId || "user-demo-mochimate";
    const targetEmail = input.targetEmail || "demo@mochimate.app";
    const coins = Math.max(0, Math.min(50000, Math.round(input.coins ?? 200)));
    const diamonds = Math.max(
      0,
      Math.min(5000, Math.round(input.diamonds ?? 10))
    );
    const expire = new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString();

    const mail: ServerMailRecord = {
      id: `srv-comp-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      userId: targetUserId,
      sourceType: "admin",
      title: "Quà Đền Bù & Tri Ân từ MochiMate CSKH",
      sender: `Admin (${input.adminEmail})`,
      body:
        input.note?.trim() ||
        "MochiMate gửi tặng bạn phần quà hỗ trợ bổ sung qua Hòm Thư. Chúc bạn làm việc thật vui!",
      createdAt: now,
      expiresAt: expire,
      attachment: {
        coins,
        diamonds,
        giftId: "butter_cookie",
        giftQty: 1,
      },
      claimed: false,
      claimedAt: null,
    };
    db.mails.unshift(mail);

    if (input.ticketId) {
      const tkt = db.tickets.find((t) => t.id === input.ticketId);
      if (tkt) {
        tkt.status = "RESOLVED";
        tkt.adminNote =
          input.note?.trim() ||
          `Đã gửi đền bù ${coins} Xu + ${diamonds} Kim Cương qua Hòm thư.`;
        tkt.updatedAt = now;
      }
    }

    db.auditLogs.unshift({
      id: auditId,
      adminEmail: input.adminEmail,
      action: "COMPENSATE_USER",
      targetRef: targetEmail,
      summary: `Gửi quà đền bù (${coins} Xu, ${diamonds} KC) tới ${targetEmail}.`,
      createdAt: now,
    });
    return {
      ok: true,
      message: `Đã gửi quà đền bù (+${coins} Xu, +${diamonds} KC) vào Hòm thư của ${targetEmail}.`,
    };
  }

  if (input.action === "RESOLVE_TICKET" || input.action === "REJECT_TICKET") {
    const tkt = db.tickets.find((t) => t.id === input.ticketId);
    if (!tkt) return { ok: false, error: "Không tìm thấy Ticket." };
    tkt.status = input.action === "RESOLVE_TICKET" ? "RESOLVED" : "REJECTED";
    tkt.adminNote = input.note?.trim() || "Admin đã xử lý yêu cầu.";
    tkt.updatedAt = now;

    db.auditLogs.unshift({
      id: auditId,
      adminEmail: input.adminEmail,
      action: input.action,
      targetRef: tkt.id,
      summary: `${input.action === "RESOLVE_TICKET" ? "Đóng" : "Từ chối"} ticket ${tkt.id}: ${tkt.adminNote}`,
      createdAt: now,
    });
    return { ok: true, message: `Đã cập nhật Ticket ${tkt.id}.` };
  }

  if (input.action === "TOGGLE_GIFTCODE") {
    const gc = db.giftCodes.find(
      (g) => g.code.toUpperCase() === (input.giftCode || "").toUpperCase()
    );
    if (!gc) return { ok: false, error: "Không tìm thấy Giftcode." };
    gc.active = !gc.active;
    db.auditLogs.unshift({
      id: auditId,
      adminEmail: input.adminEmail,
      action: "TOGGLE_GIFTCODE",
      targetRef: gc.code,
      summary: `${gc.active ? "Kích hoạt" : "Tạm khóa"} Giftcode ${gc.code}.`,
      createdAt: now,
    });
    return {
      ok: true,
      message: `Giftcode ${gc.code} hiện đang ${gc.active ? "MỞ" : "KHÓA"}.`,
    };
  }

  return { ok: false, error: "Hành động Admin không hợp lệ." };
}
