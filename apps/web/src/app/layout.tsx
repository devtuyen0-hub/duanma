import type { Metadata } from "next";
import { AppTopNav } from "@/features/design-system/components/AppTopNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "MochiMate — Bạn Đồng Hành Chibi Pastel",
  description:
    "Nuôi bạn đồng hành Chibi độc bản, biểu cảm sống động, tặng quà hảo cảm và đồng hành tập trung mỗi ngày.",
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
