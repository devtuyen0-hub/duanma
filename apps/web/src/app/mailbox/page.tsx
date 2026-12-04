"use client";

import { DAILY_QUESTS, GIFT_CODES, getGiftById } from "@mochimate/shared";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gem,
  Gift,
  History,
  Mail,
  MailOpen,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  claimAllMailbox,
  claimDailyQuestReward,
  claimMailById,
  redeemGiftCodeToMailbox,
  useCompanionStore,
} from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { GiftVectorIcon } from "@/features/gifts-and-bond/components/GiftVectorIcon";

export default function MailboxAndQuestsPage() {
  const store = useCompanionStore();
  const [tab, setTab] = useState<"mailbox" | "quests" | "giftcode">("mailbox");
  const [codeInput, setCodeInput] = useState("");
  const [bannerMsg, setBannerMsg] = useState<string | null>(null);

  const unclaimedCount = store.mailbox.filter((m) => !m.claimed).length;

  const handleClaimMail = (id: string) => {
    const res = claimMailById(id);
    setBannerMsg(res.message);
  };

  const handleClaimAll = () => {
    const res = claimAllMailbox();
    setBannerMsg(res.message);
  };

  const handleRedeemCode = (e: React.FormEvent) => {
    e.preventDefault();
    const res = redeemGiftCodeToMailbox(codeInput);
    setBannerMsg(res.message);
    if (res.ok) {
      setCodeInput("");
      setTab("mailbox");
    }
  };

  const handleClaimQuest = (questId: string) => {
    const res = claimDailyQuestReward(questId);
    setBannerMsg(res.message);
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#d93d87]">
              Phase 5 Framework • Chống Bấm Đúp & Sổ Cái CreditLedger
            </p>
            <h1 className="text-2xl font-black">
              Hòm Thư Quà Tặng, Nhiệm Vụ Ngày & Giftcode
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5d6] px-3.5 py-1.5 text-xs font-black text-[#92400e]">
            <Coins className="h-3.5 w-3.5 text-[#d97706]" /> {store.coins} Xu
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ede9fe] px-3.5 py-1.5 text-xs font-black text-[#5b21b6]">
            <Gem className="h-3.5 w-3.5 text-[#7c3aed]" /> {store.diamonds} Kim
            Cương
          </span>
        </div>
      </header>

      <div className="flex flex-wrap gap-2">
        <SquishyButton
          variant={tab === "mailbox" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("mailbox")}
          className="px-4 py-2 text-xs"
        >
          <Mail className="h-3.5 w-3.5" />
          Hòm Thư {unclaimedCount > 0 ? `(${unclaimedCount} mới)` : ""}
        </SquishyButton>
        <SquishyButton
          variant={tab === "quests" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("quests")}
          className="px-4 py-2 text-xs"
        >
          <Trophy className="h-3.5 w-3.5" /> Nhiệm Vụ Ngày
        </SquishyButton>
        <SquishyButton
          variant={tab === "giftcode" ? "primary" : "secondary"}
          sound="boop"
          onClick={() => setTab("giftcode")}
          className="px-4 py-2 text-xs"
        >
          <Ticket className="h-3.5 w-3.5" /> Nhập Giftcode & Sổ Xu
        </SquishyButton>
      </div>

      {bannerMsg && (
        <div className="rounded-2xl border border-[#f4cde0] bg-white/95 px-4 py-3 text-xs font-extrabold text-[#d93d87] shadow-xs">
          {bannerMsg}
        </div>
      )}

      {tab === "mailbox" && (
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-bold text-[#7a627d]">
              Mọi quà tân thủ, Giftcode và quà sự kiện được phát an toàn qua Hòm
              Thư (chống nhận trùng 2 lần).
            </p>
            <SquishyButton
              variant="primary"
              sound="chime"
              disabled={unclaimedCount === 0}
              onClick={handleClaimAll}
              className="px-4 py-2 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" /> Nhận Tất Cả ({unclaimedCount})
            </SquishyButton>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            {store.mailbox.map((mail) => {
              const attachedGift = mail.attachment.giftId
                ? getGiftById(mail.attachment.giftId)
                : undefined;
              return (
                <PastelCard
                  key={mail.id}
                  className={`flex flex-col justify-between gap-4 ${
                    mail.claimed ? "opacity-70" : "border-[#f9a8d4]"
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#d93d87]">
                        {mail.claimed ? (
                          <MailOpen className="h-4 w-4 text-[#9ca3af]" />
                        ) : (
                          <Mail className="h-4 w-4" />
                        )}
                        {mail.sourceType.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-bold text-[#7a627d]">
                        {mail.createdAt}
                      </span>
                    </div>
                    <h2 className="text-base font-black text-[#3c2a3e]">
                      {mail.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#6b536e]">
                      {mail.body}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-black">
                      {(mail.attachment.coins ?? 0) > 0 && (
                        <span className="rounded-full bg-[#fff5d6] px-2.5 py-1 text-[#92400e]">
                          +{mail.attachment.coins} Xu
                        </span>
                      )}
                      {(mail.attachment.diamonds ?? 0) > 0 && (
                        <span className="rounded-full bg-[#ede9fe] px-2.5 py-1 text-[#5b21b6]">
                          +{mail.attachment.diamonds} Kim Cương
                        </span>
                      )}
                      {attachedGift && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#ffe6f3] px-2.5 py-1 text-[#d93d87]">
                          <GiftVectorIcon
                            kind={attachedGift.vectorKind}
                            className="h-4 w-4"
                          />
                          +{mail.attachment.giftQty ?? 1} {attachedGift.name}
                        </span>
                      )}
                    </div>
                  </div>

                  <SquishyButton
                    variant={mail.claimed ? "ghost" : "primary"}
                    sound="chime"
                    disabled={mail.claimed}
                    onClick={() => handleClaimMail(mail.id)}
                    className="w-full py-2 text-xs"
                  >
                    {mail.claimed ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" /> Đã nhận quà
                      </>
                    ) : (
                      <>
                        <Gift className="h-3.5 w-3.5" /> Mở Thư & Nhận Quà
                      </>
                    )}
                  </SquishyButton>
                </PastelCard>
              );
            })}
          </div>
        </section>
      )}

      {tab === "quests" && (
        <section className="grid gap-4 md:grid-cols-3">
          {DAILY_QUESTS.map((quest) => {
            const cur = Math.min(
              quest.target,
              store.questProgress[quest.id] ?? 0
            );
            const claimed = store.claimedQuestIds.includes(quest.id);
            const ready = cur >= quest.target && !claimed;
            const pct = Math.round((cur / quest.target) * 100);
            const bonusGift = quest.reward.giftId
              ? getGiftById(quest.reward.giftId)
              : undefined;

            return (
              <PastelCard
                key={quest.id}
                className="flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-black">
                    <span className="text-[#d93d87]">Nhiệm vụ ngày</span>
                    <span>
                      {cur}/{quest.target}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-[#3c2a3e]">
                    {quest.title}
                  </h2>
                  <p className="text-xs text-[#6b536e]">{quest.description}</p>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f4dfeb]">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#ff7eb6] to-[#a78bfa] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-black">
                    {(quest.reward.coins ?? 0) > 0 && (
                      <span className="rounded-full bg-[#fff5d6] px-2 py-0.5 text-[#92400e]">
                        +{quest.reward.coins} Xu
                      </span>
                    )}
                    {(quest.reward.diamonds ?? 0) > 0 && (
                      <span className="rounded-full bg-[#ede9fe] px-2 py-0.5 text-[#5b21b6]">
                        +{quest.reward.diamonds} KC
                      </span>
                    )}
                    {bonusGift && (
                      <span className="rounded-full bg-[#ffe6f3] px-2 py-0.5 text-[#d93d87]">
                        +{quest.reward.giftQty} {bonusGift.name}
                      </span>
                    )}
                  </div>
                </div>

                <SquishyButton
                  variant={ready ? "primary" : "ghost"}
                  sound="chime"
                  disabled={!ready}
                  onClick={() => handleClaimQuest(quest.id)}
                  className="w-full py-2 text-xs"
                >
                  {claimed
                    ? "Đã nhận hôm nay ✓"
                    : ready
                      ? "Nhận Thưởng Ngay!"
                      : `Tiến độ ${cur}/${quest.target}`}
                </SquishyButton>
              </PastelCard>
            );
          })}
        </section>
      )}

      {tab === "giftcode" && (
        <section className="grid gap-5 md:grid-cols-2">
          <PastelCard className="space-y-4">
            <h2 className="flex items-center gap-2 text-base font-black">
              <Ticket className="h-4 w-4 text-[#d93d87]" />
              Nhập Mã Giftcode (Gửi Vào Hòm Thư)
            </h2>
            <form onSubmit={handleRedeemCode} className="flex gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Nhập mã ví dụ: MOCHIMATE2026"
                className="flex-1 rounded-2xl border-2 border-[#f4cde0] bg-white px-4 py-2 text-xs font-extrabold uppercase text-[#3c2a3e] outline-none focus:border-[#ff63ac]"
              />
              <SquishyButton type="submit" variant="primary" sound="chime">
                Đổi Mã
              </SquishyButton>
            </form>

            <div className="space-y-2 text-xs">
              <p className="font-extrabold text-[#7a627d]">
                Mã đang hoạt động (bấm để điền nhanh):
              </p>
              <div className="flex flex-wrap gap-2">
                {GIFT_CODES.map((g) => {
                  const used = store.redeemedCodes.includes(g.code);
                  return (
                    <button
                      key={g.code}
                      type="button"
                      disabled={used}
                      onClick={() => setCodeInput(g.code)}
                      className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-black transition ${
                        used
                          ? "bg-[#f3eef7] text-[#9ca3af] line-through"
                          : "bg-[#ffe6f3] text-[#d93d87] hover:bg-[#ffd6eb]"
                      }`}
                    >
                      {g.code} {used ? "(Đã dùng)" : ""}
                    </button>
                  );
                })}
              </div>
            </div>
          </PastelCard>

          <PastelCard className="space-y-3">
            <h2 className="flex items-center gap-2 text-base font-black">
              <History className="h-4 w-4 text-[#d93d87]" />
              Sổ Cái Biến Động Xu & Kim Cương (`CreditLedger`)
            </h2>
            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {store.ledger.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl bg-[#fff8fc] px-3 py-2"
                >
                  <div>
                    <p className="font-bold text-[#3c2a3e]">{item.reason}</p>
                    <p className="text-[10px] text-[#7a627d]">
                      {item.timestamp}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-black ${
                      item.currency === "Kim Cương"
                        ? "text-[#7c3aed]"
                        : "text-[#d97706]"
                    }`}
                  >
                    {item.delta >= 0 ? `+${item.delta}` : item.delta}{" "}
                    {item.currency}
                  </span>
                </div>
              ))}
            </div>
          </PastelCard>
        </section>
      )}
    </main>
  );
}
