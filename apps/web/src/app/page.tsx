"use client";

import { APP_NAME, STARTER_SERIES } from "@mochimate/shared";
import { Pause, Play, Sparkles, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CuteModal } from "@/features/design-system/components/CuteModal";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { playCuteBoop, setSoundMuted } from "@/features/design-system/sound";

export default function HomePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);

  const toggleSound = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
    if (!next) {
      playCuteBoop("chime");
    }
  };

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-10 px-5 py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <span
            data-paused={motionPaused}
            className="ambient-float inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-[#ff8ec4] to-[#a78bfa] text-white shadow-md"
          >
            <Sparkles className="h-5 w-5" />
          </span>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-widest text-[#d93d87]">
              Phase 0 • Khung Nền & Design System
            </p>
            <h1 className="text-2xl font-black tracking-tight">{APP_NAME}</h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <SquishyButton
            variant="ghost"
            sound="pop"
            onClick={() => setMotionPaused((prev) => !prev)}
          >
            {motionPaused ? (
              <>
                <Play className="h-4 w-4" /> Bật chuyển động nền
              </>
            ) : (
              <>
                <Pause className="h-4 w-4" /> Tạm dừng chuyển động nền
              </>
            )}
          </SquishyButton>

          <SquishyButton variant="secondary" sound="none" onClick={toggleSound}>
            {muted ? (
              <>
                <VolumeX className="h-4 w-4 text-[#d93d87]" /> Đang tắt tiếng
              </>
            ) : (
              <>
                <Volume2 className="h-4 w-4 text-[#d93d87]" /> Âm thanh Bật
              </>
            )}
          </SquishyButton>
        </div>
      </header>

      <PastelCard className="relative overflow-hidden">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="max-w-xl space-y-3">
            <span className="inline-block rounded-full bg-[#ffe6f3] px-3 py-1 text-xs font-extrabold text-[#d93d87]">
              Pastel Anime 2D • Sẵn sàng cho Phase 1 Engine
            </span>
            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Thế giới bạn đồng hành Chibi độc bản & biểu cảm đốn tim
            </h2>
            <p className="text-sm leading-relaxed text-[#7a627d] md:text-base">
              Khung dự án Monorepo, Living Documentation và Design System nảy
              vật lý đã sẵn sàng. Bấm nút bên dưới để thử hiệu ứng nút bấm,
              âm thanh boop và cửa sổ Pop-up thế hệ mới.
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <SquishyButton
                variant="primary"
                sound="chime"
                onClick={() => setModalOpen(true)}
              >
                <Sparkles className="h-4 w-4" /> Mở thử CuteModal
              </SquishyButton>
              <Link href="/dev/engine-lab">
                <SquishyButton variant="secondary" sound="boop">
                  Vào Phòng Test Engine (Phase 1)
                </SquishyButton>
              </Link>
            </div>
          </div>

          <div
            data-paused={motionPaused}
            className="ambient-float flex h-44 w-full shrink-0 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-[#f4cde0] bg-white/70 p-4 text-center md:w-64"
          >
            <p className="text-sm font-extrabold text-[#d93d87]">
              Sân khấu Chibi WebGL
            </p>
            <p className="mt-1 text-xs text-[#7a627d]">
              Lắp ráp ở Phase 1 & sản xuất từng bé từ Phase 2
            </p>
          </div>
        </div>
      </PastelCard>

      <section className="space-y-4">
        <h3 className="text-lg font-extrabold">3 Phân Hệ Khởi Đầu Đã Chốt</h3>
        <div className="grid gap-4 md:grid-cols-3">
          {STARTER_SERIES.map((series) => (
            <PastelCard key={series.slug} interactive>
              <div
                className="mb-3 h-2 w-12 rounded-full"
                style={{ backgroundColor: series.accentColor }}
              />
              <h4 className="text-lg font-black">{series.name}</h4>
              <p className="mt-1 text-sm text-[#7a627d]">{series.tagline}</p>
            </PastelCard>
          ))}
        </div>
      </section>

      <CuteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Thử nghiệm CuteModal & Light-Dismiss"
      >
        <div className="space-y-4 text-sm text-[#6b536e]">
          <p>
            Cửa sổ này dùng thẻ <code>&lt;dialog closedby=&quot;any&quot;&gt;</code>{" "}
            kết hợp hiệu ứng nảy vật lý. Bạn có thể bấm ra vùng nền tối bên
            ngoài, bấm phím <strong>Esc</strong> hoặc bấm nút Đóng để thoát.
          </p>
          <div className="flex justify-end">
            <SquishyButton
              variant="primary"
              sound="pop"
              onClick={() => setModalOpen(false)}
            >
              Đã hiểu rồi nè!
            </SquishyButton>
          </div>
        </div>
      </CuteModal>
    </main>
  );
}
