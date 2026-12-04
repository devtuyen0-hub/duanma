"use client";

import {
  GIFT_CATALOG,
  claimDailyQuestPure,
  claimMailAttachmentsPure,
  computeBondProgress,
  createStarterMailbox,
  evaluateGiftForChibi,
  getGiftById,
  redeemGiftCodePure,
  totalXpForLevel,
  type ChibiCharacterProfile,
  type EquippedWardrobe,
  type GiftAffinity,
  type MailMessage,
} from "@mochimate/shared";
import { useSyncExternalStore } from "react";
import { CHIBI_CATALOG } from "@/features/chibi-catalog";

const STORAGE_KEY = "mochimate_companion_state_v1";

export interface DiaryEntry {
  id: string;
  timestamp: string;
  kind: "feed" | "milestone" | "pomodoro" | "gacha";
  text: string;
}

export interface ChibiSaveData {
  bondXp: number;
  wardrobe: EquippedWardrobe;
  diary: DiaryEntry[];
}

export interface LedgerEntry {
  id: string;
  timestamp: string;
  currency: "Xu" | "Kim Cương";
  delta: number;
  reason: string;
}

export interface CompanionSaveState {
  coins: number;
  diamonds: number;
  giftInventory: Record<string, number>;
  lastDailyClaimDate: string | null;
  activeRoomChibiId: string;
  perChibi: Record<string, ChibiSaveData>;
  mailbox: MailMessage[];
  redeemedCodes: string[];
  dailyQuestDate: string;
  questProgress: Record<string, number>;
  claimedQuestIds: string[];
  ledger: LedgerEntry[];
}

function createInitialPerChibi(): Record<string, ChibiSaveData> {
  const map: Record<string, ChibiSaveData> = {};
  for (const profile of CHIBI_CATALOG) {
    map[profile.id] = {
      bondXp: totalXpForLevel(5),
      wardrobe: {
        outfitId: profile.outfits[0]?.id ?? "",
        headwearId: null,
        eyewearId: null,
        handheldId: null,
      },
      diary: [
        {
          id: `init-${profile.id}`,
          timestamp: "Hôm nay",
          kind: "milestone",
          text: `Gặp gỡ ${profile.name} lần đầu tiên tại MochiMate!`,
        },
      ],
    };
  }
  return map;
}

const DEFAULT_STATE: CompanionSaveState = {
  coins: 420,
  diamonds: 20,
  giftInventory: {
    butter_cookie: 3,
    strawberry_milk: 2,
    dark_espresso: 1,
    boba_tea: 2,
    blueberry_tart: 2,
    extra_sweet_candy: 1,
    music_box: 1,
    plush_bear: 1,
    birthday_cake: 1,
    bond_ring: 1,
  },
  lastDailyClaimDate: null,
  activeRoomChibiId: "luna-noctis",
  perChibi: createInitialPerChibi(),
  mailbox: createStarterMailbox(),
  redeemedCodes: [],
  dailyQuestDate: "2026-12-04",
  questProgress: {},
  claimedQuestIds: [],
  ledger: [
    {
      id: "ledger-init",
      timestamp: "Ban đầu",
      currency: "Xu",
      delta: 420,
      reason: "Quà khởi tạo tài khoản MochiMate",
    },
  ],
};

let currentState: CompanionSaveState = DEFAULT_STATE;
let hydratedFromStorage = false;
const listeners = new Set<() => void>();

function ensureHydrated() {
  if (hydratedFromStorage || typeof window === "undefined") return;
  hydratedFromStorage = true;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw) as Partial<CompanionSaveState>;
    const mergedPerChibi = { ...createInitialPerChibi(), ...(parsed.perChibi ?? {}) };
    // Ensure newly added wardrobe slots exist on older saved states
    for (const profile of CHIBI_CATALOG) {
      const existing = mergedPerChibi[profile.id];
      if (existing) {
        mergedPerChibi[profile.id] = {
          ...existing,
          wardrobe: {
            outfitId: existing.wardrobe?.outfitId || (profile.outfits[0]?.id ?? ""),
            headwearId: existing.wardrobe?.headwearId ?? null,
            eyewearId: existing.wardrobe?.eyewearId ?? null,
            handheldId: existing.wardrobe?.handheldId ?? null,
          },
          diary: Array.isArray(existing.diary) ? existing.diary : [],
        };
      }
    }
    const today = new Date().toISOString().slice(0, 10);
    const sameQuestDay = parsed.dailyQuestDate === today;

    currentState = {
      coins: typeof parsed.coins === "number" ? parsed.coins : DEFAULT_STATE.coins,
      diamonds:
        typeof parsed.diamonds === "number"
          ? parsed.diamonds
          : DEFAULT_STATE.diamonds,
      giftInventory: {
        ...DEFAULT_STATE.giftInventory,
        ...(parsed.giftInventory ?? {}),
      },
      lastDailyClaimDate: parsed.lastDailyClaimDate ?? null,
      activeRoomChibiId:
        parsed.activeRoomChibiId ?? DEFAULT_STATE.activeRoomChibiId,
      perChibi: mergedPerChibi,
      mailbox: Array.isArray(parsed.mailbox)
        ? parsed.mailbox
        : createStarterMailbox(),
      redeemedCodes: Array.isArray(parsed.redeemedCodes)
        ? parsed.redeemedCodes
        : [],
      dailyQuestDate: today,
      questProgress:
        sameQuestDay && parsed.questProgress ? parsed.questProgress : {},
      claimedQuestIds:
        sameQuestDay && Array.isArray(parsed.claimedQuestIds)
          ? parsed.claimedQuestIds
          : [],
      ledger: Array.isArray(parsed.ledger) ? parsed.ledger : DEFAULT_STATE.ledger,
    };
  } catch {
    currentState = DEFAULT_STATE;
  }
}

function commitState(next: CompanionSaveState) {
  currentState = next;
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore private-mode storage quota warnings
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  ensureHydrated();
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getSnapshot(): CompanionSaveState {
  ensureHydrated();
  return currentState;
}

function getServerSnapshot(): CompanionSaveState {
  return DEFAULT_STATE;
}

function nowTimeLabel(): string {
  const d = new Date();
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
}

function getOrCreateChibiSave(
  state: CompanionSaveState,
  profile: ChibiCharacterProfile
): ChibiSaveData {
  return (
    state.perChibi[profile.id] ?? {
      bondXp: totalXpForLevel(5),
      wardrobe: {
        outfitId: profile.outfits[0]?.id ?? "",
        headwearId: null,
        eyewearId: null,
        handheldId: null,
      },
      diary: [],
    }
  );
}

export function setActiveRoomChibiId(chibiId: string) {
  const s = getSnapshot();
  commitState({ ...s, activeRoomChibiId: chibiId });
}

export function updateChibiWardrobe(
  profile: ChibiCharacterProfile,
  wardrobe: EquippedWardrobe
) {
  const s = getSnapshot();
  const prev = getOrCreateChibiSave(s, profile);
  commitState({
    ...s,
    perChibi: {
      ...s.perChibi,
      [profile.id]: { ...prev, wardrobe },
    },
  });
}

export interface FeedGiftOutcome {
  ok: boolean;
  xpGained: number;
  affinity: GiftAffinity;
  newLevel: number;
  leveledUp: boolean;
  awakenedNow: boolean;
  isSpecialSsr: boolean;
  dialogue: string;
}

export function feedGiftToChibi(
  profile: ChibiCharacterProfile,
  giftId: string
): FeedGiftOutcome {
  const s = getSnapshot();
  const gift = getGiftById(giftId);
  const count = s.giftInventory[giftId] ?? 0;
  if (!gift || count <= 0) {
    return {
      ok: false,
      xpGained: 0,
      affinity: "normal",
      newLevel: 1,
      leveledUp: false,
      awakenedNow: false,
      isSpecialSsr: false,
      dialogue: "Túi quà đã hết món này rồi, vào Cửa Hàng Xu mua thêm nhé!",
    };
  }

  const prev = getOrCreateChibiSave(s, profile);
  const beforeProg = computeBondProgress(
    prev.bondXp,
    profile.awakening.maxBondLevel
  );
  const evalResult = evaluateGiftForChibi(gift, profile.id);
  const nextXp = prev.bondXp + evalResult.xp;
  const afterProg = computeBondProgress(nextXp, profile.awakening.maxBondLevel);

  const newDiaryEntries: DiaryEntry[] = [
    {
      id: `feed-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: nowTimeLabel(),
      kind: "feed",
      text:
        evalResult.affinity === "favorite"
          ? `Thích mê ${gift.name}! (+${evalResult.xp} Hảo Cảm x2)`
          : evalResult.affinity === "disliked"
            ? `Nhăn mặt khi thử ${gift.name}... (+${evalResult.xp} Hảo Cảm x0.5)`
            : `Thưởng thức ${gift.name} ngon lành (+${evalResult.xp} Hảo Cảm)`,
    },
  ];

  const leveledUp = afterProg.level > beforeProg.level;
  const awakenedNow =
    beforeProg.level < profile.awakening.maxBondLevel &&
    afterProg.level >= profile.awakening.maxBondLevel;

  if (awakenedNow) {
    newDiaryEntries.unshift({
      id: `awakened-${Date.now()}`,
      timestamp: nowTimeLabel(),
      kind: "milestone",
      text: `Đạt Lv.${profile.awakening.maxBondLevel}! Thức tỉnh ${profile.awakening.title2D}!`,
    });
  } else if (leveledUp) {
    newDiaryEntries.unshift({
      id: `lvl-${afterProg.level}-${Date.now()}`,
      timestamp: nowTimeLabel(),
      kind: "milestone",
      text: `Lên cấp Hảo Cảm Lv.${afterProg.level}!`,
    });
  }

  const isSpecialSsr = gift.rarity === "SSR" || gift.rarity === "LIMITED";
  const dialogue =
    evalResult.affinity === "favorite"
      ? `Ôi ${gift.name} tủ của tớ đây rồi!! Ngon xỉu luôn (+${evalResult.xp} EXP x2)!`
      : evalResult.affinity === "disliked"
        ? `Ơ... món ${gift.name} hơi không hợp gu tớ lắm đâu nha... (+${evalResult.xp} EXP)`
        : `Cảm ơn cậu tặng ${gift.name} nhé, ngon lắm luôn~ (+${evalResult.xp} EXP)`;

  const feedBonusCoins = evalResult.affinity === "favorite" ? 15 : 8;
  commitState({
    ...s,
    coins: s.coins + feedBonusCoins,
    giftInventory: {
      ...s.giftInventory,
      [giftId]: count - 1,
    },
    questProgress: {
      ...s.questProgress,
      quest_feed_1: (s.questProgress.quest_feed_1 ?? 0) + 1,
    },
    ledger: [
      {
        id: `led-feed-${Date.now()}`,
        timestamp: nowTimeLabel(),
        currency: "Xu" as const,
        delta: feedBonusCoins,
        reason: `Đút ${gift.name} cho ${profile.name}`,
      },
      ...s.ledger,
    ].slice(0, 40),
    perChibi: {
      ...s.perChibi,
      [profile.id]: {
        ...prev,
        bondXp: nextXp,
        diary: [...newDiaryEntries, ...prev.diary].slice(0, 20),
      },
    },
  });

  return {
    ok: true,
    xpGained: evalResult.xp,
    affinity: evalResult.affinity,
    newLevel: afterProg.level,
    leveledUp,
    awakenedNow,
    isSpecialSsr,
    dialogue,
  };
}

export function jumpChibiBondLevel(
  profile: ChibiCharacterProfile,
  targetLevel: number
) {
  const s = getSnapshot();
  const prev = getOrCreateChibiSave(s, profile);
  const targetXp = Math.max(prev.bondXp, totalXpForLevel(targetLevel));
  const prog = computeBondProgress(targetXp, profile.awakening.maxBondLevel);

  const entry: DiaryEntry = {
    id: `test-lvl-${Date.now()}`,
    timestamp: nowTimeLabel(),
    kind: "milestone",
    text: `Mở khóa cột mốc Hảo Cảm Lv.${prog.level} (${prog.level >= profile.awakening.maxBondLevel ? "Thức Tỉnh 2D!" : "Mở phụ kiện mới"})`,
  };

  commitState({
    ...s,
    perChibi: {
      ...s.perChibi,
      [profile.id]: {
        ...prev,
        bondXp: targetXp,
        diary: [entry, ...prev.diary].slice(0, 20),
      },
    },
  });
}

export function buyGiftWithCoins(giftId: string): { ok: boolean; message: string } {
  const s = getSnapshot();
  const gift = getGiftById(giftId);
  if (!gift) return { ok: false, message: "Không tìm thấy vật phẩm." };
  if (s.coins < gift.costCoins) {
    return {
      ok: false,
      message: `Cần ${gift.costCoins} Xu (hiện có ${s.coins} Xu). Học Pomodoro ở /room để nhận thêm Xu nha!`,
    };
  }
  commitState({
    ...s,
    coins: s.coins - gift.costCoins,
    giftInventory: {
      ...s.giftInventory,
      [giftId]: (s.giftInventory[giftId] ?? 0) + 1,
    },
  });
  return { ok: true, message: `Đã mua 1x ${gift.name}!` };
}

export function claimDailySupplyBox(): { claimed: boolean; message: string } {
  const s = getSnapshot();
  const today = new Date().toISOString().slice(0, 10);
  if (s.lastDailyClaimDate === today) {
    return {
      claimed: false,
      message: "Hôm nay cậu đã nhận Túi Quà Ngày rồi. Mai quay lại hoặc cày Pomodoro nhận thêm Xu nhé!",
    };
  }
  commitState({
    ...s,
    coins: s.coins + 200,
    lastDailyClaimDate: today,
    giftInventory: {
      ...s.giftInventory,
      butter_cookie: (s.giftInventory.butter_cookie ?? 0) + 2,
      boba_tea: (s.giftInventory.boba_tea ?? 0) + 1,
      blueberry_tart: (s.giftInventory.blueberry_tart ?? 0) + 1,
    },
  });
  return {
    claimed: true,
    message: "Nhận Túi Quà Ngày thành công: +200 Xu, +2 Bánh Quy Bơ, +1 Trà Sữa & +1 Tart Việt Quất!",
  };
}

export function rewardPomodoroSession(
  profile: ChibiCharacterProfile,
  coinsReward: number,
  xpReward: number
) {
  const s = getSnapshot();
  const prev = getOrCreateChibiSave(s, profile);
  const nextXp = prev.bondXp + xpReward;
  const prog = computeBondProgress(nextXp, profile.awakening.maxBondLevel);

  const entry: DiaryEntry = {
    id: `pomo-${Date.now()}`,
    timestamp: nowTimeLabel(),
    kind: "pomodoro",
    text: `Hoàn thành phiên tập trung cùng ${profile.name}: +${coinsReward} Xu, +${xpReward} Hảo Cảm (Lv.${prog.level}).`,
  };

  commitState({
    ...s,
    coins: s.coins + coinsReward,
    questProgress: {
      ...s.questProgress,
      quest_pomo_1: (s.questProgress.quest_pomo_1 ?? 0) + 1,
    },
    ledger: [
      {
        id: `led-pomo-${Date.now()}`,
        timestamp: nowTimeLabel(),
        currency: "Xu" as const,
        delta: coinsReward,
        reason: `Hoàn thành Pomodoro cùng ${profile.name}`,
      },
      ...s.ledger,
    ].slice(0, 40),
    perChibi: {
      ...s.perChibi,
      [profile.id]: {
        ...prev,
        bondXp: nextXp,
        diary: [entry, ...prev.diary].slice(0, 20),
      },
    },
  });
}

export interface BlindBoxRollResult {
  ok: boolean;
  rarity: "R" | "SR" | "SSR";
  rewardName: string;
  rewardSubtext: string;
  chibiProfile?: ChibiCharacterProfile;
  giftId?: string;
}

export function rollBlindBoxGacha(costCoins = 150): BlindBoxRollResult {
  const s = getSnapshot();
  if (s.coins < costCoins) {
    return {
      ok: false,
      rarity: "R",
      rewardName: "Chưa đủ Xu",
      rewardSubtext: `Cần ${costCoins} Xu (hiện có ${s.coins} Xu).`,
    };
  }

  const roll = Math.random();
  const nextCoins = s.coins - costCoins;

  if (roll < 0.25) {
    // SSR Tier: Companion cameo or SSR gift
    const picked = CHIBI_CATALOG[Math.floor(Math.random() * CHIBI_CATALOG.length)];
    const prev = getOrCreateChibiSave(s, picked);
    const bonusXp = 90;
    const entry: DiaryEntry = {
      id: `gacha-${Date.now()}`,
      timestamp: nowTimeLabel(),
      kind: "gacha",
      text: `Mở Hộp Mù trúng SSR ${picked.name}! (+${bonusXp} Hảo Cảm)`,
    };
    commitState({
      ...s,
      coins: nextCoins,
      perChibi: {
        ...s.perChibi,
        [picked.id]: {
          ...prev,
          bondXp: prev.bondXp + bonusXp,
          diary: [entry, ...prev.diary].slice(0, 20),
        },
      },
    });
    return {
      ok: true,
      rarity: "SSR",
      rewardName: `${picked.name} (SSR Companion Boost)`,
      rewardSubtext: `+${bonusXp} Hảo Cảm trực tiếp cho ${picked.name}!`,
      chibiProfile: picked,
    };
  }

  const giftPool = GIFT_CATALOG.filter((g) =>
    roll < 0.58 ? g.rarity === "SR" || g.rarity === "SSR" : g.rarity === "R"
  );
  const chosenGift =
    giftPool[Math.floor(Math.random() * giftPool.length)] ?? GIFT_CATALOG[0];

  commitState({
    ...s,
    coins: nextCoins,
    giftInventory: {
      ...s.giftInventory,
      [chosenGift.id]: (s.giftInventory[chosenGift.id] ?? 0) + 1,
    },
  });

  return {
    ok: true,
    rarity:
      chosenGift.rarity === "SSR" || chosenGift.rarity === "LIMITED"
        ? "SSR"
        : chosenGift.rarity === "SR"
          ? "SR"
          : "R",
    rewardName: `1x ${chosenGift.name}`,
    rewardSubtext: chosenGift.description,
    giftId: chosenGift.id,
  };
}

export function recordHeadPetQuest() {
  const s = getSnapshot();
  const nextCount = (s.questProgress.quest_pet_3 ?? 0) + 1;
  commitState({
    ...s,
    questProgress: {
      ...s.questProgress,
      quest_pet_3: nextCount,
    },
  });
}

export function claimMailById(mailId: string): {
  ok: boolean;
  message: string;
} {
  const s = getSnapshot();
  const res = claimMailAttachmentsPure(s.mailbox, [mailId]);
  if (res.claimedCount === 0) {
    return { ok: false, message: "Thư này đã nhận quà trước đó rồi." };
  }
  const nextInv = { ...s.giftInventory };
  for (const [gid, qty] of Object.entries(res.giftsAdded)) {
    nextInv[gid] = (nextInv[gid] ?? 0) + qty;
  }
  const newLedger: LedgerEntry[] = [...s.ledger];
  if (res.coinsAdded > 0) {
    newLedger.unshift({
      id: `led-mail-c-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Xu",
      delta: res.coinsAdded,
      reason: "Nhận quà từ Hòm Thư",
    });
  }
  if (res.diamondsAdded > 0) {
    newLedger.unshift({
      id: `led-mail-d-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Kim Cương",
      delta: res.diamondsAdded,
      reason: "Nhận quà từ Hòm Thư",
    });
  }
  commitState({
    ...s,
    coins: s.coins + res.coinsAdded,
    diamonds: s.diamonds + res.diamondsAdded,
    giftInventory: nextInv,
    mailbox: res.nextMailbox,
    ledger: newLedger.slice(0, 40),
  });
  return {
    ok: true,
    message: `Đã nhận quà: +${res.coinsAdded} Xu, +${res.diamondsAdded} Kim Cương!`,
  };
}

export function claimAllMailbox(): {
  claimedCount: number;
  message: string;
} {
  const s = getSnapshot();
  const res = claimMailAttachmentsPure(s.mailbox);
  if (res.claimedCount === 0) {
    return { claimedCount: 0, message: "Không còn thư chưa nhận quà nào!" };
  }
  const nextInv = { ...s.giftInventory };
  for (const [gid, qty] of Object.entries(res.giftsAdded)) {
    nextInv[gid] = (nextInv[gid] ?? 0) + qty;
  }
  const newLedger: LedgerEntry[] = [...s.ledger];
  if (res.coinsAdded > 0) {
    newLedger.unshift({
      id: `led-all-c-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Xu",
      delta: res.coinsAdded,
      reason: `Nhận tất cả (${res.claimedCount} thư)`,
    });
  }
  if (res.diamondsAdded > 0) {
    newLedger.unshift({
      id: `led-all-d-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Kim Cương",
      delta: res.diamondsAdded,
      reason: `Nhận tất cả (${res.claimedCount} thư)`,
    });
  }
  commitState({
    ...s,
    coins: s.coins + res.coinsAdded,
    diamonds: s.diamonds + res.diamondsAdded,
    giftInventory: nextInv,
    mailbox: res.nextMailbox,
    ledger: newLedger.slice(0, 40),
  });
  return {
    claimedCount: res.claimedCount,
    message: `Đã nhận ${res.claimedCount} thư: +${res.coinsAdded} Xu, +${res.diamondsAdded} Kim Cương!`,
  };
}

export function redeemGiftCodeToMailbox(rawCode: string): {
  ok: boolean;
  message: string;
} {
  const s = getSnapshot();
  const res = redeemGiftCodePure(rawCode, s.redeemedCodes);
  if (!res.ok || !res.mail || !res.normalizedCode) {
    return { ok: false, message: res.message };
  }
  commitState({
    ...s,
    redeemedCodes: [...s.redeemedCodes, res.normalizedCode],
    mailbox: [res.mail, ...s.mailbox],
  });
  return { ok: true, message: res.message };
}

export function claimDailyQuestReward(questId: string): {
  ok: boolean;
  message: string;
} {
  const s = getSnapshot();
  const res = claimDailyQuestPure(questId, s.questProgress, s.claimedQuestIds);
  if (!res.ok || !res.reward) {
    return { ok: false, message: res.message };
  }
  const addCoins = res.reward.coins ?? 0;
  const addDiamonds = res.reward.diamonds ?? 0;
  const nextInv = { ...s.giftInventory };
  if (res.reward.giftId && (res.reward.giftQty ?? 0) > 0) {
    nextInv[res.reward.giftId] =
      (nextInv[res.reward.giftId] ?? 0) + (res.reward.giftQty ?? 1);
  }
  const newLedger: LedgerEntry[] = [...s.ledger];
  if (addCoins > 0) {
    newLedger.unshift({
      id: `led-qc-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Xu",
      delta: addCoins,
      reason: `Nhiệm vụ ngày (${questId})`,
    });
  }
  if (addDiamonds > 0) {
    newLedger.unshift({
      id: `led-qd-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Kim Cương",
      delta: addDiamonds,
      reason: `Nhiệm vụ ngày (${questId})`,
    });
  }
  commitState({
    ...s,
    coins: s.coins + addCoins,
    diamonds: s.diamonds + addDiamonds,
    giftInventory: nextInv,
    claimedQuestIds: [...s.claimedQuestIds, questId],
    ledger: newLedger.slice(0, 40),
  });
  return { ok: true, message: res.message };
}

export function creditServerMailToLedger(input: {
  mailId: string;
  title: string;
  coins?: number;
  diamonds?: number;
  giftId?: string;
  giftQty?: number;
}): void {
  const s = getSnapshot();
  const addCoins = input.coins ?? 0;
  const addDiamonds = input.diamonds ?? 0;
  const nextInv = { ...s.giftInventory };
  if (input.giftId && (input.giftQty ?? 0) > 0) {
    nextInv[input.giftId] =
      (nextInv[input.giftId] ?? 0) + (input.giftQty ?? 1);
  }
  const newLedger: LedgerEntry[] = [...s.ledger];
  if (addCoins > 0) {
    newLedger.unshift({
      id: `led-srv-c-${input.mailId}-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Xu",
      delta: addCoins,
      reason: `Hòm thư Server: ${input.title}`,
    });
  }
  if (addDiamonds > 0) {
    newLedger.unshift({
      id: `led-srv-d-${input.mailId}-${Date.now()}`,
      timestamp: nowTimeLabel(),
      currency: "Kim Cương",
      delta: addDiamonds,
      reason: `Hòm thư Server: ${input.title}`,
    });
  }
  commitState({
    ...s,
    coins: s.coins + addCoins,
    diamonds: s.diamonds + addDiamonds,
    giftInventory: nextInv,
    ledger: newLedger.slice(0, 40),
  });
}

export function useCompanionStore() {
  const state = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return state;
}
