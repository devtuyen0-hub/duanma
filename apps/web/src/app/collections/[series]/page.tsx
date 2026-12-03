import { ArrowLeft, Crown, Shirt, Sparkles } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  getChibiCatalogNumber,
  getChibisBySeries,
  getSeriesMetadata,
} from "@/features/chibi-catalog";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

export default async function SeriesCollectionPage({
  params,
}: {
  params: Promise<{ series: string }>;
}) {
  const { series } = await params;
  const seriesMeta = getSeriesMetadata(series);
  if (!seriesMeta) {
    notFound();
  }

  const members = getChibisBySeries(seriesMeta.slug);

  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-7 px-5 py-10">
      <div className="flex flex-wrap items-center gap-2.5">
        <Link
          href="/collections"
          className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#5b4360] shadow-sm hover:bg-white"
        >
          <ArrowLeft className="h-4 w-4" /> Tất cả Phân Hệ
        </Link>
        <Link
          href="/"
          className="inline-flex items-center gap-1 rounded-full bg-white/70 px-3 py-2 text-xs font-bold text-[#7a627d] hover:bg-white"
        >
          Trang chủ
        </Link>
      </div>

      <PastelCard className="flex flex-col gap-2">
        <div
          className="h-2.5 w-16 rounded-full"
          style={{ backgroundColor: seriesMeta.accentColor }}
        />
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h1 className="text-3xl font-black text-[#3c2a3e]">
            {seriesMeta.name}
          </h1>
          <span className="rounded-full bg-[#ffe6f3] px-3 py-1 text-xs font-extrabold text-[#d93d87]">
            {members.length} thành viên
          </span>
        </div>
        <p className="text-sm text-[#7a627d]">{seriesMeta.tagline}</p>
      </PastelCard>

      {members.length > 0 ? (
        <section className="grid gap-5 md:grid-cols-2">
          {members.map((chibi) => {
            const num = getChibiCatalogNumber(chibi.id);
            return (
              <PastelCard
                key={chibi.id}
                interactive
                className="flex flex-col justify-between gap-4"
              >
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <div className="relative flex h-44 w-full shrink-0 items-center justify-center rounded-2xl bg-gradient-to-b from-[#fff5fa] to-[#f4edff] p-3 sm:w-44">
                    <img
                      src={chibi.outfits[0].sprites.neutral}
                      alt={chibi.name}
                      className="h-full w-full object-contain"
                    />
                    <span className="absolute top-2.5 left-2.5 rounded-full bg-white/90 px-2.5 py-0.5 text-[10px] font-black text-[#d93d87] shadow-xs">
                      Bé #{num} • {chibi.rarity}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <h2 className="text-xl font-black text-[#3c2a3e]">
                      {chibi.name}
                    </h2>
                    <p className="text-xs font-extrabold text-[#d93d87]">
                      {chibi.title}
                    </p>
                    <p className="text-xs leading-relaxed text-[#6b536e]">
                      {chibi.bio}
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-bold text-[#7a627d]">
                      <span className="rounded-full bg-[#f8eff9] px-2.5 py-0.5">
                        {chibi.outfits.length} trang phục
                      </span>
                      <span className="rounded-full bg-[#f8eff9] px-2.5 py-0.5">
                        {chibi.exclusiveActions.length} động tác riêng
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#fff1f8] px-2.5 py-0.5 text-[#d93d87]">
                        <Crown className="h-3 w-3" /> 2D Lv.
                        {chibi.awakening.maxBondLevel}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 border-t border-[#f4dfeb] pt-3">
                  <Link href={`/chibi/${chibi.id}`} className="flex-1">
                    <SquishyButton
                      variant="primary"
                      sound="chime"
                      className="w-full"
                    >
                      <Shirt className="h-4 w-4" /> Vào Tủ Đồ & Tương Tác
                    </SquishyButton>
                  </Link>
                </div>
              </PastelCard>
            );
          })}
        </section>
      ) : (
        <PastelCard className="flex flex-col items-center gap-3 py-12 text-center">
          <Sparkles className="h-8 w-8 text-[#60a5fa]" />
          <h2 className="text-lg font-black text-[#3c2a3e]">
            Phân hệ {seriesMeta.name} đang chuẩn bị ra mắt!
          </h2>
          <p className="max-w-md text-xs text-[#7a627d]">
            Theo nguyên tắc làm chắc từng bé một, bé đầu tiên của phân hệ này
            (Bé #3) sẽ được vẽ bản mẫu concept để bạn duyệt trước khi phát triển.
          </p>
          <Link href="/collections">
            <SquishyButton variant="secondary" sound="pop">
              Quay lại Bộ Sưu Tập
            </SquishyButton>
          </Link>
        </PastelCard>
      )}
    </main>
  );
}
