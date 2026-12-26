import React, { Suspense } from "react";
import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SoundForgeProvider } from "@/lib/store";
import { AppShell } from "@/components/AppShell";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SoundForge AI — Make Any Song You Can Imagine",
  description:
    "Create original AI music, lyrics, instrumentals, and downloadable WAV tracks directly in your browser. Built with Next.js.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} dark h-full antialiased`}
    >
      <body className="min-h-full bg-[#050507] text-white font-sans">
        <SoundForgeProvider>
          <Suspense fallback={<div className="min-h-screen bg-[#050507]" />}>
            <AppShell>{children}</AppShell>
          </Suspense>
        </SoundForgeProvider>
      </body>
    </html>
  );
}
