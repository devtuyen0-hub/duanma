import type { MailAttachment } from "./economy.js";

export type OrderStatus =
  | "PENDING"
  | "PAID"
  | "SENT_TO_MAILBOX"
  | "CLAIMED"
  | "FAILED";

export type TicketStatus = "OPEN" | "IN_REVIEW" | "RESOLVED" | "REJECTED";
export type UserRole = "USER" | "ADMIN";

export interface TopupPackage {
  id: string;
  name: string;
  priceVnd: number;
  coins: number;
  diamonds: number;
  bonusGiftId?: string;
  bonusGiftQty?: number;
  badge?: string;
  description: string;
}

export const TOPUP_PACKAGES: readonly TopupPackage[] = [
  {
    id: "pack_starter_tea",
    name: "Gói Trà Sữa Mở Đầu",
    priceVnd: 29000,
    coins: 300,
    diamonds: 15,
    bonusGiftId: "butter_cookie",
    bonusGiftQty: 2,
    badge: "Thử nghiệm",
    description: "300 Xu + 15 Kim Cương + 2 Bánh Quy Bơ Gấu gửi qua Hòm Thư.",
  },
  {
    id: "pack_atelier_plus",
    name: "Gói Xưởng Họa Sĩ",
    priceVnd: 79000,
    coins: 900,
    diamonds: 50,
    bonusGiftId: "boba_tea",
    bonusGiftQty: 2,
    badge: "Phổ biến (+14%)",
    description: "900 Xu + 50 Kim Cương + 2 Trà Sữa Dâu gửi qua Hòm Thư.",
  },
  {
    id: "pack_arcana_vip",
    name: "Gói Học Viện Tinh Tú",
    priceVnd: 199000,
    coins: 2450,
    diamonds: 160,
    bonusGiftId: "birthday_cake",
    bonusGiftQty: 1,
    badge: "Tối ưu SSR (+25%)",
    description: "2.450 Xu + 160 Kim Cương + 1 Bánh Kem Lễ Hội 3 Tầng.",
  },
] as const;

export interface OrderRecord {
  id: string;
  orderCode: string;
  userId: string;
  userEmail: string;
  packageId: string;
  packageName: string;
  amountVnd: number;
  status: OrderStatus;
  gateway: "PAYOS_VIETQR" | "MANUAL_ADMIN";
  gatewayRef: string | null;
  mailId: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ServerMailRecord {
  id: string;
  userId: string;
  sourceType: "order" | "admin" | "giftcode";
  title: string;
  sender: string;
  body: string;
  createdAt: string;
  expiresAt: string;
  attachment: MailAttachment;
  claimed: boolean;
  claimedAt: string | null;
  sourceOrderCode?: string;
}

export interface SupportTicketRecord {
  id: string;
  userId: string;
  userEmail: string;
  orderCode: string | null;
  category: "TOPUP_MISSING" | "MAIL_NOT_RECEIVED" | "BUG_REPORT" | "OTHER";
  subject: string;
  message: string;
  status: TicketStatus;
  adminNote: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface AdminAuditLogRecord {
  id: string;
  adminEmail: string;
  action:
    | "MANUAL_APPROVE_ORDER"
    | "RESEND_ORDER_MAIL"
    | "COMPENSATE_USER"
    | "RESOLVE_TICKET"
    | "REJECT_TICKET"
    | "TOGGLE_GIFTCODE"
    | "CREATE_GIFTCODE";
  targetRef: string;
  summary: string;
  createdAt: string;
}

export interface ManagedGiftCodeRecord {
  code: string;
  title: string;
  coins: number;
  diamonds: number;
  active: boolean;
  usageCount: number;
  maxUses: number;
}

export interface AuthUserSession {
  userId: string;
  email: string;
  displayName: string;
  role: UserRole;
  authMode: "supabase" | "local-demo";
}

export function generateOrderCode(
  date: Date = new Date(),
  randomSuffix?: string
): string {
  const yyyy = date.getUTCFullYear();
  const mm = String(date.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(date.getUTCDate()).padStart(2, "0");
  const suffix = (
    randomSuffix ??
    Math.floor(0x1000 + Math.random() * 0xefff)
      .toString(16)
      .toUpperCase()
  ).slice(0, 4);
  return `MC-${yyyy}${mm}${dd}-${suffix}`;
}

export function canonicalPayosPayloadString(input: {
  orderCode: string;
  amountVnd: number;
  gatewayRef: string;
  status: string;
}): string {
  return `amountVnd=${input.amountVnd}&gatewayRef=${input.gatewayRef}&orderCode=${input.orderCode}&status=${input.status}`;
}

export function buildPackageAttachment(pkg: TopupPackage): MailAttachment {
  return {
    coins: pkg.coins,
    diamonds: pkg.diamonds,
    ...(pkg.bonusGiftId && pkg.bonusGiftQty
      ? { giftId: pkg.bonusGiftId, giftQty: pkg.bonusGiftQty }
      : {}),
  };
}

export function isValidOrderTransition(
  from: OrderStatus,
  to: OrderStatus
): boolean {
  if (from === to) return false;
  switch (from) {
    case "PENDING":
      return to === "PAID" || to === "FAILED";
    case "PAID":
      return to === "SENT_TO_MAILBOX" || to === "FAILED";
    case "SENT_TO_MAILBOX":
      return to === "CLAIMED";
    case "FAILED":
      return to === "PAID";
    case "CLAIMED":
      return false;
  }
}
