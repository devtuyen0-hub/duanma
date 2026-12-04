"use client";

import { computeBondProgress } from "@mochimate/shared";
import {
  ArrowLeft,
  CloudRain,
  Coins,
  Monitor,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Sun,
  Users,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CHIBI_CATALOG, getChibiProfileById } from "@/features/chibi-catalog";
import {
  ArtistChibiStage,
  type PendingActionPayload,
  type PendingGiftReactionPayload,
} from "@/features/chibi-stage/components/ArtistChibiStage";
import {
  feedGiftToChibi,
  rewardPomodoroSession,
  setActiveRoomChibiId,
  useCompanionStore,
} from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { openFloatingDesktopWindow } from "@/features/desktop-window/openDesktopWindow";
import { GiftVectorIcon } from "@/features/gifts-and-bond/components/GiftVectorIcon";
import {
  setLofiPadVolume,
  setRainAmbienceVolume,
  stopAllRoomAmbience,
} from "@/features/lofi-room/ambientAudio";
import { GIFT_CATALOG } from "@mochimate/shared";

type RoomScene = "morning" | "sunset" | "starlight" | "rainy";

const SCENE_THEMES: Record<
  RoomScene,
  { label: string; bgClass: string; badge: string }
> = {
  morning: {
    label: "SÃ¡ng Náº¯ng áº¤m",
    bgClass: "from-[#fff9ef] via-[#ffeef6] to-[#e8f5ff]",
    badge: "â˜€ï¸ Ãnh náº¯ng sá»›m",
  },
  sunset: {
    label: "Chiá»u HoÃ ng HÃ´n",
    bgClass: "from-[#ffedd5] via-[#fce7f3] to-[#ede9fe]",
    badge: "ðŸŒ‡ HoÃ ng hÃ´n áº¥m",
  },
  starlight: {
    label: "ÄÃªm Tinh TÃº",
    bgClass: "from-[#1e1b4b] via-[#312e81] to-[#4c1d95] text-white",
    badge: "ðŸŒ™ Há»c khuya yÃªn tÄ©nh",
  },
  rainy: {
    label: "MÆ°a Lofi Chill",
    bgClass: "from-[#dbeafe] via-[#e0e7ff] to-[#f3e8ff]",
    badge: "ðŸŒ§ï¸ MÆ°a rÆ¡i ngoÃ i cá»­a sá»•",
  },
};

export default function LofiRoomPage() {
  const store = useCompanionStore();
  const activeProfile =
    getChibiProfileById(store.activeRoomChibiId) ?? CHIBI_CATALOG[0];
  const savedChibi = store.perChibi[activeProfile.id];
  const wardrobe = savedChibi?.wardrobe ?? {
    outfitId: activeProfile.outfits[0].id,
    headwearId: null,
    eyewearId: null,
    handheldId: null,
  };
  const bondProgress = computeBondProgress(
    savedChibi?.bondXp ?? 0,
    activeProfile.awakening.maxBondLevel
  );

  const [scene, setScene] = useState<RoomScene>("sunset");
  const [awakenedForm, setAwakenedForm] = useState(false);
  const [presetSeconds, setPresetSeconds] = useState(25 * 60);
  const [secondsLeft, setSecondsLeft] = useState(25 * 60);
  const [timerRunning, setTimerRunning] = useState(false);

  const [rainVolume, setRainVolume] = useState(0);
  const [padVolume, setPadVolume] = useState(0);
  const [roomMessage, setRoomMessage] = useState<string | null>(null);

  const [pendingAction, setPendingAction] =
    useState<PendingActionPayload | null>(null);
  const [pendingGiftReaction, setPendingGiftReaction] =
    useState<PendingGiftReactionPayload | null>(null);

  useEffect(() => {
    return () => {
      stopAllRoomAmbience();
    };
  }, []);

  useEffect(() => {
    if (!timerRunning) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setTimerRunning(false);
          rewardPomodoroSession(activeProfile, 120, 45);
          setPendingAction((old) => ({
            id: "cheer_jump",
            durationSec: 2.0,
            dialogue:
              "Tuyá»‡t vá»i quÃ¡!! HoÃ n thÃ nh phiÃªn táº­p trung rá»“i: +120 Xu & +45 Háº£o Cáº£m!",
            nonce: (old?.nonce ?? 0) + 1,
          }));
          setRoomMessage(
            `HoÃ n thÃ nh Pomodoro cÃ¹ng ${activeProfile.name}: +120 Xu & +45 Háº£o Cáº£m!`
          );
          return presetSeconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [timerRunning, activeProfile, presetSeconds]);

  const startTimer = () => {
    setTimerRunning(true);
    setPendingAction((prev) => ({
      id: "study_focus",
      durationSec: 3.0,
      dialogue: `${activeProfile.name} Ä‘ang ngá»“i táº­p trung cÃ¹ng cáº­u Ä‘Ã¢y. Cá»‘ lÃªn nha!`,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const selectPreset = (secs: number) => {
    setTimerRunning(false);
    setPresetSeconds(secs);
    setSecondsLeft(secs);
  };

  const handleQuickSnack = (giftId: string) => {
    const out = feedGiftToChibi(activeProfile, giftId);
    if (!out.ok) {
      setRoomMessage(out.dialogue);
      return;
    }
    setPendingGiftReaction((prev) => ({
      affinity: out.affinity,
      dialogue: out.dialogue,
      isSpecialSsr: out.isSpecialSsr,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0");
  const ss = String(secondsLeft % 60).padStart(2, "0");
  const isNight = scene === "starlight";

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#49424a] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chá»§
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#c93b6b]">
              Phase 4 Framework â€¢ DÃ¹ng Chung Má»i BÃ© Chibi
            </p>
            <h1 className="text-2xl font-black">
              PhÃ²ng Lofi 2.5D & Äá»“ng Há»“ Táº­p Trung
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5d6] px-3.5 py-1.5 text-xs font-black text-[#92400e]">
            <Coins className="h-4 w-4 text-[#d97706]" /> {store.coins} Xu
          </span>
          <Link href={`/chibi/${activeProfile.id}`}>
            <SquishyButton variant="secondary" sound="boop" className="text-xs">
              Má»Ÿ Tá»§ Äá»“ {activeProfile.name}
            </SquishyButton>
          </Link>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[1.15fr_0.95fr]">
        {/* Lofi 2.5D Cozy Room Canvas */}
        <PastelCard
          className={`relative overflow-hidden bg-gradient-to-b transition-colors duration-500 ${SCENE_THEMES[scene].bgClass}`}
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <span className="rounded-full bg-white/85 px-3 py-1 text-xs font-black text-[#4d344e]">
              {SCENE_THEMES[scene].badge} â€¢ {activeProfile.name} (Lv.
              {bondProgress.level})
            </span>

            <div className="flex flex-wrap gap-1.5">
              {(Object.keys(SCENE_THEMES) as RoomScene[]).map((key) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setScene(key)}
                  className={`cursor-pointer rounded-full px-2.5 py-1 text-[11px] font-extrabold transition ${
                    scene === key
                      ? "bg-[#c93b6b] text-white"
                      : "bg-white/80 text-[#49424a] hover:bg-white"
                  }`}
                >
                  {SCENE_THEMES[key].label}
                </button>
              ))}
            </div>
          </div>

          <ArtistChibiStage
            profile={activeProfile}
            wardrobe={wardrobe}
            awakenedForm={awakenedForm}
            autoIdle
            pendingAction={pendingAction}
            pendingGiftReaction={pendingGiftReaction}
            onFeedDrop={handleQuickSnack}
            transparentStage
          />

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap gap-2">
              {bondProgress.level >= activeProfile.awakening.maxBondLevel && (
                <SquishyButton
                  variant={awakenedForm ? "secondary" : "primary"}
                  sound="chime"
                  onClick={() => setAwakenedForm((prev) => !prev)}
                  className="px-3 py-1.5 text-xs"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  {awakenedForm ? "Dáº¡ng Chibi" : "Dáº¡ng 2D Thá»©c Tá»‰nh"}
                </SquishyButton>
              )}
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={() =>
                  void openFloatingDesktopWindow(
                    `/desktop-window/${activeProfile.id}`,
                    {
                      profile: activeProfile,
                      wardrobe,
                      awakenedForm:
                        awakenedForm ||
                        bondProgress.level >= activeProfile.awakening.maxBondLevel,
                    }
                  )
                }
                className="px-3 py-1.5 text-xs"
              >
                <Monitor className="h-3.5 w-3.5" /> Tháº£ Cá»­a Sá»• Desktop
              </SquishyButton>
            </div>

            <span
              className={`text-[11px] font-bold ${
                isNight ? "text-purple-100" : "text-[#5a535c]"
              }`}
            >
              Máº¹o: Chá»n mÃ³n bÃªn dÆ°á»›i hoáº·c kÃ©o quÃ  tá»« tÃºi Ä‘Ãºt bÃ© khi nghá»‰!
            </span>
          </div>
        </PastelCard>

        {/* Controls: Companion Switcher + Pomodoro + Ambient Mixer + Quick Snack */}
        <div className="flex flex-col gap-4">
          <PastelCard>
            <h2 className="mb-2.5 flex items-center gap-2 text-sm font-black">
              <Users className="h-4 w-4 text-[#c93b6b]" />
              NgÄƒn KÃ©o Äá»•i Báº¡n Äá»“ng HÃ nh Trong PhÃ²ng
            </h2>
            <div className="flex flex-wrap gap-2">
              {CHIBI_CATALOG.map((chibi) => (
                <SquishyButton
                  key={chibi.id}
                  variant={
                    chibi.id === activeProfile.id ? "primary" : "secondary"
                  }
                  sound="chime"
                  onClick={() => {
                    setAwakenedForm(false);
                    setActiveRoomChibiId(chibi.id);
                  }}
                  className="px-3.5 py-2 text-xs"
                >
                  <img
                    src={chibi.outfits[0].sprites.neutral}
                    alt={chibi.name}
                    className="h-6 w-6 rounded-full bg-white object-contain"
                  />
                  {chibi.name}
                </SquishyButton>
              ))}
            </div>
          </PastelCard>

          <PastelCard>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-sm font-black">
                {scene === "starlight" ? (
                  <Moon className="h-4 w-4 text-[#a78bfa]" />
                ) : (
                  <Sun className="h-4 w-4 text-[#f59e0b]" />
                )}
                Äá»“ng Há»“ Pomodoro Kiáº¿m Xu (+120 Xu & +45 EXP)
              </h2>
            </div>

            <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#faf7f2] px-5 py-4">
              <span className="font-mono text-4xl font-black tracking-wider text-[#2a2529]">
                {mm}:{ss}
              </span>
              <div className="flex gap-2">
                {timerRunning ? (
                  <SquishyButton
                    variant="secondary"
                    sound="pop"
                    onClick={() => setTimerRunning(false)}
                    className="px-4 py-2 text-xs"
                  >
                    <Pause className="h-4 w-4" /> Táº¡m dá»«ng
                  </SquishyButton>
                ) : (
                  <SquishyButton
                    variant="primary"
                    sound="chime"
                    onClick={startTimer}
                    className="px-4 py-2 text-xs"
                  >
                    <Play className="h-4 w-4" /> Báº¯t Ä‘áº§u
                  </SquishyButton>
                )}
                <SquishyButton
                  variant="ghost"
                  sound="pop"
                  onClick={() => {
                    setTimerRunning(false);
                    setSecondsLeft(presetSeconds);
                  }}
                  className="px-3 py-2 text-xs"
                >
                  <RotateCcw className="h-4 w-4" />
                </SquishyButton>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 text-xs">
              {[
                { label: "25 PhÃºt (Chuáº©n)", secs: 25 * 60 },
                { label: "15 PhÃºt", secs: 15 * 60 },
                { label: "5 PhÃºt (Nghá»‰)", secs: 5 * 60 },
                { label: "10 GiÃ¢y (Test ThÆ°á»Ÿng)", secs: 10 },
              ].map((opt) => (
                <SquishyButton
                  key={opt.secs}
                  variant={presetSeconds === opt.secs ? "primary" : "ghost"}
                  sound="boop"
                  onClick={() => selectPreset(opt.secs)}
                  className="px-3 py-1 text-[11px]"
                >
                  {opt.label}
                </SquishyButton>
              ))}
            </div>

            {roomMessage && (
              <p className="mt-3 rounded-xl bg-[#eefcf4] px-3 py-2 text-xs font-bold text-[#166534]">
                {roomMessage}
              </p>
            )}
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Volume2 className="h-4 w-4 text-[#c93b6b]" />
              TrÃ¬nh Trá»™n Ã‚m Thanh ThÆ° GiÃ£n (Web Audio)
            </h2>
            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 font-bold text-[#49424a]">
                  <CloudRain className="h-4 w-4 text-[#60a5fa]" /> Tiáº¿ng MÆ°a RÆ¡i
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={rainVolume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setRainVolume(v);
                    setRainAmbienceVolume(v);
                  }}
                  className="w-44 accent-[#c93b6b]"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 font-bold text-[#49424a]">
                  <Sparkles className="h-4 w-4 text-[#a78bfa]" /> Ná»n Nháº¡c Lofi áº¤m
                </span>
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.05}
                  value={padVolume}
                  onChange={(e) => {
                    const v = Number(e.target.value);
                    setPadVolume(v);
                    setLofiPadVolume(v);
                  }}
                  className="w-44 accent-[#c93b6b]"
                />
              </label>
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-2 text-xs font-black text-[#635c64]">
              ÄÃºt Nhanh Cho {activeProfile.name} Trong Giá» Nghá»‰
            </h2>
            <div className="flex flex-wrap gap-2">
              {GIFT_CATALOG.slice(0, 5).map((gift) => {
                const count = store.giftInventory[gift.id] ?? 0;
                return (
                  <SquishyButton
                    key={gift.id}
                    variant={count > 0 ? "secondary" : "ghost"}
                    sound="boop"
                    disabled={count <= 0}
                    onClick={() => handleQuickSnack(gift.id)}
                    className="px-2.5 py-1.5 text-[11px]"
                  >
                    <GiftVectorIcon kind={gift.vectorKind} className="h-5 w-5" />
                    {gift.name} ({count})
                  </SquishyButton>
                );
              })}
            </div>
          </PastelCard>
        </div>
      </div>
    </main>
  );
}
