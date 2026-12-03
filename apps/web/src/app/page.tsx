"use client";

import { APP_NAME, STARTER_SERIES } from "@mochimate/shared";
import {
  Coffee,
  Gift,
  Grid,
  Monitor,
  Pause,
  Play,
  Shirt,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import {
  CHIBI_CATALOG,
  getChibisBySeries,
  LUNA_NOCTIS_PROFILE,
} from "@/features/chibi-catalog";
import { ArtistChibiStage } from "@/features/chibi-stage/components/ArtistChibiStage";
import { CuteModal } from "@/features/design-system/components/CuteModal";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";
import { playCuteBoop, setSoundMuted } from "@/features/design-system/sound";

export default function HomePage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [muted, setMuted] = useState(false);
  const [motionPaused, setMotionPaused] = useState(false);
  const [featuredId, setFeaturedId] = useState(LUNA_NOCTIS_PROFILE.id);

  const featuredProfile =
    CHIBI_CATALOG.find((c) => c.id === featuredId) ?? LUNA_NOCTIS_PROFILE;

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
              Phase 2 • Bé #2 Luna Noctis & Mochi Berry Đã Ra Mắt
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
              Chibi Cel-Shaded & Manhwa 2D Thức Tỉnh • Đung Đưa Mượt Live2D
            </span>
            <h2 className="text-3xl font-black leading-tight md:text-4xl">
              Thế giới bạn đồng hành Chibi độc bản & biểu cảm đốn tim
            </h2>
            <p className="text-sm leading-relaxed text-[#7a627d] md:text-base">
              Xoa đầu để bé vui bắn tim, véo má xem phản ứng tsundere phồng má,
              đổi trang phục & cày cấp mở khóa dạng 2D thả ra Desktop!
            </p>
            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link href="/collections">
                <SquishyButton variant="primary" sound="chime">
                  <Grid className="h-4 w-4" /> Bộ Sưu Tập Theo Phân Hệ
                </SquishyButton>
              </Link>
              <Link href={`/chibi/${featuredProfile.id}`}>
                <SquishyButton variant="secondary" sound="chime">
                  <Shirt className="h-4 w-4" /> Vào Tủ Đồ & Đút Quà
                </SquishyButton>
              </Link>
              <Link href="/room">
                <SquishyButton variant="secondary" sound="chime">
                  <Coffee className="h-4 w-4" /> Phòng Lofi & Pomodoro
                </SquishyButton>
              </Link>
              <Link href="/shimeji">
                <SquishyButton variant="secondary" sound="chime">
                  <Monitor className="h-4 w-4" /> Shimeji Desktop
                </SquishyButton>
              </Link>
              <Link href="/gacha">
                <SquishyButton variant="ghost" sound="boop">
                  <Gift className="h-4 w-4" /> Hộp Mù Gacha
                </SquishyButton>
              </Link>
              <Link href="/dev/engine-lab">
                <SquishyButton variant="ghost" sound="pop">
                  Engine Lab
                </SquishyButton>
              </Link>
              <SquishyButton
                variant="ghost"
                sound="boop"
                onClick={() => setModalOpen(true)}
              >
                <Sparkles className="h-4 w-4" /> CuteModal
              </SquishyButton>
            </div>
          </div>

          <div className="flex w-full shrink-0 flex-col gap-2 md:w-[340px]">
            <div className="flex justify-center gap-1.5">
              {CHIBI_CATALOG.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFeaturedId(item.id)}
                  className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold transition ${
                    featuredProfile.id === item.id
                      ? "bg-[#d93d87] text-white shadow-xs"
                      : "bg-[#f8eff9] text-[#6b536e] hover:bg-[#ffe6f3]"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <ArtistChibiStage
              profile={featuredProfile}
              wardrobe={{
                outfitId: featuredProfile.outfits[0].id,
                headwearId: null,
                eyewearId: null,
                handheldId: null,
              }}
              compact
            />
          </div>
        </div>
      </PastelCard>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-lg font-extrabold">3 Phân Hệ Khởi Đầu Đã Chốt</h3>
          <Link
            href="/collections"
            className="text-xs font-extrabold text-[#d93d87] hover:underline"
          >
            Xem toàn bộ phòng phân hệ →
          </Link>
        </div>
        <div className="grid gap-4 md:grid-cols-3">
          {STARTER_SERIES.map((series) => {
            const count = getChibisBySeries(series.slug).length;
            return (
              <Link key={series.slug} href={`/collections/${series.slug}`}>
                <PastelCard interactive className="h-full">
                  <div className="mb-3 flex items-center justify-between">
                    <div
                      className="h-2 w-12 rounded-full"
                      style={{ backgroundColor: series.accentColor }}
                    />
                    <span className="rounded-full bg-[#fff4fa] px-2.5 py-0.5 text-[10px] font-extrabold text-[#d93d87]">
                      {count > 0 ? `${count} bé` : "Sắp ra mắt"}
                    </span>
                  </div>
                  <h4 className="text-lg font-black">{series.name}</h4>
                  <p className="mt-1 text-sm text-[#7a627d]">{series.tagline}</p>
                </PastelCard>
              </Link>
            );
          })}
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
