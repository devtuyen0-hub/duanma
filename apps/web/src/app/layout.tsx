import type { Metadata } from "next";
import { AppTopNav } from "@/features/design-system/components/AppTopNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "MochiMate — Không Gian Chibi Đồng Hành",
  description:
    "Bạn đồng hành Chibi & Shimeji phong cách Stationery ấm áp: biểu cảm sống động, tủ đồ, Lofi Pomodoro và hệ thống quà tặng.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi">
      <body className="antialiased">
        <AppTopNav />
        {children}
      </body>
    </html>
  );
}
