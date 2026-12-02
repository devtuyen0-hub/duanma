"use client";

import { APP_NAME, STARTER_SERIES } from "@mochimate/shared";
import { Pause, Play, Shirt, Sparkles, Volume2, VolumeX } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { MOCHI_BERRY_PROFILE } from "@/features/chibi-catalog/mochiBerry";
import { ArtistChibiStage } from "@/features/chibi-stage/components/ArtistChibiStage";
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
              Phase 2 • Bé #1 Mochi Berry Đã Ra Mắt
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
              Pastel Anime 2D Chuẩn Họa Sĩ • Chơi Thử Ngay
            </span>
            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Thế giới bạn đồng hành Chibi độc bản & biểu cảm đốn tim
            </h2>
            <p className="text-sm leading-relaxed text-[#7a627d] md:text-base">
              Xoa đầu để bé vui bắn tim, véo má xem bé phồng má giận dỗi, hoặc
              vào tủ đồ phối trang phục & phụ kiện riêng cho từng bé!
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link href="/chibi/mochi-berry">
                <SquishyButton variant="primary" sound="chime">
                  <Shirt className="h-4 w-4" /> Tủ Đồ & 7 Biểu Cảm Mochi Berry
                </SquishyButton>
              </Link>
              <SquishyButton
                variant="secondary"
                sound="boop"
                onClick={() => setModalOpen(true)}
              >
                <Sparkles className="h-4 w-4" /> Mở CuteModal
              </SquishyButton>
              <Link href="/dev/engine-lab">
                <SquishyButton variant="ghost" sound="pop">
                  Engine Lab
                </SquishyButton>
              </Link>
            </div>
          </div>

          <div className="w-full shrink-0 md:w-[340px]">
            <ArtistChibiStage
              profile={MOCHI_BERRY_PROFILE}
              wardrobe={{
                outfitId: "cafe-maid",
                eyewearId: null,
                handheldId: null,
              }}
              compact
            />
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
