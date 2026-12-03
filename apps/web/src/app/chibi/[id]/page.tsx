import { notFound } from "next/navigation";
import { getChibiProfileById } from "@/features/chibi-catalog";
import { ChibiDetailView } from "@/features/chibi-catalog/components/ChibiDetailView";

export default async function ChibiCharacterPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = getChibiProfileById(id);
  if (!profile) {
    notFound();
  }

  return <ChibiDetailView profile={profile} />;
}
