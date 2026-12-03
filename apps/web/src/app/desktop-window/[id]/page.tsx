import { notFound } from "next/navigation";
import { getChibiProfileById } from "@/features/chibi-catalog";
import { DesktopCompanionView } from "@/features/desktop-window/components/DesktopCompanionView";

export default async function ChibiDesktopWindowPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const profile = getChibiProfileById(id);
  if (!profile) {
    notFound();
  }

  return <DesktopCompanionView profile={profile} />;
}
