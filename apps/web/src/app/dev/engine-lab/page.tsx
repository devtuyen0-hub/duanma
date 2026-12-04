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
  { id: "neutral", label: "BÃ¬nh thÆ°á»ng" },
  { id: "happy", label: "Vui sÆ°á»›ng ðŸ¥°" },
  { id: "shy", label: "NgÆ°á»£ng Ä‘á» máº·t ðŸ˜³" },
  { id: "teary", label: "Buá»“n rÆ°ng rÆ°ng ðŸ¥º" },
  { id: "pout", label: "Giáº­n phá»“ng mÃ¡ ðŸ’¢" },
  { id: "surprised", label: "Giáº­t mÃ¬nh ðŸ˜²" },
  { id: "sleepy", label: "NgÃ¡i ngá»§ ðŸ˜´" },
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
            className="inline-flex items-center gap-1.5 rounded-full bg-white/80 px-4 py-2 text-xs font-extrabold text-[#49424a] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chá»§
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#c93b6b]">
              Phase 1 â€¢ Chibi Engine Lab
            </p>
            <h1 className="text-xl font-black">
              PhÃ²ng Thá»­ Nghiá»‡m Máº·t Äá»™c Báº£n, Biá»ƒu Cáº£m & Váº­t LÃ½ WebGL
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

          <div className="grid grid-cols-2 gap-2 rounded-2xl bg-[#faf7f2] p-3 text-xs font-bold text-[#5a535c] sm:grid-cols-4">
            <div>
              Biá»ƒu cáº£m:{" "}
              <span className="text-[#c93b6b]">
                {snapshot?.emotion ?? "neutral"}
              </span>
            </div>
            <div>Vui: {Math.round(snapshot?.joy ?? 55)}</div>
            <div>Giáº­n: {Math.round(snapshot?.anger ?? 0)}</div>
            <div>Buá»“n: {Math.round(snapshot?.sadness ?? 0)}</div>
          </div>
        </PastelCard>

        <div className="flex flex-col gap-4">
          <PastelCard>
            <h2 className="mb-3 flex items-center gap-2 text-sm font-black">
              <Sparkles className="h-4 w-4 text-[#c93b6b]" />
              1. Test 7 Biá»ƒu Cáº£m KhuÃ´n Máº·t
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
              <Heart className="h-4 w-4 text-[#c93b6b]" />
              2. Thá»­ TÆ°Æ¡ng TÃ¡c & Pháº£n á»¨ng TÃ­nh CÃ¡ch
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
                      : "bg-[#f3ecff] text-[#49424a] hover:bg-[#e5d9ff]"
                  }`}
                >
                  TÃ­nh cÃ¡ch: {trait}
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
                Xoa Ä‘áº§u
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="pop"
                onClick={() => fireInteraction("pinch_cheek")}
                className="px-3.5 py-1.5 text-xs"
              >
                VÃ©o / Chá»c mÃ¡
              </SquishyButton>
              <SquishyButton
                variant="secondary"
                sound="chime"
                onClick={() => fireInteraction("give_snack")}
                className="px-3.5 py-1.5 text-xs"
              >
                Táº·ng bÃ¡nh
              </SquishyButton>
              <SquishyButton
                variant="ghost"
                sound="pop"
                onClick={() => fireInteraction("neglect")}
                className="px-3.5 py-1.5 text-xs"
              >
                Bá» quÃªn lÃ¢u
              </SquishyButton>
            </div>
          </PastelCard>

          <PastelCard>
            <h2 className="mb-3 text-sm font-black">
              3. Test Kháº£ NÄƒng TÃ¡ch Biá»‡t KhuÃ´n Máº·t & Phá»¥ Kiá»‡n
            </h2>
            <div className="grid gap-3 text-xs font-bold sm:grid-cols-2">
              <label className="flex flex-col gap-1">
                DÃ¡ng máº¯t (EyeStyle)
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
                  className="rounded-xl border border-[#e4ddd4] bg-white px-3 py-2"
                >
                  <option value="round">Round (TrÃ²n to)</option>
                  <option value="cat">Cat (Máº¯t mÃ¨o xáº¿ch)</option>
                  <option value="droopy">Droopy (CÃºn cá»¥p hiá»n)</option>
                  <option value="sparkle">Sparkle (Long lanh)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                Äiá»ƒm sÃ¡ng máº¯t (Highlight)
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
                  className="rounded-xl border border-[#e4ddd4] bg-white px-3 py-2"
                >
                  <option value="star">Star (NgÃ´i sao)</option>
                  <option value="heart">Heart (TrÃ¡i tim)</option>
                  <option value="dot">Dot (Cháº¥m trÃ²n)</option>
                  <option value="crescent">Crescent (TrÄƒng khuyáº¿t)</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                Phá»¥ kiá»‡n Ä‘áº§u (SpringBone)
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
                  className="rounded-xl border border-[#e4ddd4] bg-white px-3 py-2"
                >
                  <option value="bunny">Tai thá» (Bunny)</option>
                  <option value="cat">Tai mÃ¨o (Cat)</option>
                  <option value="hat">NÃ³n phÃ¹ thá»§y (Hat)</option>
                  <option value="headphones">Tai nghe Lofi</option>
                </select>
              </label>

              <label className="flex flex-col gap-1">
                Kiá»ƒu mÃ¡ há»“ng & Dáº¥u máº·t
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
                  className="rounded-xl border border-[#e4ddd4] bg-white px-3 py-2"
                >
                  <option value="slash:none">Vá»‡t chÃ©o /// (Anime)</option>
                  <option value="oval:mole">TrÃ²n + Ná»‘t ruá»“i lá»‡</option>
                  <option value="freckles:bandaid">TÃ n nhang + BÄƒng cÃ¡ nhÃ¢n</option>
                </select>
              </label>
            </div>
          </PastelCard>
        </div>
      </div>
    </main>
  );
}
