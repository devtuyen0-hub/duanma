"use client";

import { computeBondProgress } from "@mochimate/shared";
import { ArrowLeft, Camera, Download, Sparkles } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHIBI_CATALOG, getSeriesMetadata } from "@/features/chibi-catalog";
import { useCompanionStore } from "@/features/companion-state/useCompanionStore";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

type CardThemeId = "sakura" | "arcana" | "sunset";

const CARD_THEMES: Record<
  CardThemeId,
  { name: string; top: string; mid: string; bottom: string; accent: string }
> = {
  sakura: {
    name: "Sakura Pastel",
    top: "#f2ede6",
    mid: "#fff7fb",
    bottom: "#e9d5ff",
    accent: "#c93b6b",
  },
  arcana: {
    name: "Arcana Tinh TÃº",
    top: "#1e1b4b",
    mid: "#312e81",
    bottom: "#4c1d95",
    accent: "#a78bfa",
  },
  sunset: {
    name: "HoÃ ng HÃ´n Lofi",
    top: "#ffedd5",
    mid: "#fce7f3",
    bottom: "#dbeafe",
    accent: "#f97316",
  },
};

function loadImg(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

export default function ViralCardExportPage() {
  const store = useCompanionStore();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [selectedId, setSelectedId] = useState(
    CHIBI_CATALOG[1]?.id ?? CHIBI_CATALOG[0].id
  );
  const [use2D, setUse2D] = useState(true);
  const [themeId, setThemeId] = useState<CardThemeId>("sakura");
  const [quote, setQuote] = useState(
    "Äá»“ng hÃ nh há»c & lÃ m viá»‡c má»—i ngÃ y cÃ¹ng MochiMate âœ¨"
  );

  const profile =
    CHIBI_CATALOG.find((c) => c.id === selectedId) ?? CHIBI_CATALOG[0];
  const savedChibi = store.perChibi[profile.id];
  const bond = computeBondProgress(
    savedChibi?.bondXp ?? 0,
    profile.awakening.maxBondLevel
  );
  const seriesMeta = getSeriesMetadata(profile.series);
  const spriteUrl = use2D
    ? profile.awakening.sprite2D
    : profile.outfits[0].sprites.happy ?? profile.outfits[0].sprites.neutral!;

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const W = 1080;
    const H = 1920;
    const theme = CARD_THEMES[themeId];
    const isDark = themeId === "arcana";

    void loadImg(spriteUrl).then((img) => {
      if (cancelled) return;
      ctx.clearRect(0, 0, W, H);

      const grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, theme.top);
      grad.addColorStop(0.55, theme.mid);
      grad.addColorStop(1, theme.bottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      for (const [cx, cy, r, a] of [
        [180, 320, 220, 0.14],
        [910, 520, 260, 0.12],
        [240, 1520, 280, 0.14],
        [880, 1680, 210, 0.12],
      ]) {
        ctx.fillStyle = isDark
          ? `rgba(196, 181, 253, ${a})`
          : `rgba(255, 255, 255, ${a + 0.35})`;
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = "rgba(255,255,255,0.92)";
      ctx.beginPath();
      ctx.roundRect(120, 110, W - 240, 110, 55);
      ctx.fill();

      ctx.fillStyle = theme.accent;
      ctx.font = "900 40px 'Segoe UI', system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText(
        `MOCHIMATE â€¢ ${seriesMeta?.name.toUpperCase() ?? ""} â€¢ ${profile.rarity}`,
        W / 2,
        180
      );

      ctx.fillStyle = "rgba(255,255,255,0.88)";
      ctx.strokeStyle = theme.accent;
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.roundRect(96, 280, W - 192, 1100, 64);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = "rgba(60, 42, 62, 0.15)";
      ctx.beginPath();
      ctx.ellipse(W / 2, 1290, 210, 36, 0, 0, Math.PI * 2);
      ctx.fill();

      const maxCharH = 980;
      const scale = Math.min(
        (W - 260) / img.naturalWidth,
        maxCharH / img.naturalHeight
      );
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (W - dw) / 2, 1300 - dh, dw, dh);

      ctx.fillStyle = "rgba(255,255,255,0.94)";
      ctx.beginPath();
      ctx.roundRect(96, 1425, W - 192, 370, 54);
      ctx.fill();

      ctx.fillStyle = "#2a2529";
      ctx.font = "900 62px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(profile.name, W / 2, 1525);

      ctx.fillStyle = theme.accent;
      ctx.font = "800 36px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(
        `${use2D ? profile.awakening.title2D : profile.title} â€¢ Lv.${bond.level}`,
        W / 2,
        1588
      );

      ctx.fillStyle = "#49424a";
      ctx.font = "700 34px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText(`â€œ${quote.slice(0, 48)}â€`, W / 2, 1675);

      ctx.fillStyle = "#9ca3af";
      ctx.font = "800 28px 'Segoe UI', system-ui, sans-serif";
      ctx.fillText("mochimate.app â€¢ Báº¡n Äá»“ng HÃ nh Chibi 2D", W / 2, 1748);
    });

    return () => {
      cancelled = true;
    };
  }, [profile, spriteUrl, themeId, quote, use2D, bond.level, seriesMeta]);

  const handleDownload = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const link = document.createElement("a");
    link.download = `mochimate-${profile.id}-${use2D ? "2d" : "chibi"}-9x16.png`;
    link.href = canvas.toDataURL("image/png");
    link.click();
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-6 px-5 py-8">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#49424a] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chá»§
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#c93b6b]">
              Phase 7 Viral Tool â€¢ Xuáº¥t áº¢nh 1080Ã—1920 (TikTok / Reels)
            </p>
            <h1 className="text-2xl font-black">
              Táº¡o Tháº» Khoe Báº¡n Äá»“ng HÃ nh 9:16
            </h1>
          </div>
        </div>
      </header>

      <div className="grid gap-6 md:grid-cols-[0.9fr_1.1fr]">
        <PastelCard className="flex flex-col items-center gap-3">
          <div className="w-full max-w-[300px] overflow-hidden rounded-3xl border-2 border-[#e4ddd4] shadow-md">
            <canvas
              ref={canvasRef}
              width={1080}
              height={1920}
              className="aspect-[9/16] h-auto w-full"
            />
          </div>
          <SquishyButton
            variant="primary"
            sound="chime"
            onClick={handleDownload}
            className="w-full max-w-[300px] py-3"
          >
            <Download className="h-4 w-4" /> Táº£i áº¢nh 9:16 (.PNG 1080Ã—1920)
          </SquishyButton>
        </PastelCard>

        <PastelCard className="space-y-5 text-xs">
          <div className="space-y-2">
            <p className="font-black text-[#2a2529]">1. Chá»n bÃ© Chibi</p>
            <div className="flex flex-wrap gap-2">
              {CHIBI_CATALOG.map((c) => (
                <SquishyButton
                  key={c.id}
                  variant={selectedId === c.id ? "primary" : "secondary"}
                  sound="boop"
                  onClick={() => setSelectedId(c.id)}
                  className="px-4 py-2 text-xs"
                >
                  {c.name}
                </SquishyButton>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-black text-[#2a2529]">2. Chá»n Dáº¡ng Minh Há»a</p>
            <div className="flex gap-2">
              <SquishyButton
                variant={!use2D ? "primary" : "secondary"}
                sound="boop"
                onClick={() => setUse2D(false)}
                className="px-4 py-2 text-xs"
              >
                <Camera className="h-3.5 w-3.5" /> Dáº¡ng Chibi Vui Váº»
              </SquishyButton>
              <SquishyButton
                variant={use2D ? "primary" : "secondary"}
                sound="chime"
                onClick={() => setUse2D(true)}
                className="px-4 py-2 text-xs"
              >
                <Sparkles className="h-3.5 w-3.5" /> Dáº¡ng 2D Thá»©c Tá»‰nh
              </SquishyButton>
            </div>
          </div>

          <div className="space-y-2">
            <p className="font-black text-[#2a2529]">3. Chá»n Khung MÃ u Ná»n</p>
            <div className="flex flex-wrap gap-2">
              {(Object.keys(CARD_THEMES) as CardThemeId[]).map((id) => (
                <SquishyButton
                  key={id}
                  variant={themeId === id ? "primary" : "secondary"}
                  sound="boop"
                  onClick={() => setThemeId(id)}
                  className="px-4 py-2 text-xs"
                >
                  {CARD_THEMES[id].name}
                </SquishyButton>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <label className="block font-black text-[#2a2529]">
              4. Lá»i nháº¯n trÃªn Tháº» (tá»‘i Ä‘a 48 kÃ½ tá»±)
            </label>
            <input
              type="text"
              maxLength={48}
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              className="w-full rounded-2xl border-2 border-[#e4ddd4] bg-white px-4 py-2.5 text-xs font-bold text-[#2a2529] outline-none focus:border-[#ff63ac]"
            />
          </div>
        </PastelCard>
      </div>
    </main>
  );
}
