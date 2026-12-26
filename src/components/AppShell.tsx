"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Compass,
  CreditCard,
  Disc3,
  Home,
  Library,
  Menu,
  Sparkles,
  User,
  X,
  Zap,
} from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { AudioPlayer } from "./AudioPlayer";
import { AuthCreditsModal } from "./AuthCreditsModal";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/create", label: "Create", icon: Sparkles },
  { href: "/explore", label: "Explore", icon: Compass },
  { href: "/library", label: "Library", icon: Library },
  { href: "/pricing", label: "Pricing", icon: CreditCard },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, setAuthModalOpen, currentTrack } = useSoundForge();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#050507] text-white flex">
      {/* Desktop Sidebar (Suno-inspired fixed left rail) */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 z-40 w-[236px] flex-col border-r border-white/[0.07] bg-[#0b0b0f] px-3 py-5">
        <Link href="/" className="mb-8 flex items-center gap-2.5 px-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl suno-gradient-btn shadow-lg shadow-[#ff5f6d]/20">
            <Disc3 className="h-5 w-5 text-white" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="text-lg font-extrabold tracking-tight">SOUNDFORGE</span>
            <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-zinc-400">
              AI Studio
            </span>
          </div>
        </Link>

        <nav className="flex-1 space-y-1">
          {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
            const active = pathname === href || (href !== "/" && pathname.startsWith(href));
            return (
              <Link
                key={href}
                href={href}
                className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                  active
                    ? "bg-white/[0.1] text-white"
                    : "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                }`}
              >
                <Icon className={`h-4.5 w-4.5 ${active ? "text-[#ff7a3d]" : ""}`} />
                {label}
                {href === "/create" && (
                  <span className="ml-auto rounded-full bg-[#ff5f6d]/20 px-2 py-0.5 text-[10px] font-bold text-[#ff8b7a]">
                    NEW
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Credits Card */}
        <div className="mt-4 rounded-2xl border border-white/[0.08] bg-gradient-to-br from-[#19141d] to-[#111115] p-3.5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="flex items-center gap-1 font-semibold text-zinc-200">
              <Zap className="h-3.5 w-3.5 text-[#ffb347]" />
              Credits
            </span>
            <span className="font-mono text-white font-semibold">
              {user.isOwner ? "∞ FREE" : user.credits.toLocaleString()}
            </span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10 mb-3">
            <div
              className="h-full suno-gradient-btn"
              style={{
                width: user.isOwner
                  ? "100%"
                  : `${Math.min(100, (user.credits / Math.max(1, user.maxCredits)) * 100)}%`,
              }}
            />
          </div>
          <Link
            href="/pricing"
            className="block w-full rounded-full suno-gradient-btn py-1.5 text-center text-xs font-bold text-white transition-all"
          >
            {user.isOwner
              ? "OWNER · FREE UNLIMITED"
              : user.plan === "free"
                ? "Upgrade to Pro"
                : `${user.plan.toUpperCase()} Plan`}
          </Link>
        </div>

        {/* Auth Button */}
        <button
          onClick={() => setAuthModalOpen(true)}
          className="mt-3 flex items-center gap-2.5 rounded-xl border border-white/[0.08] bg-white/[0.03] px-3 py-2.5 text-left hover:bg-white/[0.07] transition-colors"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-black">
            <User className="h-4 w-4" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-white">
              {user.isSignedIn ? user.name : "Sign In / Join Free"}
            </p>
            <p className="truncate text-[10px] text-zinc-400">
              {user.isSignedIn ? user.email : "Save & publish tracks"}
            </p>
          </div>
        </button>
      </aside>

      {/* Mobile Top Header */}
      <header className="lg:hidden fixed inset-x-0 top-0 z-40 flex h-14 items-center justify-between border-b border-white/[0.08] bg-[#0b0b0f]/95 px-4 backdrop-blur-xl">
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setMobileOpen(true)}
            className="rounded-lg p-1.5 text-zinc-300 hover:bg-white/10"
            aria-label="Open menu"
          >
            <Menu className="h-5 w-5" />
          </button>
          <Link href="/" className="flex items-center gap-2">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg suno-gradient-btn">
              <Disc3 className="h-4 w-4 text-white" />
            </div>
            <span className="text-base font-extrabold tracking-tight">SOUNDFORGE</span>
          </Link>
        </div>

        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-mono text-amber-300">
            <Zap className="h-3 w-3" />
            {user.isOwner ? "∞ FREE" : user.credits}
          </span>
          <button
            onClick={() => setAuthModalOpen(true)}
            className="rounded-full bg-white px-3 py-1 text-xs font-bold text-black"
          >
            {user.isSignedIn ? "Account" : "Sign In"}
          </button>
        </div>
      </header>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileOpen(false)} />
          <div className="relative z-10 flex w-64 flex-col bg-[#0b0b0f] border-r border-white/10 p-4">
            <div className="mb-6 flex items-center justify-between">
              <span className="text-base font-extrabold tracking-tight">SOUNDFORGE</span>
              <button onClick={() => setMobileOpen(false)} className="rounded-lg p-1 text-zinc-400">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="space-y-1 flex-1">
              {NAV_ITEMS.map(({ href, label, icon: Icon }) => {
                const active = pathname === href;
                return (
                  <Link
                    key={href}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-medium ${
                      active ? "bg-white/10 text-white" : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    <Icon className="h-4.5 w-4.5" />
                    {label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main
        className={`flex-1 min-w-0 lg:pl-[236px] pt-14 lg:pt-0 ${
          currentTrack ? "pb-24" : "pb-8"
        }`}
      >
        {children}
      </main>

      <AudioPlayer />
      <AuthCreditsModal />
    </div>
  );
}
