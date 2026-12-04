"use client";

import { APP_NAME } from "@mochimate/shared";
import {
  Camera,
  Coffee,
  Coins,
  Gem,
  Gift,
  Grid,
  Home,
  Mail,
  Monitor,
  Sparkles,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCompanionStore } from "@/features/companion-state/useCompanionStore";

const NAV_ITEMS = [
  { href: "/", label: "Trang chủ", icon: Home },
  { href: "/collections", label: "Phân Hệ", icon: Grid },
  { href: "/room", label: "Phòng Lofi", icon: Coffee },
  { href: "/shimeji", label: "Shimeji", icon: Monitor },
  { href: "/gacha", label: "Hộp Mù", icon: Gift },
  { href: "/mailbox", label: "Hòm Thư", icon: Mail },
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
    <nav
      aria-label="Điều hướng chính MochiMate"
      className="sticky top-0 z-40 border-b border-[#f4cde0]/70 bg-white/80 backdrop-blur-md"
    >
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-2.5">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-black text-[#3c2a3e]"
        >
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff8ec4] to-[#a78bfa] text-white shadow-xs">
            <Sparkles className="h-4 w-4" />
          </span>
          <span>{APP_NAME}</span>
        </Link>

        <div className="flex flex-wrap items-center gap-1.5">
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
                className={`relative inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-extrabold transition ${
                  active
                    ? "bg-[#d93d87] text-white shadow-xs"
                    : "bg-[#fff4fa] text-[#5b4360] hover:bg-[#ffe6f3]"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                <span>{item.label}</span>
                {item.href === "/mailbox" && unclaimedCount > 0 && (
                  <span
                    className={`ml-0.5 rounded-full px-1.5 py-0.2 text-[10px] font-black ${
                      active
                        ? "bg-white text-[#d93d87]"
                        : "bg-[#f43f97] text-white"
                    }`}
                  >
                    {unclaimedCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>

        <div className="hidden items-center gap-1.5 sm:flex">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#fff5d6] px-2.5 py-1 text-[11px] font-black text-[#92400e]">
            <Coins className="h-3 w-3 text-[#d97706]" /> {store.coins}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-[#ede9fe] px-2.5 py-1 text-[11px] font-black text-[#5b21b6]">
            <Gem className="h-3 w-3 text-[#7c3aed]" /> {store.diamonds}
          </span>
        </div>
      </div>
    </nav>
  );
}
