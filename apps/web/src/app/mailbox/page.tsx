"use client";

import {
  DAILY_QUESTS,
  GIFT_CODES,
  getGiftById,
  type ServerMailRecord,
} from "@mochimate/shared";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Gem,
  Gift,
  History,
  Mail,
  MailOpen,
  RefreshCw,
  Server,
  Sparkles,
  Ticket,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import {
  claimAllMailbox,
  claimDailyQuestReward,
  claimMailById,
  creditServerMailToLedger,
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
  const [serverMails, setServerMails] = useState<ServerMailRecord[]>([]);
  const [syncing, setSyncing] = useState(false);

  const loadServerMails = useCallback(async () => {
    setSyncing(true);
    try {
      const res = await fetch("/api/mailbox/sync", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { mails?: ServerMailRecord[] };
        setServerMails(data.mails ?? []);
      }
    } finally {
      setSyncing(false);
    }
  }, []);

  useEffect(() => {
    void loadServerMails();
  }, [loadServerMails]);

  const unclaimedCount = store.mailbox.filter((m) => !m.claimed).length;
  const unclaimedServerCount = serverMails.filter((m) => !m.claimed).length;

  const handleClaimMail = (id: string) => {
    const res = claimMailById(id);
    setBannerMsg(res.message);
  };

  const handleClaimServerMail = async (mail: ServerMailRecord) => {
    const res = await fetch("/api/mailbox/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mailId: mail.id }),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    if (!res.ok || !data.ok) {
      setBannerMsg(data.error ?? "Không thể nhận thư server.");
      return;
    }
    creditServerMailToLedger({
      mailId: mail.id,
      title: mail.title,
      coins: mail.attachment.coins,
      diamonds: mail.attachment.diamonds,
      giftId: mail.attachment.giftId,
      giftQty: mail.attachment.giftQty,
    });
    setBannerMsg(
      `Đã đồng bộ & nhận quà server "${mail.title}": +${mail.attachment.coins ?? 0} Xu, +${mail.attachment.diamonds ?? 0} KC!`
    );
    await loadServerMails();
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
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e4ddd4] bg-white px-4 py-2 text-xs font-extrabold text-[#2a2529] shadow-[0_2px_0_#e4ddd4] hover:bg-[#faf7f2]"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#635c64]">
              Phase 5 • Server Mailbox Sync & CreditLedger
            </p>
            <h1 className="text-2xl font-black text-[#2a2529]">
              Hòm Thư Quà Tặng, Nhiệm Vụ Ngày & Giftcode
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#edd9b1] bg-[#fef5e4] px-3.5 py-1.5 text-xs font-black text-[#9e5808]">
            <Coins className="h-3.5 w-3.5 text-[#b86b11]" /> {store.coins} Xu
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#dbd4fa] bg-[#f1eeff] px-3.5 py-1.5 text-xs font-black text-[#5946b2]">
            <Gem className="h-3.5 w-3.5 text-[#5946b2]" /> {store.diamonds} Kim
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
          Hòm Thư{" "}
          {unclaimedCount + unclaimedServerCount > 0
            ? `(${unclaimedCount + unclaimedServerCount} mới)`
            : ""}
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
        <div className="rounded-2xl border border-[#b7e2d5] bg-[#eaf7f2] px-4 py-3 text-xs font-extrabold text-[#257a63]">
          {bannerMsg}
        </div>
      )}

      {tab === "mailbox" && (
        <section className="space-y-6">
          {/* Server-Authoritative PayOS & Admin Mailboxes */}
          <PastelCard stampLabel="Server-Authoritative Inbox" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Server className="h-4 w-4 text-[#257a63]" />
                <h2 className="text-sm font-black text-[#2a2529]">
                  Thư từ Hệ Thống Nạp PayOS & Admin CSKH ({serverMails.length})
                </h2>
              </div>
              <div className="flex flex-wrap gap-2">
                <SquishyButton
                  variant="secondary"
                  sound="pop"
                  disabled={syncing}
                  onClick={() => void loadServerMails()}
                  className="px-3 py-1.5 text-xs"
                >
                  <RefreshCw
                    className={`h-3.5 w-3.5 ${syncing ? "animate-spin" : ""}`}
                  />{" "}
                  Đồng bộ Quà Server
                </SquishyButton>
                <Link href="/support">
                  <SquishyButton
                    variant="ghost"
                    sound="boop"
                    className="px-3 py-1.5 text-xs"
                  >
                    Tới trang Nạp Xu →
                  </SquishyButton>
                </Link>
              </div>
            </div>

            {serverMails.length === 0 ? (
              <p className="text-xs text-[#635c64]">
                Chưa có thư nào từ máy chủ cho tài khoản hiện tại.
              </p>
            ) : (
              <div className="grid gap-3 md:grid-cols-2">
                {serverMails.map((mail) => {
                  const attachedGift = mail.attachment.giftId
                    ? getGiftById(mail.attachment.giftId)
                    : undefined;
                  return (
                    <div
                      key={mail.id}
                      className={`flex flex-col justify-between gap-3 rounded-2xl border p-4 ${
                        mail.claimed
                          ? "border-[#e4ddd4] bg-[#faf7f2] opacity-75"
                          : "border-[#257a63]/35 bg-[#f7fcfa]"
                      }`}
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-[11px] font-black">
                          <span className="inline-flex items-center gap-1 text-[#257a63]">
                            {mail.claimed ? (
                              <MailOpen className="h-3.5 w-3.5" />
                            ) : (
                              <Mail className="h-3.5 w-3.5" />
                            )}
                            {mail.sourceOrderCode
                              ? `ĐƠN ${mail.sourceOrderCode}`
                              : "CSKH ADMIN"}
                          </span>
                          <span className="text-[#635c64]">
                            {new Date(mail.createdAt).toLocaleString("vi-VN")}
                          </span>
                        </div>
                        <h3 className="text-sm font-black text-[#2a2529]">
                          {mail.title}
                        </h3>
                        <p className="text-xs text-[#635c64]">{mail.body}</p>
                        <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-black">
                          {(mail.attachment.coins ?? 0) > 0 && (
                            <span className="rounded-full bg-[#fef5e4] px-2.5 py-0.5 text-[#9e5808]">
                              +{mail.attachment.coins} Xu
                            </span>
                          )}
                          {(mail.attachment.diamonds ?? 0) > 0 && (
                            <span className="rounded-full bg-[#f1eeff] px-2.5 py-0.5 text-[#5946b2]">
                              +{mail.attachment.diamonds} Kim Cương
                            </span>
                          )}
                          {attachedGift && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-[#fdf0f4] px-2.5 py-0.5 text-[#c93b6b]">
                              <GiftVectorIcon
                                kind={attachedGift.vectorKind}
                                className="h-3.5 w-3.5"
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
                        onClick={() => void handleClaimServerMail(mail)}
                        className="w-full py-2 text-xs"
                      >
                        {mail.claimed ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Đã nhận (CLAIMED)
                          </>
                        ) : (
                          <>
                            <Gift className="h-3.5 w-3.5" /> Nhận Quà Vào Ví
                          </>
                        )}
                      </SquishyButton>
                    </div>
                  );
                })}
              </div>
            )}
          </PastelCard>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-xs font-bold text-[#635c64]">
              Thư tân thủ, Giftcode & sự kiện cá nhân (bảo vệ chống nhận trùng):
            </p>
            <SquishyButton
              variant="secondary"
              sound="chime"
              disabled={unclaimedCount === 0}
              onClick={handleClaimAll}
              className="px-4 py-2 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" /> Nhận Tất Cả Thư Cục Bộ ({unclaimedCount})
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
                    mail.claimed ? "opacity-70" : ""
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-xs font-black text-[#c93b6b]">
                        {mail.claimed ? (
                          <MailOpen className="h-4 w-4 text-[#635c64]" />
                        ) : (
                          <Mail className="h-4 w-4" />
                        )}
                        {mail.sourceType.toUpperCase()}
                      </span>
                      <span className="text-[11px] font-bold text-[#635c64]">
                        {mail.createdAt}
                      </span>
                    </div>
                    <h2 className="text-base font-black text-[#2a2529]">
                      {mail.title}
                    </h2>
                    <p className="text-xs leading-relaxed text-[#635c64]">
                      {mail.body}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-black">
                      {(mail.attachment.coins ?? 0) > 0 && (
                        <span className="rounded-full bg-[#fef5e4] px-2.5 py-1 text-[#9e5808]">
                          +{mail.attachment.coins} Xu
                        </span>
                      )}
                      {(mail.attachment.diamonds ?? 0) > 0 && (
                        <span className="rounded-full bg-[#f1eeff] px-2.5 py-1 text-[#5946b2]">
                          +{mail.attachment.diamonds} Kim Cương
                        </span>
                      )}
                      {attachedGift && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#fdf0f4] px-2.5 py-1 text-[#c93b6b]">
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
                    <span className="text-[#c93b6b]">Nhiệm vụ ngày</span>
                    <span>
                      {cur}/{quest.target}
                    </span>
                  </div>
                  <h2 className="text-base font-black text-[#2a2529]">
                    {quest.title}
                  </h2>
                  <p className="text-xs text-[#635c64]">{quest.description}</p>
                  <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#efe9e0]">
                    <div
                      className="h-full rounded-full bg-[#257a63] transition-all"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap gap-1.5 pt-1 text-[11px] font-black">
                    {(quest.reward.coins ?? 0) > 0 && (
                      <span className="rounded-full bg-[#fef5e4] px-2 py-0.5 text-[#9e5808]">
                        +{quest.reward.coins} Xu
                      </span>
                    )}
                    {(quest.reward.diamonds ?? 0) > 0 && (
                      <span className="rounded-full bg-[#f1eeff] px-2 py-0.5 text-[#5946b2]">
                        +{quest.reward.diamonds} KC
                      </span>
                    )}
                    {bonusGift && (
                      <span className="rounded-full bg-[#fdf0f4] px-2 py-0.5 text-[#c93b6b]">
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
            <h2 className="flex items-center gap-2 text-base font-black text-[#2a2529]">
              <Ticket className="h-4 w-4 text-[#c93b6b]" />
              Nhập Mã Giftcode (Gửi Vào Hòm Thư)
            </h2>
            <form onSubmit={handleRedeemCode} className="flex gap-2">
              <input
                type="text"
                value={codeInput}
                onChange={(e) => setCodeInput(e.target.value)}
                placeholder="Nhập mã ví dụ: MOCHIMATE2026"
                className="flex-1 rounded-2xl border border-[#d9cfc3] bg-[#faf7f2] px-4 py-2 text-xs font-extrabold uppercase text-[#2a2529] outline-none focus:border-[#2a2529]"
              />
              <SquishyButton type="submit" variant="primary" sound="chime">
                Đổi Mã
              </SquishyButton>
            </form>

            <div className="space-y-2 text-xs">
              <p className="font-extrabold text-[#635c64]">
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
                          ? "bg-[#f2ede6] text-[#9ca3af] line-through"
                          : "border border-[#f0c7d6] bg-[#fdf0f4] text-[#c93b6b] hover:bg-[#fbe2eb]"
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
            <h2 className="flex items-center gap-2 text-base font-black text-[#2a2529]">
              <History className="h-4 w-4 text-[#257a63]" />
              Sổ Cái Biến Động Xu & Kim Cương (`CreditLedger`)
            </h2>
            <div className="max-h-60 space-y-1.5 overflow-y-auto pr-1 text-xs">
              {store.ledger.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-2 rounded-xl border border-[#efe9e0] bg-[#faf7f2] px-3 py-2"
                >
                  <div>
                    <p className="font-bold text-[#2a2529]">{item.reason}</p>
                    <p className="text-[10px] text-[#635c64]">
                      {item.timestamp}
                    </p>
                  </div>
                  <span
                    className={`shrink-0 font-black ${
                      item.currency === "Kim Cương"
                        ? "text-[#5946b2]"
                        : "text-[#9e5808]"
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
