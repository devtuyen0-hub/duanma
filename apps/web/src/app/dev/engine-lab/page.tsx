"use client";

import type { EmotionSnapshot } from "@mochimate/chibi-engine";
import type {
  ChibiBlueprint,
  ChibiEmotion,
  EyeStyle,
  HighlightStyle,
  InteractionType,
  PersonalityTrait,
} from "@mochimate/shared";
import { ArrowLeft, Heart, Sparkles } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ChibiStageCanvas } from "@/features/chibi-stage/components/ChibiStageCanvas";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

const INITIAL_LAB_BLUEPRINT: ChibiBlueprint = {
  id: "phase1-lab-rig",
  name: "Lab Dummy Rig v1",
  series: "sugar-cafe",
  rarity: "SSR",
  trait: "tsundere",
  particlePreset: "hearts",
  face: {
    eyeStyle: "round",
    eyeColor: "#a855f7",
    pupilColor: "#3b1d5e",
    highlightStyle: "star",
    blushStyle: "slash",
    blushColor: "#ff7aa8",
    mouthStyle: "cat_w",
    faceMark: "none",
    eyeOffsetX: 20,
    eyeOffsetY: -2,
    mouthOffsetY: 19,
    cheekOffsetX: 28,
    cheekOffsetY: 12,
  },
  rig: {
    earType: "bunny",
    skinColor: "#ffe9dc",
    hairColor: "#ffd1e6",
    hairShadowColor: "#f3a8cb",
    outfitColor: "#ff87be",
    accentColor: "#a78bfa",
    breatheSpeed: 2.6,
    breatheAmplitude: 3.5,
    earSpringStiffness: 155,
    earSpringDamping: 12,
    hairSpringStiffness: 130,
    hairSpringDamping: 13,
  },
};

const EMOTIONS: { id: ChibiEmotion; label: string }[] = [
  { id: "neutral", label: "Bình thường" },
  { id: "happy", label: "Vui sướng 🥰" },
  { id: "shy", label: "Ngượng đỏ mặt 😳" },
  { id: "teary", label: "Buồn rưng rưng 🥺" },
  { id: "pout", label: "Giận phồng má 💢" },
  { id: "surprised", label: "Giật mình 😲" },
  { id: "sleepy", label: "Ngái ngủ 😴" },
];

export default function EngineLabPage() {
  const [blueprint, setBlueprint] = useState<ChibiBlueprint>(INITIAL_LAB_BLUEPRINT);
  const [forcedEmotion, setForcedEmotion] = useState<ChibiEmotion | null>(null);
  const [interactionNonce, setInteractionNonce] = useState<{
    type: InteractionType;
    nonce: number;
  } | null>(null);
  const [snapshot, setSnapshot] = useState<EmotionSnapshot | null>(null);

  const fireInteraction = (type: InteractionType) => {
    setForcedEmotion(null);
    setInteractionNonce((prev) => ({
      type,
      nonce: (prev?.nonce ?? 0) + 1,
    }));
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-6 px-5 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chủ
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#d93d87]">
              Phase 1 • Chibi Engine Lab
            </p>
            <h1 className="text-xl font-black">
              Phòng Thử Nghiệm Mặt Độc Bản, Biểu Cảm & Vật Lý WebGL
            </h1>
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.05fr_1fr]">
        <PastelCard className="flex flex-col justify-between gap-4">
          <ChibiStageCanvas
            blueprint={blueprint}
            forcedEmotion={forcedEmotion}
            pendingInteraction={interactionNonce}
            onSnapshot={setSnapshot}
          />

          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#fff4fa] p-3 text-xs font-bold text-[#6b536e] sm:grid-cols-4">
            <div>
              Biểu cảm:{" "}
              <span className="text-[#d93d87]">
                {snapshot?.emotion ?? "neutral"}
              </span>
            </div>
            <div>Vui: {Math.round(snapshot?.joy ?? 55)}</div>
            <div>Giận: {Math.round(snapshot?.anger ?? 0)}</div>
            <div>Buồn: {Math.round(snapshot?.sadness ?? 0)}</div>
          </div>
        </PastelCard>

        <div className="flex flex-col gap-4">
          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Sparkles className="h-4 w-4 text-[#d93d87]" />
              1. Test 7 Biểu Cảm Khuôn Mặt
            </h2>
            <div className="flex flex-wrap gap-2">
              {EMOTIONS.map((item) => (
                <SquishyButton
                  key={item.id}
                  variant={forcedEmotion === item.id ? "primary" : "secondary"}
                  sound="boop"
                  onClick={() => setForcedEmotion(item.id)}
                  className="px-3.5 py-1.5 text-xs"
                >
                  {item.label}
                </SquishyButton>
              ))}
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Heart className="h-4 w-4 text-[#d93d87]" />
              2. Thử Tương Tác & Phản Ứng Tính Cách
            </h2>
            <div className="mb-3 flex flex-wrap gap-2">
              {(
                ["sweet", "tsundere", "shy", "energetic", "sleepy"] as PersonalityTrait[]
              ).map((trait) => (
                <button
                  key={trait}
                  type="button"
                  onClick={() =>
                    setBlueprint((prev) => ({ ...prev, trait }))
                  }
                  className={`cursor-pointer rounded-full px-3 py-1 text-xs font-extrabold transition ${
                    blueprint.trait === trait
                      ? "bg-[#a78bfa] text-white"
                      : "bg-[#f3ecff] text-[#5b4360] hover:bg-[#e5d9ff]"
                  }`}
                >
                  Tính cách: {trait}
                </button>
              ))}
            </div>
            <div className="flex flex-wrap gap-2">
              <SquishyButton
                variant="primary"
                sound="chime"
                onClick={() => fireInteraction("pet_head")}
                className="px-3.5 py-1.5 text-xs"
              >
                Xoa đầu
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="pop"
                onClick={() => fireInteraction("pinch_cheek")}
                className="px-3.5 py-1.5 text-xs"
              >
                Véo / Chọc má
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={() => fireInteraction("give_snack")}
                className="px-3.5 py-1.5 text-xs"
              >
                Tặng bánh
              </SquishyButton>
              <SquishyButton
                variant="ghost"
                sound="pop"
                onClick={() => fireInteraction("neglect")}
                className="px-3.5 py-1.5 text-xs"
              >
                Bỏ quên lâu
              </SquishyButton>
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 text-sm font-black">
              3. Test Khả Năng Tách Biệt Khuôn Mặt & Phụ Kiện
            </h2>
            <div className="grid gap-3 text-xs font-bold sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                Dáng mắt (EyeStyle)
                <select
                  value={blueprint.face.eyeStyle}
                  onChange={(e) =>
                    setBlueprint((prev) => ({
                      ...prev,
                      face: {
                        ...prev.face,
                        eyeStyle: e.target.value as EyeStyle,
                      },
                    }))
                  }
                  className="rounded-xl border border-[#ebd7e9] bg-white px-3 py-2"
                >
                  <option value="round">Round (Tròn to)</option>
                  <option value="cat">Cat (Mắt mèo xếch)</option>
                  <option value="droopy">Droopy (Cún cụp hiền)</option>
                  <option value="sparkle">Sparkle (Long lanh)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                Điểm sáng mắt (Highlight)
                <select
                  value={blueprint.face.highlightStyle}
                  onChange={(e) =>
                    setBlueprint((prev) => ({
                      ...prev,
                      face: {
                        ...prev.face,
                        highlightStyle: e.target.value as HighlightStyle,
                      },
                    }))
                  }
                  className="rounded-xl border border-[#ebd7e9] bg-white px-3 py-2"
                >
                  <option value="star">Star (Ngôi sao)</option>
                  <option value="heart">Heart (Trái tim)</option>
                  <option value="dot">Dot (Chấm tròn)</option>
                  <option value="crescent">Crescent (Trăng khuyết)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                Phụ kiện đầu (SpringBone)
                <select
                  value={blueprint.rig.earType}
                  onChange={(e) =>
                    setBlueprint((prev) => ({
                      ...prev,
                      rig: {
                        ...prev.rig,
                        earType: e.target.value as ChibiBlueprint["rig"]["earType"],
                      },
                    }))
                  }
                  className="rounded-xl border border-[#ebd7e9] bg-white px-3 py-2"
                >
                  <option value="bunny">Tai thỏ (Bunny)</option>
                  <option value="cat">Tai mèo (Cat)</option>
                  <option value="hat">Nón phù thủy (Hat)</option>
                  <option value="headphones">Tai nghe Lofi</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                Kiểu má hồng & Dấu mặt
                <select
                  value={`${blueprint.face.blushStyle}:${blueprint.face.faceMark}`}
                  onChange={(e) => {
                    const [blushStyle, faceMark] = e.target.value.split(":") as [
                      ChibiBlueprint["face"]["blushStyle"],
                      ChibiBlueprint["face"]["faceMark"],
                    ];
                    setBlueprint((prev) => ({
                      ...prev,
                      face: { ...prev.face, blushStyle, faceMark },
                    }));
                  }}
                  className="rounded-xl border border-[#ebd7e9] bg-white px-3 py-2"
                >
                  <option value="slash:none">Vệt chéo /// (Anime)</option>
                  <option value="oval:mole">Tròn + Nốt ruồi lệ</option>
                  <option value="freckles:bandaid">Tàn nhang + Băng cá nhân</option>
                </select>
              </label>
            </div>
          </PastelCard>
        </div>
      </div>
    </main>
  );
}
