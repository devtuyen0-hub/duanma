"use client";

import {
  ShimejiPetAgent,
  drawLayeredShimejiPet,
  loadShimejiFormAssets,
  resolvePersonalityReaction,
  type LoadedShimejiForm,
} from "@mochimate/chibi-engine";
import { useCompanionStore } from "@/features/companion-state/useCompanionStore";
import type { ChibiCharacterProfile } from "@mochimate/shared";
import {
  ArrowLeft,
  Monitor,
  MousePointerClick,
  Plus,
  RefreshCw,
  Sparkles,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CHIBI_CATALOG } from "@/features/chibi-catalog";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import {
  checkDesktopShimejiStatus,
  spawnOnDesktopShimeji,
} from "@/features/shimeji/desktopBridge";

interface WebShimejiPet {
  id: string;
  profile: ChibiCharacterProfile;
  awakened: boolean;
  agent: ShimejiPetAgent;
  chibiForm?: LoadedShimejiForm;
  awakenedForm?: LoadedShimejiForm;
}

export default function ShimejiPlaygroundPage() {
  const store = useCompanionStore();
  const storeRef = useRef(store);
  storeRef.current = store;

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const petsRef = useRef<WebShimejiPet[]>([]);
  const draggingRef = useRef<{ pet: WebShimejiPet; moved: boolean; lastT: number } | null>(
    null
  );
  const hoveredIdRef = useRef<string | null>(null);
  const nextSeqRef = useRef(1);

  const [desktopOnline, setDesktopOnline] = useState(false);
  const [petCount, setPetCount] = useState(0);
  const [all2D, setAll2D] = useState(false);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);

  const refreshBridge = async () => {
    const ok = await checkDesktopShimejiStatus();
    setDesktopOnline(ok);
  };

  const spawnWebPet = async (profile: ChibiCharacterProfile, awakened = all2D) => {
    const canvas = canvasRef.current;
    const width = canvas?.clientWidth || 900;
    const height = canvas?.clientHeight || 480;
    const startX =
      140 + ((petsRef.current.length * 165) % Math.max(200, width - 280));

    const agent = new ShimejiPetAgent(
      profile.trait,
      {
        width,
        height,
        floorY: height - 38,
        petHalfWidth: 56,
        petHeight: awakened ? 210 : 165,
      },
      startX,
      height - 38
    );

    const pet: WebShimejiPet = {
      id: `web-pet-${nextSeqRef.current++}`,
      profile,
      awakened,
      agent,
    };
    petsRef.current.push(pet);
    setPetCount(petsRef.current.length);

    const outfit = profile.outfits[0];
    const [chibiForm, awakenedForm] = await Promise.all([
      loadShimejiFormAssets(outfit.layered, outfit.sprites.neutral),
      loadShimejiFormAssets(
        profile.awakening.layered2D,
        profile.awakening.sprite2D
      ),
    ]);
    pet.chibiForm = chibiForm;
    pet.awakenedForm = awakenedForm;
  };

  useEffect(() => {
    void refreshBridge();
    const timer = window.setInterval(() => void refreshBridge(), 4000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const syncSize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      for (const pet of petsRef.current) {
        pet.agent.setBounds({
          width: w,
          height: h,
          floorY: h - 38,
          petHalfWidth: 56,
          petHeight: pet.awakened ? 210 : 165,
        });
      }
    };

    syncSize();
    window.addEventListener("resize", syncSize);

    if (petsRef.current.length === 0) {
      for (const profile of CHIBI_CATALOG) {
        void spawnWebPet(profile, false);
      }
    }

    let rafId = 0;
    let lastT = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      const peers = petsRef.current.map((p) => ({
        agent: p.agent,
        name: p.profile.name,
      }));

      for (const pet of petsRef.current) {
        pet.agent.stepSocialAwareness(peers, dt);
        const snap = pet.agent.step(dt);
        const savedWardrobe = storeRef.current.perChibi[pet.profile.id]?.wardrobe;
        drawLayeredShimejiPet(
          ctx,
          pet.awakened ? pet.awakenedForm : pet.chibiForm,
          {
            snapshot: snap,
            displayHeight: pet.awakened ? 210 : 165,
            elapsedSec: now / 1000,
            isHovered: hoveredIdRef.current === pet.id,
            showShadow: true,
            profile: pet.profile,
            wardrobe: savedWardrobe,
            isAwakened: pet.awakened,
          }
        );
      }

      rafId = window.requestAnimationFrame(render);
    };

    rafId = window.requestAnimationFrame(render);
    return () => {
      window.removeEventListener("resize", syncSize);
      window.cancelAnimationFrame(rafId);
    };
    // Run once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const toCanvasPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const hitTest = (x: number, y: number): WebShimejiPet | null => {
    for (let i = petsRef.current.length - 1; i >= 0; i--) {
      const pet = petsRef.current[i];
      const h = pet.awakened ? 210 : 165;
      if (
        Math.abs(x - pet.agent.x) <= 68 &&
        y >= pet.agent.y - h - 16 &&
        y <= pet.agent.y + 12
      ) {
        return pet;
      }
    }
    return null;
  };

  const handleCallRealDesktop = async (chibiId: string) => {
    const ok = await spawnOnDesktopShimeji({
      chibiId,
      awakenedForm: all2D,
    });
    if (ok) {
      setStatusNotice(
        `ÄÃ£ tháº£ ${chibiId} lÃªn mÃ n hÃ¬nh Windows Desktop tháº­t cá»§a báº¡n! NhÃ¬n xuá»‘ng thanh Taskbar nhÃ©~`
      );
    } else {
      setStatusNotice(
        "á»¨ng dá»¥ng Electron Shimeji Desktop chÆ°a báº­t. HÃ£y má»Ÿ terminal cháº¡y `pnpm desktop` táº¡i d:\\DuAnMa Ä‘á»ƒ báº­t overlay trong suá»‘t trÃªn toÃ n mÃ n hÃ¬nh!"
      );
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-5 px-5 py-8">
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
              Shimeji AI & Physics Engine â€¢ Chibi Äi TrÃªn MÃ n HÃ¬nh
            </p>
            <h1 className="text-2xl font-black">
              Shimeji Desktop Companion & SÃ¢n Táº­p Web
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-black ${
              desktopOnline
                ? "bg-[#dcfce7] text-[#166534]"
                : "bg-[#fef3c7] text-[#92400e]"
            }`}
          >
            <Monitor className="h-3.5 w-3.5" />
            {desktopOnline
              ? "Desktop Overlay: ÄANG Báº¬T"
              : "Desktop Overlay: ChÆ°a báº­t (pnpm desktop)"}
          </span>
          <SquishyButton
            variant="ghost"
            sound="pop"
            onClick={() => void refreshBridge()}
            className="px-3 py-1.5 text-xs"
          >
            <RefreshCw className="h-3.5 w-3.5" />
          </SquishyButton>
        </div>
      </header>

      <PastelCard className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex flex-wrap gap-2">
            {CHIBI_CATALOG.map((c) => (
              <SquishyButton
                key={c.id}
                variant="secondary"
                sound="chime"
                onClick={() => void spawnWebPet(c, all2D)}
                className="px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" /> Tháº£ {c.name} ({petCount} bÃ©)
              </SquishyButton>
            ))}

            <SquishyButton
              variant={all2D ? "primary" : "secondary"}
              sound="chime"
              onClick={() => {
                const next = !all2D;
                setAll2D(next);
                for (const p of petsRef.current) {
                  p.awakened = next;
                  p.agent.triggerPet();
                }
              }}
              className="px-3.5 py-1.5 text-xs"
            >
              <Sparkles className="h-3.5 w-3.5" /> Äá»•i {all2D ? "Chibi" : "2D Thá»©c Tá»‰nh"}
            </SquishyButton>

            <SquishyButton
              variant="ghost"
              sound="pop"
              onClick={() => {
                for (const p of petsRef.current) p.agent.commandAction("climb");
              }}
              className="px-3 py-1.5 text-xs"
            >
              Cho leo cáº¡nh mÃ n hÃ¬nh
            </SquishyButton>

            <SquishyButton
              variant="ghost"
              sound="pop"
              onClick={() => {
                petsRef.current.splice(2);
                setPetCount(petsRef.current.length);
              }}
              className="px-3 py-1.5 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" /> Giá»¯ 2 bÃ©
            </SquishyButton>
          </div>

          <div className="flex flex-wrap gap-2">
            {CHIBI_CATALOG.map((c) => (
              <SquishyButton
                key={`desk-${c.id}`}
                variant="primary"
                sound="chime"
                onClick={() => void handleCallRealDesktop(c.id)}
                className="px-3 py-1.5 text-xs"
              >
                <Monitor className="h-3.5 w-3.5" /> Tháº£ {c.name} lÃªn Windows
              </SquishyButton>
            ))}
          </div>
        </div>

        {statusNotice && (
          <p className="rounded-xl bg-[#faf7f2] px-3 py-2 text-xs font-bold text-[#5a535c]">
            {statusNotice}
          </p>
        )}

        {/* Interactive Mock Windows Desktop Stage */}
        <div className="relative h-[470px] w-full overflow-hidden rounded-3xl border-2 border-[#e4ddd4] bg-gradient-to-br from-[#e0e7ff] via-[#fce7f3] to-[#fff7ed] shadow-inner">
          {/* Decorative Desktop Wallpaper Icons */}
          <div className="pointer-events-none absolute top-4 left-4 flex flex-col gap-3 text-[11px] font-bold text-[#49424a]/75">
            <div className="flex flex-col items-center gap-1 rounded-xl bg-white/60 p-2">
              <Sparkles className="h-5 w-5 text-[#c93b6b]" />
              <span>MochiMate</span>
            </div>
            <div className="flex flex-col items-center gap-1 rounded-xl bg-white/60 p-2">
              <MousePointerClick className="h-5 w-5 text-[#7c3aed]" />
              <span>Náº¯m cá»• & QuÄƒng!</span>
            </div>
          </div>

          <canvas
            ref={canvasRef}
            onPointerMove={(e) => {
              const pos = toCanvasPos(e);
              const now = performance.now();
              if (draggingRef.current) {
                const dt = (now - draggingRef.current.lastT) / 1000;
                draggingRef.current.lastT = now;
                draggingRef.current.moved = true;
                draggingRef.current.pet.agent.moveDrag(pos.x, pos.y, dt);
                return;
              }
              const hit = hitTest(pos.x, pos.y);
              hoveredIdRef.current = hit ? hit.id : null;
              e.currentTarget.style.cursor = hit ? "grab" : "default";
            }}
            onPointerDown={(e) => {
              const pos = toCanvasPos(e);
              const hit = hitTest(pos.x, pos.y);
              if (!hit) return;
              e.currentTarget.setPointerCapture(e.pointerId);
              hit.agent.startDrag(pos.x, pos.y);
              draggingRef.current = { pet: hit, moved: false, lastT: performance.now() };
              e.currentTarget.style.cursor = "grabbing";
            }}
            onPointerUp={(e) => {
              if (!draggingRef.current) return;
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
              const { pet, moved } = draggingRef.current;
              draggingRef.current = null;
              pet.agent.releaseDrag();
              if (!moved) {
                const reaction = resolvePersonalityReaction(
                  pet.profile.trait,
                  "pet_head"
                );
                pet.agent.triggerPet(reaction.dialogueHint);
              }
              e.currentTarget.style.cursor = "grab";
            }}
            className="relative z-10 h-full w-full touch-none"
          />

          {/* Simulated Windows Taskbar Floor */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[38px] items-center justify-between border-t border-white/70 bg-white/80 px-4 text-xs font-extrabold text-[#4d344e] backdrop-blur-md">
            <span>ðŸªŸ Windows Taskbar â€¢ CÃ¡c bÃ© Ä‘i láº¡i, ngá»“i nghá»‰, ngá»§ Zzz & leo cáº¡nh mÃ n hÃ¬nh ngay trÃªn nÃ y</span>
            <span className="text-[#c93b6b]">KÃ©o bÃ© lÃªn trá»i rá»“i quÄƒng thá»­ nhÃ©!</span>
          </div>
        </div>
      </PastelCard>

      <PastelCard className="bg-gradient-to-r from-[#fff5fa] to-[#f3efff] text-xs leading-relaxed text-[#49424a]">
        <p className="font-black text-[#2a2529]">
          CÃ¡ch cháº¡y Shimeji Tháº­t (Trong suá»‘t, Always-on-Top, XuyÃªn Click) trÃªn mÃ n hÃ¬nh Windows:
        </p>
        <p className="mt-1">
          Do báº£o máº­t cá»§a trÃ¬nh duyá»‡t Chrome khÃ´ng cho phÃ©p website tá»± váº½ Ä‘Ã¨ trong suá»‘t ra ngoÃ i cá»­a sá»• trÃ¬nh duyá»‡t,
          dá»± Ã¡n Ä‘Ã£ tÃ­ch há»£p sáºµn app <strong>Electron Shimeji Overlay (<code>apps/desktop</code>)</strong> dÃ¹ng chung 100% nhÃ¢n váº­t & animation Ä‘a lá»›p.
          Báº¡n má»Ÿ terminal táº¡i <code>d:\DuAnMa</code> vÃ  cháº¡y lá»‡nh:{" "}
          <code className="rounded bg-white px-2 py-0.5 font-black text-[#c93b6b]">
            pnpm desktop
          </code>{" "}
          â€” ngay láº­p tá»©c cáº£ <strong>Mochi Berry</strong> vÃ  <strong>Luna Noctis</strong> sáº½ bÆ°á»›c ra Ä‘i dáº¡o trÃªn thanh Taskbar Windows cá»§a báº¡n (chuá»™t pháº£i vÃ o bÃ© hoáº·c icon khay há»‡ thá»‘ng Ä‘á»ƒ Ä‘á»•i 2D/trang phá»¥c/gá»i thÃªm bÃ©)!
        </p>
      </PastelCard>
    </main>
  );
}
