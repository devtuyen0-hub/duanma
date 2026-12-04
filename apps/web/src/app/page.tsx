"use client";

import { APP_NAME, STARTER_SERIES } from "@mochimate/shared";
import {
  Coffee,
  CreditCard,
  Gift,
  Grid,
  Monitor,
  Pause,
  Play,
  ShieldCheck,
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
import { MochiSeal } from "@/features/design-system/components/MochiSeal";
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
    <main className="mx-auto flex min-h-screen max-w-6xl flex-col gap-8 px-5 py-8 md:py-10">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <span
            data-paused={motionPaused}
            className="ambient-float inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-[#e4ddd4] bg-white shadow-[0_3px_0_#e4ddd4]"
          >
            <MochiSeal size={36} mood="happy" />
          </span>
          <div>
            <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-widest text-[#635c64]">
              <span className="h-2 w-2 rounded-full bg-[#257a63]" />
              MochiMate Stationery Edition • Live Desk Companion
            </p>
            <h1 className="text-2xl font-black tracking-tight text-[#2a2529]">
              {APP_NAME}
            </h1>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SquishyButton
            variant="ghost"
            sound="pop"
            onClick={() => setMotionPaused((prev) => !prev)}
            className="px-3.5 py-2 text-xs"
          >
            {motionPaused ? (
              <>
                <Play className="h-3.5 w-3.5" /> Bật chuyển động
              </>
            ) : (
              <>
                <Pause className="h-3.5 w-3.5" /> Tĩnh nền
              </>
            )}
          </SquishyButton>

          <SquishyButton
            variant="secondary"
            sound="none"
            onClick={toggleSound}
            className="px-3.5 py-2 text-xs"
          >
            {muted ? (
              <>
                <VolumeX className="h-3.5 w-3.5 text-[#635c64]" /> Đang tắt tiếng
              </>
            ) : (
              <>
                <Volume2 className="h-3.5 w-3.5 text-[#257a63]" /> Âm thanh Bật
              </>
            )}
          </SquishyButton>
        </div>
      </header>

      <PastelCard
        stampLabel="MochiMate Signature Desk"
        className="relative overflow-hidden"
      >
        <div className="grid items-center gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="inline-flex flex-wrap items-center gap-2">
              <span className="rounded-full border border-[#e4ddd4] bg-[#faf7f2] px-3 py-1 text-xs font-extrabold text-[#2a2529]">
                2D Spine & Shimeji Desktop
              </span>
              <span className="rounded-full bg-[#eaf7f2] px-3 py-1 text-xs font-extrabold text-[#257a63]">
                PayOS / VietQR + Hòm thư Server Ready
              </span>
            </div>

            <h2 className="text-3xl font-black leading-[1.18] tracking-tight text-[#2a2529] md:text-4xl">
              Góc bàn làm việc gọn gàng với bạn đồng hành Chibi độc bản
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-[#635c64] md:text-base">
              Tương tác trực tiếp trên web hoặc thả bé đi dạo ngoài Desktop như
              Shimeji: xoa đầu, véo má phồng, thay trang phục, học cùng Lofi
              Pomodoro và nhận quà từ Hòm thư đồng bộ server.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-2">
              <Link href={`/chibi/${featuredProfile.id}`}>
                <SquishyButton variant="primary" sound="chime">
                  <Shirt className="h-4 w-4" /> Chăm sóc {featuredProfile.name}
                </SquishyButton>
              </Link>
              <Link href="/collections">
                <SquishyButton variant="secondary" sound="chime">
                  <Grid className="h-4 w-4" /> Bộ Sưu Tập
                </SquishyButton>
              </Link>
              <Link href="/shimeji">
                <SquishyButton variant="secondary" sound="chime">
                  <Monitor className="h-4 w-4" /> Shimeji Desktop
                </SquishyButton>
              </Link>
              <Link href="/room">
                <SquishyButton variant="secondary" sound="chime">
                  <Coffee className="h-4 w-4" /> Phòng Lofi
                </SquishyButton>
              </Link>
              <Link href="/support">
                <SquishyButton variant="ghost" sound="boop">
                  <CreditCard className="h-4 w-4" /> Nạp Xu & Hỗ trợ
                </SquishyButton>
              </Link>
              <Link href="/gacha">
                <SquishyButton variant="ghost" sound="boop">
                  <Gift className="h-4 w-4" /> Hộp Mù
                </SquishyButton>
              </Link>
              <Link href="/admin">
                <SquishyButton variant="ghost" sound="pop">
                  <ShieldCheck className="h-4 w-4" /> Admin
                </SquishyButton>
              </Link>
              <SquishyButton
                variant="ghost"
                sound="boop"
                onClick={() => setModalOpen(true)}
              >
                <Sparkles className="h-4 w-4" /> Dấu ấn UI
              </SquishyButton>
            </div>
          </div>

          <div className="flex w-full flex-col gap-3 rounded-[20px] border border-[#e4ddd4] bg-[#faf7f2] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#635c64]">
                Chọn Bé Đứng Bàn
              </span>
              <div className="flex flex-wrap gap-1.5">
                {CHIBI_CATALOG.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setFeaturedId(item.id)}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[11px] font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a2529] ${
                      featuredProfile.id === item.id
                        ? "bg-[#2a2529] text-[#faf7f2] shadow-xs"
                        : "border border-[#e4ddd4] bg-white text-[#635c64] hover:text-[#2a2529]"
                    }`}
                  >
                    {item.name}
                  </button>
                ))}
              </div>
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
          <div>
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#635c64]">
              Series Catalog
            </p>
            <h3 className="text-lg font-black text-[#2a2529]">
              3 Phân Hệ Khởi Đầu Đã Chốt
            </h3>
          </div>
          <Link
            href="/collections"
            className="text-xs font-extrabold text-[#c93b6b] hover:underline"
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
                    <span className="inline-flex items-center gap-2 text-xs font-extrabold text-[#635c64]">
                      <span
                        className="h-2.5 w-8 rounded-full"
                        style={{ backgroundColor: series.accentColor }}
                      />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                        count > 0
                          ? "bg-[#eaf7f2] text-[#257a63]"
                          : "border border-[#e4ddd4] bg-[#faf7f2] text-[#635c64]"
                      }`}
                    >
                      {count > 0 ? `${count} bé khả dụng` : "Sắp ra mắt"}
                    </span>
                  </div>
                  <h4 className="text-lg font-black text-[#2a2529]">
                    {series.name}
                  </h4>
                  <p className="mt-1 text-sm leading-relaxed text-[#635c64]">
                    {series.tagline}
                  </p>
                </PastelCard>
              </Link>
            );
          })}
        </div>
      </section>

      <CuteModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Bảng màu MochiMate Stationery"
      >
        <div className="space-y-4 text-sm text-[#635c64]">
          <p>
            Giao diện mới kết hợp nền{" "}
            <strong className="text-[#2a2529]">Warm Oat Paper (#FAF7F2)</strong>{" "}
            dịu mắt, chữ{" "}
            <strong className="text-[#2a2529]">Cocoa Ink (#2A2529)</strong> đạt
            chuẩn tương phản WCAG cùng điểm nhấn{" "}
            <strong className="text-[#c93b6b]">Berry Coral</strong> &{" "}
            <strong className="text-[#257a63]">Matcha Mint</strong> vừa trung tính
            vừa mang dấu ấn MochiSeal riêng biệt.
          </p>
          <div className="grid grid-cols-4 gap-2 text-center text-[11px] font-bold">
            <div className="rounded-xl border border-[#e4ddd4] bg-[#faf7f2] p-2">
              <div className="mx-auto mb-1 h-5 w-5 rounded-full border border-[#e4ddd4] bg-[#faf7f2]" />
              Oat
            </div>
            <div className="rounded-xl border border-[#e4ddd4] bg-white p-2">
              <div className="mx-auto mb-1 h-5 w-5 rounded-full bg-[#2a2529]" />
              Cocoa
            </div>
            <div className="rounded-xl border border-[#e4ddd4] bg-[#fdf0f4] p-2">
              <div className="mx-auto mb-1 h-5 w-5 rounded-full bg-[#c93b6b]" />
              Berry
            </div>
            <div className="rounded-xl border border-[#e4ddd4] bg-[#eaf7f2] p-2">
              <div className="mx-auto mb-1 h-5 w-5 rounded-full bg-[#257a63]" />
              Mint
            </div>
          </div>
          <div className="flex justify-end">
            <SquishyButton
              variant="primary"
              sound="pop"
              onClick={() => setModalOpen(false)}
            >
              Đóng cửa sổ
            </SquishyButton>
          </div>
        </div>
      </CuteModal>
    </main>
  );
}
