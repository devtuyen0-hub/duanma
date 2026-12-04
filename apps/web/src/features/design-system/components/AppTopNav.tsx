"use client";

import { APP_NAME } from "@mochimate/shared";
import {
  Camera,
  Coffee,
  Coins,
  CreditCard,
  Gem,
  Gift,
  Grid,
  Home,
  Mail,
  Monitor,
  ShieldCheck,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCompanionStore } from "@/features/companion-state/useCompanionStore";
import { MochiSeal } from "./MochiSeal";

const NAV_ITEMS = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/collections", label: "Phân Hệ", icon: Grid },
  { href: "/room", label: "Phòng Lofi", icon: Coffee },
  { href: "/shimeji", label: "Shimeji", icon: Monitor },
  { href: "/gacha", label: "Hộp Mù", icon: Gift },
  { href: "/mailbox", label: "Hòm Thư", icon: Mail },
  { href: "/support", label: "Nạp & Hỗ Trợ", icon: CreditCard },
  { href: "/admin", label: "Admin", icon: ShieldCheck },
  { href: "/share", label: "Thẻ 9:16", icon: Camera },
] as const;

export function AppTopNav() {
  const pathname = usePathname();
  const store = useCompanionStore();

  // Keep compact Floating Desktop Windows free of navigation chrome
  if (pathname?.startsWith("/desktop-window")) {
    return null;
  }

  const unclaimedCount = store.mailbox.filter((m) => !m.claimed).length;

  return (
    <header className="sticky top-0 z-40 border-b border-[#e4ddd4] bg-[#faf7f2]/92 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-2.5 px-4 py-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-black tracking-tight text-[#2a2529] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a2529] rounded-xl pr-2"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-[#e4ddd4] bg-white shadow-[0_2px_0_#e4ddd4]">
            <MochiSeal size={24} mood="wink" />
          </span>
          <span>{APP_NAME}</span>
        </Link>

        <nav
          aria-label="Điều hướng chính MochiMate"
          className="flex flex-wrap items-center gap-1.5"
        >
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`relative inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-extrabold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#2a2529] ${
                  active
                    ? "bg-[#2a2529] text-[#faf7f2] shadow-[0_2px_0_#00000022]"
                    : "border border-[#e4ddd4] bg-white text-[#635c64] hover:border-[#c9bfb2] hover:text-[#2a2529]"
                }`}
              >
                {active && (
                  <span
                    aria-hidden="true"
                    className="h-1.5 w-1.5 rounded-full bg-[#e66c96]"
                  />
                )}
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.href === "/mailbox" && unclaimedCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                      active
                        ? "bg-[#c93b6b] text-white"
                        : "bg-[#c93b6b] text-white"
                    }`}
                  >
                    {unclaimedCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-1.5 lg:flex">
          <span className="inline-flex items-center gap-1 rounded-full border border-[#edd9b1] bg-[#fef5e4] px-2.5 py-1 text-[11px] font-black text-[#9e5808]">
            <Coins className="h-3 w-3 text-[#b86b11]" /> {store.coins}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full border border-[#dbd4fa] bg-[#f1eeff] px-2.5 py-1 text-[11px] font-black text-[#5946b2]">
            <Gem className="h-3 w-3 text-[#5946b2]" /> {store.diamonds}
          </span>
        </div>
      </div>
    </header>
  );
}
