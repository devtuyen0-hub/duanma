import { STARTER_SERIES } from "@mochimate/shared";
import { ArrowLeft, ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { getChibisBySeries } from "@/features/chibi-catalog";
import { PastelCard } from "@/features/design-system/components/PastelCard";
import { SquishyButton } from "@/features/design-system/components/SquishyButton";

export default function CollectionsPage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-5 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full bg-white/85 px-4 py-2 text-xs font-extrabold text-[#49424a] shadow-sm hover:bg-white"
          >
            <ArrowLeft className="h-4 w-4" /> Trang chá»§
          </Link>
          <div>
            <p className="text-xs font-extrabold uppercase tracking-wider text-[#c93b6b]">
              TÃ¡ch RiÃªng Tá»«ng PhÃ¢n Há»‡ â€¢ Gá»n Äáº¹p & KhÃ´ng Rá»‘i Máº¯t
            </p>
            <h1 className="text-2xl font-black">Bá»™ SÆ°u Táº­p Báº¡n Äá»“ng HÃ nh</h1>
          </div>
        </div>
      </div>

      <section className="grid gap-5 md:grid-cols-3">
        {STARTER_SERIES.map((series) => {
          const members = getChibisBySeries(series.slug);
          return (
            <PastelCard
              key={series.slug}
              interactive
              className="flex flex-col justify-between gap-5"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <div
                    className="h-2.5 w-14 rounded-full"
                    style={{ backgroundColor: series.accentColor }}
                  />
                  <span className="rounded-full bg-[#f8eff9] px-3 py-1 text-[11px] font-extrabold text-[#5a535c]">
                    {members.length > 0
                      ? `${members.length} bÃ© Ä‘Ã£ ra máº¯t`
                      : "Sáº¯p ra máº¯t"}
                  </span>
                </div>

                <div>
                  <h2 className="text-xl font-black text-[#2a2529]">
                    {series.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#635c64]">
                    {series.tagline}
                  </p>
                </div>

                {members.length > 0 ? (
                  <div className="flex flex-wrap gap-2 pt-2">
                    {members.map((member) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-2 rounded-2xl bg-[#fff5fa] px-2.5 py-1.5 text-xs font-bold text-[#2a2529]"
                      >
                        <img
                          src={member.outfits[0].sprites.neutral}
                          alt={member.name}
                          className="h-9 w-9 rounded-xl bg-white/80 object-contain"
                        />
                        <div>
                          <p className="leading-tight font-black">
                            {member.name}
                          </p>
                          <p className="text-[10px] font-extrabold text-[#c93b6b]">
                            {member.rarity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="flex items-center gap-2 rounded-2xl bg-[#f7f8ff] px-3 py-3 text-xs font-bold text-[#635c64]">
                    <Sparkles className="h-4 w-4 text-[#60a5fa]" />
                    <span>BÃ© #3 Ä‘ang chuáº©n bá»‹ lÃªn concept...</span>
                  </div>
                )}
              </div>

              <Link href={`/collections/${series.slug}`} className="w-full">
                <SquishyButton
                  variant={members.length > 0 ? "primary" : "secondary"}
                  sound="chime"
                  className="w-full justify-between"
                >
                  <span>VÃ o phÃ²ng {series.name}</span>
                  <ArrowRight className="h-4 w-4" />
                </SquishyButton>
              </Link>
            </PastelCard>
          );
        })}
      </section>
    </main>
  );
}
