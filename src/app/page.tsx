"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Dice5,
  Download,
  Globe,
  Headphones,
  Layers,
  Mic2,
  ShieldCheck,
  Sliders,
  Sparkles,
  Wand2,
} from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { GENRE_CHIPS, PROMPT_IDEAS } from "@/lib/seed-tracks";
import { TrackCard } from "@/components/TrackCard";

export default function HomePage() {
  const router = useRouter();
  const { seedTracks, setReuseDraft, showToast } = useSoundForge();
  const [prompt, setPrompt] = useState("");

  const handleStartCreating = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const text = prompt.trim();
    if (text) {
      setReuseDraft({
        prompt: text,
        style: "",
        lyrics: "",
        title: "",
        instrumental: false,
        bpm: 112,
      });
    }
    router.push("/create");
  };

  const handleRandomPrompt = () => {
    const idea = PROMPT_IDEAS[Math.floor(Math.random() * PROMPT_IDEAS.length)];
    setPrompt(idea);
  };

  return (
    <div className="min-h-screen">
      {/* HERO SECTION (Suno-inspired warm radial glow + prompt composer) */}
      <section className="relative overflow-hidden px-4 sm:px-8 pt-12 pb-16 sm:pt-20 sm:pb-24">
        <div className="pointer-events-none absolute inset-0 suno-hero-glow" />
        <div className="relative mx-auto max-w-4xl text-center">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-medium text-zinc-200 backdrop-blur-md">
            <Sparkles className="h-3.5 w-3.5 text-[#ff7a3d]" />
            SoundForge v4.5 Pro · Instant Browser WAV & AI API Ready
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-[1.08] text-white">
            Make any song{" "}
            <span className="bg-gradient-to-r from-[#ff7a3d] via-[#ff5f6d] to-[#e62e9c] bg-clip-text text-transparent">
              you can imagine
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base sm:text-lg text-zinc-400">
            Apna idea ya lyrics likho — SoundForge seconds mein studio-style music,
            melody, beats aur downloadable WAV track bana dega. Customers ke liye
            ready Next.js AI Music Platform.
          </p>

          {/* Hero Prompt Composer */}
          <form
            onSubmit={handleStartCreating}
            className="mx-auto mt-9 max-w-2xl rounded-3xl border border-white/15 bg-[#111116]/90 p-2.5 shadow-2xl shadow-black/60 backdrop-blur-xl"
          >
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              <textarea
                rows={2}
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ask SoundForge to make a dreamy Bollywood lo-fi track about Mumbai rain..."
                className="flex-1 resize-none bg-transparent px-3.5 py-2.5 text-sm sm:text-base text-white placeholder-zinc-500 focus:outline-none"
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    handleStartCreating();
                  }
                }}
              />
              <div className="flex items-center justify-end gap-2 px-1 pb-1 sm:pb-0">
                <button
                  type="button"
                  onClick={handleRandomPrompt}
                  className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/[0.05] text-zinc-300 hover:bg-white/[0.12] hover:text-white transition-colors"
                  title="Random idea"
                >
                  <Dice5 className="h-5 w-5" />
                </button>
                <button
                  type="submit"
                  className="flex h-11 items-center justify-center gap-2 rounded-2xl suno-gradient-btn px-6 text-sm font-bold text-white shadow-lg shadow-[#ff5f6d]/25 transition-all"
                >
                  <Sparkles className="h-4 w-4" />
                  Create
                </button>
              </div>
            </div>
          </form>

          {/* Starter Prompt Chips */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {GENRE_CHIPS.slice(0, 6).map((chip) => (
              <button
                key={chip.label}
                onClick={() => {
                  setPrompt(`A ${chip.label.toLowerCase()} song — ${chip.tag}`);
                  showToast(`${chip.label} style selected`, "info");
                }}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 text-xs font-medium text-zinc-300 hover:border-white/25 hover:bg-white/[0.1] hover:text-white transition-colors"
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* TRENDING SONGS SHOWCASE */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 pb-16">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
              Mind-blowing tracks
            </h2>
            <p className="mt-1 text-sm text-zinc-400">
              Click Play on any card to listen instantly — synthesized live in your browser.
            </p>
          </div>
          <Link
            href="/explore"
            className="flex items-center gap-1.5 text-sm font-medium text-zinc-300 hover:text-white transition-colors shrink-0"
          >
            Explore all
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {seedTracks.slice(0, 8).map((track) => (
            <TrackCard key={track.id} track={track} playlist={seedTracks} />
          ))}
        </div>
      </section>

      {/* CAPABILITIES GRID */}
      <section className="mx-auto max-w-7xl px-4 sm:px-8 py-16 border-t border-white/[0.06]">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight">
            Everything you need to make music your way
          </h2>
          <p className="mt-3 text-sm sm:text-base text-zinc-400 max-w-2xl mx-auto">
            Built for both everyday creators and SaaS customers — with Simple & Custom Mode,
            lyrics writer, downloadable WAVs, playlists, and plug-and-play AI API support.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            {
              icon: Wand2,
              title: "Simple & Custom Studio",
              desc: "Describe a vibe in one sentence or write custom [Verse] & [Chorus] lyrics with exact style tags and BPM.",
            },
            {
              icon: Mic2,
              title: "Auto Lyrics (English & Hinglish)",
              desc: "Built-in structured lyric generator that understands both English and Hindi/Desi song prompts.",
            },
            {
              icon: Download,
              title: "Real Stereo WAV Downloads",
              desc: "Every generated song produces real playable audio that users can seek, loop, and download as .wav.",
            },
            {
              icon: Layers,
              title: "Plug-in AI Model API",
              desc: "Just add SUNO_API_KEY & SUNO_API_URL in .env.local to upgrade seamlessly to full vocal neural models.",
            },
            {
              icon: Sliders,
              title: "Granular Music Controls",
              desc: "Tune tempo (BPM), track duration, vocal preference, instrumental toggle, and model quality tiers.",
            },
            {
              icon: ShieldCheck,
              title: "Customer Credits & Pricing",
              desc: "Ready-to-customize Free, Pro, Premier & Platinum plans in both INR (₹) and USD ($) with credit tracking.",
            },
          ].map(({ icon: Icon, title, desc }) => (
            <div
              key={title}
              className="rounded-2xl border border-white/[0.08] bg-[#111116] p-6 hover:border-white/[0.16] transition-colors"
            >
              <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff5f6d]/20 to-[#e62e9c]/20 border border-white/10">
                <Icon className="h-5 w-5 text-[#ff8b7a]" />
              </div>
              <h3 className="text-base font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA BANNER */}
      <section className="mx-auto max-w-5xl px-4 sm:px-8 py-12">
        <div className="relative overflow-hidden rounded-3xl border border-white/12 bg-gradient-to-br from-[#1d111a] via-[#121217] to-[#1a130e] p-8 sm:p-12 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl suno-gradient-btn">
            <Headphones className="h-6 w-6 text-white" />
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight">
            Ready to drop your first track?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm sm:text-base text-zinc-400">
            Jump straight into the SoundForge Studio — no login required to test generating and
            downloading your own music right now.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/create"
              className="rounded-full suno-gradient-btn px-7 py-3 text-sm font-bold text-white shadow-lg shadow-[#ff5f6d]/25 transition-all"
            >
              Open Music Studio
            </Link>
            <Link
              href="/pricing"
              className="rounded-full border border-white/15 bg-white/[0.06] px-7 py-3 text-sm font-semibold text-white hover:bg-white/[0.12] transition-colors"
            >
              View Customer Plans
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="border-t border-white/[0.07] px-4 sm:px-8 py-10 text-xs text-zinc-500">
        <div className="mx-auto flex max-w-7xl flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-zinc-300 font-bold">
            <span>SOUNDFORGE AI</span>
            <span className="text-zinc-600">·</span>
            <span className="font-normal text-zinc-500">Built with Next.js App Router</span>
          </div>
          <div className="flex items-center gap-5">
            <Link href="/create" className="hover:text-white transition-colors">Studio</Link>
            <Link href="/explore" className="hover:text-white transition-colors">Explore</Link>
            <Link href="/library" className="hover:text-white transition-colors">Library</Link>
            <Link href="/pricing" className="hover:text-white transition-colors">Pricing</Link>
            <span className="flex items-center gap-1 text-zinc-400">
              <Globe className="h-3.5 w-3.5" /> EN / HI
            </span>
          </div>
        </div>
      </footer>
    </div>
  );
}
