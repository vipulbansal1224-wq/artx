"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Sparkles, X, CheckCircle2, LogOut } from "lucide-react";
import { useSoundForge } from "@/lib/store";

export function AuthCreditsModal() {
  const { authModalOpen, setAuthModalOpen, user, signInDemo, signOutDemo } = useSoundForge();
  const [name, setName] = useState(user.isSignedIn ? user.name : "");
  const [email, setEmail] = useState(user.isSignedIn ? user.email : "");

  if (!authModalOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    signInDemo(name || "Creator", email || "creator@soundforge.ai");
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="relative w-full max-w-md rounded-3xl border border-white/12 bg-[#121217] p-6 shadow-2xl">
        <button
          onClick={() => setAuthModalOpen(false)}
          className="absolute right-4 top-4 rounded-full p-1.5 text-zinc-400 hover:bg-white/10 hover:text-white"
          aria-label="Close modal"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl suno-gradient-btn">
            <Sparkles className="h-5 w-5 text-white" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-white">
              {user.isSignedIn ? "Creator Account" : "Sign in to SoundForge"}
            </h2>
            <p className="text-xs text-zinc-400">
              {user.isSignedIn
                ? user.isOwner
                  ? "OWNER · Free Unlimited Access (No credit limit)"
                  : `${user.plan.toUpperCase()} Plan · ${user.credits.toLocaleString()} credits left`
                : "Get 50 free daily credits to generate & download songs"}
            </p>
          </div>
        </div>

        {user.isSignedIn ? (
          <div className="space-y-4">
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-zinc-400">Name</span>
                <span className="font-medium text-white">{user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Email</span>
                <span className="font-medium text-white">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Active Plan</span>
                <span className="rounded-full bg-[#ff5f6d]/20 px-2.5 py-0.5 text-xs font-semibold uppercase text-[#ff8b7a]">
                  {user.isOwner ? "OWNER FREE" : user.plan}
                </span>
              </div>
              <div className="pt-2">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-zinc-400">Credit Balance</span>
                  <span className="text-white font-mono">
                    {user.isOwner
                      ? "∞ Unlimited (Free)"
                      : `${user.credits.toLocaleString()} / ${user.maxCredits.toLocaleString()}`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-white/10 overflow-hidden">
                  <div
                    className="h-full suno-gradient-btn"
                    style={{
                      width: user.isOwner
                        ? "100%"
                        : `${Math.min(100, (user.credits / Math.max(1, user.maxCredits)) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-2.5">
              <Link
                href="/pricing"
                onClick={() => setAuthModalOpen(false)}
                className="flex-1 rounded-full suno-gradient-btn py-2.5 text-center text-sm font-semibold text-white transition-all"
              >
                Upgrade Plan
              </Link>
              <button
                onClick={signOutDemo}
                className="flex items-center justify-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-sm font-medium text-zinc-200 hover:bg-white/[0.1]"
              >
                <LogOut className="h-4 w-4" />
                Sign Out
              </button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Your Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Aarav Sharma"
                className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-300">Email Address</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-white/12 bg-black/50 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
                required
              />
            </div>

            <div className="flex items-start gap-2 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3 text-xs text-emerald-200">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Demo local auth enabled — ready to connect Supabase / Clerk / NextAuth when deploying.</span>
            </div>

            <button
              type="submit"
              className="w-full rounded-full bg-white py-2.5 text-sm font-bold text-black hover:bg-zinc-200 transition-colors"
            >
              Continue as Creator
            </button>

            <div className="relative py-1 text-center text-[10px] uppercase tracking-widest text-zinc-500">
              or quick owner access
            </div>

            <button
              type="button"
              onClick={() => signInDemo("Vipul Bansal", "vipul@soundforge.ai")}
              className="w-full rounded-full suno-gradient-btn py-2.5 text-sm font-bold text-white shadow-lg shadow-[#ff5f6d]/20 transition-all"
            >
              Login as Vipul Bansal (Free Unlimited)
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
