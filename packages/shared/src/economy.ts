export interface MailAttachment {
  coins?: number;
  diamonds?: number;
  giftId?: string;
  giftQty?: number;
}

export interface MailMessage {
  id: string;
  sourceType: "welcome" | "giftcode" | "quest" | "order" | "admin";
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  claimed: boolean;
  orderId?: string;
  attachment: MailAttachment;
}

export interface GiftCodeDef {
  code: string;
  title: string;
  description: string;
  attachment: MailAttachment;
}

export const GIFT_CODES: readonly GiftCodeDef[] = [
  {
    code: "MOCHIMATE2026",
    title: "Quà Ra Mắt MochiMate 2026",
    description: "Tri ân những chủ nhân đầu tiên đồng hành cùng Mochi Berry & Luna Noctis!",
    attachment: {
      coins: 350,
      diamonds: 15,
      giftId: "butter_cookie",
      giftQty: 2,
    },
  },
  {
    code: "LUNANOCTIS",
    title: "Quà Học Viện Tinh Tú Arcana Club",
    description: "Luna Noctis gửi tặng bánh tart việt quất và Xu tinh tú.",
    attachment: {
      coins: 200,
      diamonds: 10,
      giftId: "blueberry_tart",
      giftQty: 2,
    },
  },
  {
    code: "SHIMEJIFREE",
    title: "Quà Trải Nghiệm Shimeji Desktop",
    description: "Quà tiếp sức khi cho bé đi dạo trên màn hình Windows!",
    attachment: {
      coins: 250,
      diamonds: 8,
      giftId: "plush_bear",
      giftQty: 1,
    },
  },
] as const;

export interface DailyQuestDef {
  id: string;
  title: string;
  description: string;
  target: number;
  reward: MailAttachment;
}

export const DAILY_QUESTS: readonly DailyQuestDef[] = [
  {
    id: "quest_pet_3",
    title: "Xoa đầu bé 3 lần",
    description: "Chạm hoặc xoa phần đầu/tai để bé vui vẻ hôm nay.",
    target: 3,
    reward: { coins: 120, diamonds: 5 },
  },
  {
    id: "quest_feed_1",
    title: "Đút 1 món quà cho bé",
    description: "Kéo thả hoặc tặng 1 món ăn/quà trong Túi Quà.",
    target: 1,
    reward: { coins: 100, diamonds: 5, giftId: "butter_cookie", giftQty: 2 },
  },
  {
    id: "quest_pomo_1",
    title: "Hoàn thành 1 phiên Pomodoro",
    description: "Ngồi tập trung cùng bé tại Phòng Lofi (/room).",
    target: 1,
    reward: { coins: 180, diamonds: 10 },
  },
] as const;

export function createStarterMailbox(): MailMessage[] {
  return [
    {
      id: "mail-welcome-01",
      sourceType: "welcome",
      title: "Thư Chào Mừng Tân Thủ MochiMate",
      body: "Chào mừng cậu gia nhập MochiMate! Nhận ngay Xu, Kim Cương và Nhẫn Khế Ước để làm quen với Mochi Berry & Luna Noctis nhé.",
      createdAt: "Hôm nay",
      read: false,
      claimed: false,
      attachment: {
        coins: 300,
        diamonds: 12,
        giftId: "blueberry_tart",
        giftQty: 1,
      },
    },
    {
      id: "mail-shimeji-02",
      sourceType: "admin",
      title: "Quà Ra Mắt Shimeji Desktop & Multi-Layer",
      body: "Cảm ơn cậu đã thử nghiệm chế độ Shimeji đi trên màn hình Windows và animation nhiều lớp!",
      createdAt: "Hôm nay",
      read: false,
      claimed: false,
      attachment: {
        coins: 200,
        diamonds: 8,
        giftId: "boba_tea",
        giftQty: 1,
      },
    },
  ];
}

export interface RedeemGiftCodeOutcome {
  ok: boolean;
  reason?: "empty" | "not_found" | "already_redeemed";
  message: string;
  mail?: MailMessage;
  normalizedCode?: string;
}

/**
 * Validates and builds a Mailbox delivery for a Giftcode with idempotent duplicate protection.
 */
export function redeemGiftCodePure(
  rawCode: string,
  redeemedCodes: readonly string[]
): RedeemGiftCodeOutcome {
  const normalized = rawCode.trim().toUpperCase();
  if (!normalized) {
    return {
      ok: false,
      reason: "empty",
      message: "Hãy nhập mã Giftcode trước khi bấm nhận nha!",
    };
  }
  if (redeemedCodes.includes(normalized)) {
    return {
      ok: false,
      reason: "already_redeemed",
      message: `Mã ${normalized} đã được sử dụng trước đó rồi.`,
    };
  }
  const found = GIFT_CODES.find((g) => g.code === normalized);
  if (!found) {
    return {
      ok: false,
      reason: "not_found",
      message: `Mã "${normalized}" không tồn tại hoặc đã hết hạn.`,
    };
  }

  return {
    ok: true,
    normalizedCode: normalized,
    message: `Đã gửi quà từ mã ${normalized} vào Hòm Thư! Bấm "Nhận Quà" để mở nhé.`,
    mail: {
      id: `mail-code-${normalized}-${Date.now()}`,
      sourceType: "giftcode",
      title: found.title,
      body: `${found.description} (Mã: ${normalized})`,
      createdAt: "Vừa xong",
      read: false,
      claimed: false,
      attachment: { ...found.attachment },
    },
  };
}

export interface ClaimMailboxOutcome {
  nextMailbox: MailMessage[];
  claimedCount: number;
  coinsAdded: number;
  diamondsAdded: number;
  giftsAdded: Record<string, number>;
}

/**
 * Atomically claims unclaimed mailbox items, preventing double-claim exploits.
 */
export function claimMailAttachmentsPure(
  mailbox: readonly MailMessage[],
  targetIds?: readonly string[]
): ClaimMailboxOutcome {
  let claimedCount = 0;
  let coinsAdded = 0;
  let diamondsAdded = 0;
  const giftsAdded: Record<string, number> = {};

  const targetSet = targetIds ? new Set(targetIds) : null;

  const nextMailbox = mailbox.map((msg) => {
    const matches = targetSet ? targetSet.has(msg.id) : true;
    if (!matches || msg.claimed) {
      return msg;
    }

    claimedCount += 1;
    coinsAdded += msg.attachment.coins ?? 0;
    diamondsAdded += msg.attachment.diamonds ?? 0;
    if (msg.attachment.giftId && (msg.attachment.giftQty ?? 0) > 0) {
      giftsAdded[msg.attachment.giftId] =
        (giftsAdded[msg.attachment.giftId] ?? 0) + (msg.attachment.giftQty ?? 1);
    }

    return { ...msg, read: true, claimed: true };
  });

  return {
    nextMailbox,
    claimedCount,
    coinsAdded,
    diamondsAdded,
    giftsAdded,
  };
}

export interface ClaimQuestOutcome {
  ok: boolean;
  message: string;
  reward?: MailAttachment;
}

export function claimDailyQuestPure(
  questId: string,
  progressMap: Readonly<Record<string, number>>,
  claimedQuestIds: readonly string[]
): ClaimQuestOutcome {
  const def = DAILY_QUESTS.find((q) => q.id === questId);
  if (!def) {
    return { ok: false, message: "Nhiệm vụ không tồn tại." };
  }
  if (claimedQuestIds.includes(questId)) {
    return { ok: false, message: "Nhiệm vụ này đã nhận thưởng hôm nay rồi." };
  }
  const current = progressMap[questId] ?? 0;
  if (current < def.target) {
    return {
      ok: false,
      message: `Chưa đạt mục tiêu (${current}/${def.target}). Tiếp tục nhé!`,
    };
  }
  return {
    ok: true,
    message: `Hoàn thành "${def.title}"! Nhận +${def.reward.coins ?? 0} Xu & +${def.reward.diamonds ?? 0} Kim Cương.`,
    reward: def.reward,
  };
}
