import type { Metadata, Viewport } from "next";
import QuizQrScanner from "@/components/QuizQrScanner";
import { quizIds } from "@/data/quizzes.server";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#fbfaf6",
};

export const metadata: Metadata = {
  title: "シルエットクイズ！ | MENTOR EYE",
  description: "目を手がかりにメンターを当てよう！会場のQRコードから参加するシルエットクイズ。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full antialiased">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        {/* Shared App Router root layout loads this stylesheet on every page.
            Build-time font download is unavailable in this environment. */}
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Mochiy+Pop+One&display=swap"
        />
      </head>
      <body className="min-h-full">{children}<QuizQrScanner ids={quizIds} /></body>
    </html>
  );
}
