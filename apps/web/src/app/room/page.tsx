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
    label: "Sáng Nắng Ấm",
    bgClass: "from-[#fff9ef] via-[#ffeef6] to-[#e8f5ff]",
    badge: "☀️ Ánh nắng sớm",
  },
  sunset: {
    label: "Chiều Hoàng Hôn",
    bgClass: "from-[#ffedd5] via-[#fce7f3] to-[#ede9fe]",
    badge: "🌇 Hoàng hôn ấm",
  },
  starlight: {
    label: "Đêm Tinh Tú",
    bgClass: "from-[#1e1b4b] via-[#312e81] to-[#4c1d95] text-white",
    badge: "🌙 Học khuya yên tĩnh",
  },
  rainy: {
    label: "Mưa Lofi Chill",
    bgClass: "from-[#dbeafe] via-[#e0e7ff] to-[#f3e8ff]",
    badge: "🌧️ Mưa rơi ngoài cửa sổ",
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
              "Tuyệt vời quá!! Hoàn thành phiên tập trung rồi: +120 Xu & +45 Hảo Cảm!",
            nonce: (old?.nonce ?? 0) + 1,
          }));
          setRoomMessage(
            `Hoàn thành Pomodoro cùng ${activeProfile.name}: +120 Xu & +45 Hảo Cảm!`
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
      dialogue: `${activeProfile.name} đang ngồi tập trung cùng cậu đây. Cố lên nha!`,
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
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#d93d87]">
              Phase 4 Framework • Dùng Chung Mọi Bé Chibi
            </p>
            <h1 className="text-2xl font-black">
              Phòng Lofi 2.5D & Đồng Hồ Tập Trung
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5d6] px-3.5 py-1.5 text-xs font-black text-[#92400e]">
            <Coins className="h-4 w-4 text-[#d97706]" /> {store.coins} Xu
          </span>
          <Link href={`/chibi/${activeProfile.id}`}>
            <SquishyButton variant="secondary" sound="boop" className="text-xs">
              Mở Tủ Đồ {activeProfile.name}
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
              {SCENE_THEMES[scene].badge} • {activeProfile.name} (Lv.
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
                      ? "bg-[#d93d87] text-white"
                      : "bg-white/80 text-[#5b4360] hover:bg-white"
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
                  {awakenedForm ? "Dạng Chibi" : "Dạng 2D Thức Tỉnh"}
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
                <Monitor className="h-3.5 w-3.5" /> Thả Cửa Sổ Desktop
              </SquishyButton>
            </div>

            <span
              className={`text-[11px] font-bold ${
                isNight ? "text-purple-100" : "text-[#6b536e]"
              }`}
            >
              Mẹo: Chọn món bên dưới hoặc kéo quà từ túi đút bé khi nghỉ!
            </span>
          </div>
        </PastelCard>

        {/* Controls: Companion Switcher + Pomodoro + Ambient Mixer + Quick Snack */}
        <div className="flex flex-col gap-4">
          <PastelCard>
            <h2 className="mb-2.5 flex items-center gap-2 text-sm font-black">
              <Users className="h-4 w-4 text-[#d93d87]" />
              Ngăn Kéo Đổi Bạn Đồng Hành Trong Phòng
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
                Đồng Hồ Pomodoro Kiếm Xu (+120 Xu & +45 EXP)
              </h2>
            </div>

            <div className="mb-3 flex items-center justify-between rounded-2xl bg-[#fff4fa] px-5 py-4">
              <span className="font-mono text-4xl font-black tracking-wider text-[#3c2a3e]">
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
                    <Pause className="h-4 w-4" /> Tạm dừng
                  </SquishyButton>
                ) : (
                  <SquishyButton
                    variant="primary"
                    sound="chime"
                    onClick={startTimer}
                    className="px-4 py-2 text-xs"
                  >
                    <Play className="h-4 w-4" /> Bắt đầu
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
                { label: "25 Phút (Chuẩn)", secs: 25 * 60 },
                { label: "15 Phút", secs: 15 * 60 },
                { label: "5 Phút (Nghỉ)", secs: 5 * 60 },
                { label: "10 Giây (Test Thưởng)", secs: 10 },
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
              <Volume2 className="h-4 w-4 text-[#d93d87]" />
              Trình Trộn Âm Thanh Thư Giãn (Web Audio)
            </h2>
            <div className="space-y-3 text-xs">
              <label className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 font-bold text-[#5b4360]">
                  <CloudRain className="h-4 w-4 text-[#60a5fa]" /> Tiếng Mưa Rơi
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
                  className="w-44 accent-[#d93d87]"
                />
              </label>

              <label className="flex items-center justify-between gap-3">
                <span className="flex items-center gap-1.5 font-bold text-[#5b4360]">
                  <Sparkles className="h-4 w-4 text-[#a78bfa]" /> Nền Nhạc Lofi Ấm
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
                  className="w-44 accent-[#d93d87]"
                />
              </label>
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-2 text-xs font-black text-[#7a627d]">
              Đút Nhanh Cho {activeProfile.name} Trong Giờ Nghỉ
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
