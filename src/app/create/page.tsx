"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Dice5,
  Download,
  Heart,
  Loader2,
  Music2,
  Pause,
  Play,
  Repeat2,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wand2,
  Zap,
} from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { GENRE_CHIPS, PROMPT_IDEAS, formatTime } from "@/lib/seed-tracks";
import type { GenerateResponse, GenerationMode, ModelVersion, Track, VocalType } from "@/lib/types";
import { CoverArt } from "@/components/CoverArt";
import { Waveform } from "@/components/Waveform";

const LYRIC_TAGS = ["[Verse 1]", "[Pre-Chorus]", "[Chorus]", "[Verse 2]", "[Bridge]", "[Drop]", "[Outro]"];

export default function CreatePage() {
  const {
    userTracks,
    allTracks,
    addGeneratedTracks,
    deleteUserTrack,
    toggleLike,
    playTrack,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    seekTo,
    downloadTrack,
    spendCredits,
    reuseDraft,
    setReuseDraft,
    showToast,
  } = useSoundForge();

  const [mode, setMode] = useState<GenerationMode>("simple");
  const [prompt, setPrompt] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [style, setStyle] = useState("");
  const [title, setTitle] = useState("");
  const [instrumental, setInstrumental] = useState(false);
  const [vocalType, setVocalType] = useState<VocalType>("auto");
  const [model, setModel] = useState<ModelVersion>("v4.5-pro");
  const [bpm, setBpm] = useState(112);
  const [trackDuration, setTrackDuration] = useState(28);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isWritingLyrics, setIsWritingLyrics] = useState(false);
  const [pollingStatus, setPollingStatus] = useState<string>("");
  const [liveApiInfo, setLiveApiInfo] = useState<{
    checked: boolean;
    liveApiConfigured: boolean;
    providerHost: string | null;
  }>({ checked: false, liveApiConfigured: false, providerHost: null });

  // Probe backend to check Option A (real AI vocal MP3 API) vs Option B (demo synth)
  useEffect(() => {
    fetch("/api/status")
      .then((r) => r.json())
      .then((d) =>
        setLiveApiInfo({
          checked: true,
          liveApiConfigured: Boolean(d.liveApiConfigured),
          providerHost: d.providerHost || null,
        })
      )
      .catch(() => setLiveApiInfo({ checked: true, liveApiConfigured: false, providerHost: null }));
  }, []);

  // Hydrate prompt if user clicked "Remix" or came from homepage composer
  useEffect(() => {
    if (!reuseDraft) return;
    setPrompt(reuseDraft.prompt || "");
    if (reuseDraft.style || reuseDraft.lyrics || reuseDraft.title) {
      setMode("custom");
      setStyle(reuseDraft.style || "");
      setLyrics(reuseDraft.lyrics || "");
      setTitle(reuseDraft.title || "");
      setInstrumental(reuseDraft.instrumental);
      setBpm(reuseDraft.bpm || 112);
    } else {
      setMode("simple");
    }
    setReuseDraft(null);
  }, [reuseDraft, setReuseDraft]);

  const handleInsertTag = (tag: string) => {
    setLyrics((prev) => (prev.trim() ? `${prev.trim()}\n\n${tag}\n` : `${tag}\n`));
  };

  const handleAutoWriteLyrics = async () => {
    const topic = prompt.trim() || style.trim() || "late night neon drive in Mumbai";
    setIsWritingLyrics(true);
    try {
      const res = await fetch("/api/lyrics", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: topic, instrumental }),
      });
      const data = await res.json();
      if (data.lyrics) setLyrics(data.lyrics);
      if (data.title && !title.trim()) setTitle(data.title);
      showToast("Lyrics generated!", "success");
    } catch {
      showToast("Could not auto-write lyrics", "error");
    } finally {
      setIsWritingLyrics(false);
    }
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    const hasInput =
      mode === "simple"
        ? prompt.trim().length > 0
        : style.trim().length > 0 || lyrics.trim().length > 0 || prompt.trim().length > 0;

    if (!hasInput) {
      showToast("Please describe your song or enter lyrics first!", "error");
      return;
    }

    if (!spendCredits(10)) return;

    setIsGenerating(true);
    setPollingStatus("Submitting track request...");
    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mode,
          prompt: prompt.trim() || style.trim(),
          title: title.trim() || undefined,
          style: style.trim() || undefined,
          lyrics: lyrics.trim() || undefined,
          instrumental,
          vocalType,
          model,
          bpm,
          duration: trackDuration,
        }),
      });

      const data = (await res.json()) as GenerateResponse & {
        error?: string;
        status?: string;
        taskId?: string;
        genre?: string;
        fallbackReason?: string;
      };

      if (!res.ok || data.error) {
        showToast(data.error || "Generation failed", "error");
        return;
      }

      // Option A: Async polling for real SunoAPI.org / Kie.ai MP3 vocal generation
      if (data.status === "PENDING" && data.taskId) {
        const taskId = data.taskId;
        const genreParam = encodeURIComponent(data.genre || "bollywood");
        const maxAttempts = 42; // ~3.5 minutes
        let completed = false;

        for (let attempt = 1; attempt <= maxAttempts; attempt++) {
          setPollingStatus(
            `Generating real AI vocals & MP3... (${attempt * 5}s elapsed)`
          );
          await new Promise((resolve) => setTimeout(resolve, 5000));

          const statusRes = await fetch(
            `/api/status?taskId=${encodeURIComponent(taskId)}&genre=${genreParam}`,
            { cache: "no-store" }
          );
          const statusData = await statusRes.json();

          if (statusData.status === "FAILED") {
            showToast(statusData.error || "AI vocal generation failed.", "error");
            completed = true;
            break;
          }

          if (statusData.status === "SUCCESS" && Array.isArray(statusData.tracks) && statusData.tracks.length > 0) {
            const generated = statusData.tracks as Track[];
            addGeneratedTracks(generated);
            showToast(`Real AI MP3 ready: "${generated[0]?.title}"`, "success");
            playTrack(generated[0], [...generated, ...userTracks]);
            completed = true;
            break;
          }
        }

        if (!completed) {
          showToast("Generation is taking longer than expected. Please try again shortly.", "info");
        }
        return;
      }

      // Synchronous Option A OR Option B fallback
      const generated = data.tracks as Track[];
      addGeneratedTracks(generated);
      if (data.provider === "local-synth" && data.fallbackReason) {
        showToast("Demo Mode: Instrumental synth created (add SUNO_API_KEY for real vocals).", "info");
      } else {
        showToast(`Created 2 new tracks: "${generated[0]?.title}"`, "success");
      }

      // Automatically play Take A
      if (generated[0]) {
        playTrack(generated[0], [...generated, ...userTracks]);
      }
    } catch {
      showToast("Network error while generating music", "error");
    } finally {
      setIsGenerating(false);
      setPollingStatus("");
    }
  };

  const handleReuseTrack = (t: Track) => {
    setMode("custom");
    setPrompt(t.prompt);
    setStyle(t.style);
    setLyrics(t.lyrics);
    setTitle(`${t.title} v2`);
    setInstrumental(t.instrumental);
    setBpm(t.bpm);
    showToast("Loaded track settings into editor", "info");
  };

  const displayTracks = userTracks.length > 0 ? userTracks : allTracks.slice(0, 6);

  return (
    <div className="mx-auto flex max-w-[1550px] flex-col lg:flex-row min-h-[calc(100vh-3.5rem)]">
      {/* LEFT PANEL: Suno-style Creation Form */}
      <form
        onSubmit={handleGenerate}
        className="w-full lg:w-[430px] xl:w-[460px] shrink-0 border-b lg:border-b-0 lg:border-r border-white/[0.08] bg-[#0d0d12] p-4 sm:p-6 flex flex-col gap-5"
      >
        {/* Top Mode & Model Bar */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex rounded-full border border-white/10 bg-black/50 p-1">
            <button
              type="button"
              onClick={() => setMode("simple")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                mode === "simple" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Simple
            </button>
            <button
              type="button"
              onClick={() => setMode("custom")}
              className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                mode === "custom" ? "bg-white text-black" : "text-zinc-400 hover:text-white"
              }`}
            >
              Custom
            </button>
          </div>

          <select
            value={model}
            onChange={(e) => setModel(e.target.value as ModelVersion)}
            className="rounded-full border border-white/12 bg-white/[0.05] px-3 py-1.5 text-xs font-semibold text-white focus:border-[#ff5f6d] focus:outline-none"
            aria-label="Select AI Model Version"
          >
            <option value="v4.5-pro" className="bg-[#121217]">v4.5 Pro</option>
            <option value="v4.0" className="bg-[#121217]">v4.0 Balanced</option>
            <option value="v3.5-fast" className="bg-[#121217]">v3.5 Fast</option>
          </select>
        </div>

        {/* Instrumental Toggle */}
        <div className="flex items-center justify-between rounded-2xl border border-white/[0.08] bg-white/[0.03] px-4 py-3">
          <div>
            <p className="text-sm font-semibold text-white">Instrumental</p>
            <p className="text-[11px] text-zinc-400">Create beat/music without vocals</p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={instrumental}
            onClick={() => setInstrumental((v) => !v)}
            className={`relative h-6 w-11 rounded-full transition-colors ${
              instrumental ? "suno-gradient-btn" : "bg-white/15"
            }`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform ${
                instrumental ? "left-[22px]" : "left-0.5"
              }`}
            />
          </button>
        </div>

        {mode === "simple" ? (
          /* SIMPLE MODE */
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Song Description
              </label>
              <button
                type="button"
                onClick={() =>
                  setPrompt(PROMPT_IDEAS[Math.floor(Math.random() * PROMPT_IDEAS.length)])
                }
                className="flex items-center gap-1 text-xs font-medium text-[#ff8b7a] hover:text-white transition-colors"
              >
                <Dice5 className="h-3.5 w-3.5" />
                Surprise me
              </button>
            </div>
            <textarea
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g. A soulful Bollywood romantic song with soft acoustic guitar, warm rain ambience, and emotional chorus..."
              className="w-full resize-none rounded-2xl border border-white/12 bg-black/50 p-3.5 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
            />
            <div className="flex flex-wrap gap-1.5">
              {GENRE_CHIPS.slice(0, 8).map((chip) => (
                <button
                  key={chip.label}
                  type="button"
                  onClick={() =>
                    setPrompt((prev) =>
                      prev.trim() ? `${prev.trim()}, ${chip.label}` : `A ${chip.label} track — ${chip.tag}`
                    )
                  }
                  className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[11px] font-medium text-zinc-300 hover:bg-white/[0.1] hover:text-white"
                >
                  + {chip.label}
                </button>
              ))}
            </div>
          </div>
        ) : (
          /* CUSTOM MODE */
          <div className="space-y-4">
            {/* Lyrics Box */}
            {!instrumental && (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Lyrics
                  </label>
                  <button
                    type="button"
                    onClick={handleAutoWriteLyrics}
                    disabled={isWritingLyrics}
                    className="flex items-center gap-1 rounded-full bg-white/[0.08] px-2.5 py-1 text-[11px] font-semibold text-[#ff9b70] hover:bg-white/[0.14] transition-colors"
                  >
                    {isWritingLyrics ? (
                      <Loader2 className="h-3 w-3 animate-spin" />
                    ) : (
                      <Wand2 className="h-3 w-3" />
                    )}
                    Auto-write Lyrics
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {LYRIC_TAGS.map((tag) => (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => handleInsertTag(tag)}
                      className="rounded-md border border-white/10 bg-white/[0.04] px-2 py-0.5 text-[10px] font-mono text-zinc-300 hover:bg-white/[0.12] hover:text-white"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
                <textarea
                  rows={6}
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  placeholder={`[Verse 1]\nWrite your lyrics here (English or Hindi/Hinglish)...\n\n[Chorus]\nMake it unforgettable...`}
                  className="w-full resize-none rounded-2xl border border-white/12 bg-black/50 p-3.5 text-sm font-mono leading-relaxed text-white placeholder-zinc-600 focus:border-[#ff5f6d] focus:outline-none"
                />
              </div>
            )}

            {/* Style of Music */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Style of Music
              </label>
              <textarea
                rows={2}
                value={style}
                onChange={(e) => setStyle(e.target.value)}
                placeholder="e.g. 80s synthwave, neon pads, emotional female vocals, punchy drums"
                className="w-full resize-none rounded-2xl border border-white/12 bg-black/50 p-3 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
              />
              <div className="flex flex-wrap gap-1.5">
                {GENRE_CHIPS.map((chip) => (
                  <button
                    key={chip.label}
                    type="button"
                    onClick={() =>
                      setStyle((prev) => (prev.trim() ? `${prev.trim()}, ${chip.tag}` : chip.tag))
                    }
                    className="rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-1 text-[10px] text-zinc-300 hover:bg-white/[0.12] hover:text-white"
                  >
                    + {chip.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Title & Vocal */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                  Song Title
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Optional title"
                  className="w-full rounded-xl border border-white/12 bg-black/50 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
                />
              </div>
              {!instrumental && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    Vocal Gender
                  </label>
                  <select
                    value={vocalType}
                    onChange={(e) => setVocalType(e.target.value as VocalType)}
                    className="w-full rounded-xl border border-white/12 bg-black/50 px-3 py-2 text-sm text-white focus:border-[#ff5f6d] focus:outline-none"
                  >
                    <option value="auto" className="bg-[#121217]">Auto Detect</option>
                    <option value="female" className="bg-[#121217]">Female Vocal</option>
                    <option value="male" className="bg-[#121217]">Male Vocal</option>
                    <option value="duet" className="bg-[#121217]">Duet</option>
                  </select>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Advanced Studio Sliders (BPM & Duration) */}
        <div className="rounded-2xl border border-white/[0.08] bg-white/[0.02] p-3.5 space-y-3">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300">
            <SlidersHorizontal className="h-3.5 w-3.5 text-[#ff8b7a]" />
            Studio Controls
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-zinc-400">Tempo</span>
                <span className="font-mono text-white">{bpm} BPM</span>
              </div>
              <input
                type="range"
                min={68}
                max={160}
                value={bpm}
                onChange={(e) => setBpm(Number(e.target.value))}
                className="w-full accent-[#ff5f6d] cursor-pointer"
              />
            </div>
            <div>
              <div className="flex justify-between text-[11px] mb-1">
                <span className="text-zinc-400">Length</span>
                <span className="font-mono text-white">{trackDuration}s</span>
              </div>
              <input
                type="range"
                min={18}
                max={42}
                value={trackDuration}
                onChange={(e) => setTrackDuration(Number(e.target.value))}
                className="w-full accent-[#ff5f6d] cursor-pointer"
              />
            </div>
          </div>
        </div>

        {/* Submit Create Button */}
        <button
          type="submit"
          disabled={isGenerating}
          className="mt-auto flex h-12 w-full items-center justify-center gap-2 rounded-full suno-gradient-btn text-sm font-bold text-white shadow-xl shadow-[#ff5f6d]/25 disabled:opacity-60 transition-all"
        >
          {isGenerating ? (
            <>
              <Loader2 className="h-4.5 w-4.5 animate-spin" />
              Composing 2 studio variations...
            </>
          ) : (
            <>
              <Sparkles className="h-4.5 w-4.5" />
              Create Song
              <span className="ml-1 inline-flex items-center gap-0.5 rounded-full bg-black/25 px-2 py-0.5 text-[11px] font-mono">
                <Zap className="h-3 w-3 text-amber-300" />
                10
              </span>
            </>
          )}
        </button>
      </form>

      {/* RIGHT PANEL: Generated Workspace Feed */}
      <div className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8">
        {/* Right header */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
              <Music2 className="h-6 w-6 text-[#ff7a3d]" />
              {userTracks.length > 0 ? "Your Studio Workspace" : "Studio Showcase"}
            </h1>
            <p className="text-sm text-zinc-400 mt-0.5">
              {userTracks.length > 0
                ? `${userTracks.length} generated track(s) saved locally in your browser.`
                : "Generate your first track on the left, or listen to these sample tracks."}
            </p>
          </div>
          {userTracks.length > 0 && (
            <Link
              href="/library"
              className="rounded-full border border-white/12 bg-white/[0.05] px-4 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.1]"
            >
              Open Library
            </Link>
          )}
        </div>

        {/* Option A / Option B Live Engine Status Banner */}
        {liveApiInfo.checked && (
          <div
            className={`mb-5 rounded-2xl border px-4 py-3 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
              liveApiInfo.liveApiConfigured
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-100"
                : "border-amber-500/30 bg-amber-500/10 text-amber-100"
            }`}
          >
            <div>
              <span className="font-bold">
                {liveApiInfo.liveApiConfigured
                  ? "● Live AI Vocal MP3 Engine Active"
                  : "● Instrumental Demo Mode (No Singing Vocals Yet)"}
              </span>
              <p className="text-[11px] opacity-85 mt-0.5">
                {liveApiInfo.liveApiConfigured
                  ? `Connected to ${liveApiInfo.providerHost || "Suno-compatible API"} — generates real Punjabi/Hindi/English singing MP3 tracks.`
                  : "Abhi bina API key ke sirf instrumental synth (.wav) demo banega. Real singing MP3 ke liye Vercel Env Vars mein SUNO_API_KEY add karein."}
              </p>
            </div>
          </div>
        )}

        {/* Generating Skeleton */}
        {isGenerating && (
          <div className="mb-4 grid grid-cols-1 gap-3">
            <div className="rounded-2xl border border-[#ff5f6d]/35 bg-gradient-to-r from-[#ff5f6d]/12 via-[#121217] to-[#121217] p-4 flex items-center gap-3 text-sm font-medium text-[#ffb09a]">
              <Loader2 className="h-4 w-4 animate-spin shrink-0" />
              <span>{pollingStatus || "Composing studio tracks..."}</span>
            </div>
            {[0, 1].map((i) => (
              <div
                key={i}
                className="flex items-center gap-4 rounded-2xl border border-[#ff5f6d]/30 bg-gradient-to-r from-[#ff5f6d]/10 via-[#121217] to-[#121217] p-4 animate-pulse"
              >
                <div className="h-16 w-16 rounded-xl bg-white/10 shrink-0" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 w-44 rounded bg-white/15" />
                  <div className="h-3 w-72 max-w-full rounded bg-white/10" />
                </div>
                <span className="text-xs font-semibold text-[#ff9b70]">Take {i === 0 ? "A" : "B"}...</span>
              </div>
            ))}
          </div>
        )}

        {/* Track Rows with Interactive Waveforms */}
        <div className="space-y-3">
          {displayTracks.map((track) => {
            const isCurrent = currentTrack?.id === track.id;
            const activePlaying = isCurrent && isPlaying;
            const progress = isCurrent && duration > 0 ? Math.min(1, currentTime / duration) : 0;

            return (
              <div
                key={track.id}
                className={`flex flex-col sm:flex-row sm:items-center gap-4 rounded-2xl border p-3.5 transition-all ${
                  isCurrent
                    ? "border-[#ff5f6d]/45 bg-[#18141b]"
                    : "border-white/[0.07] bg-[#111116] hover:border-white/[0.15]"
                }`}
              >
                <div className="flex items-center gap-3.5 sm:w-[270px] shrink-0 min-w-0">
                  <button
                    onClick={() => playTrack(track, displayTracks)}
                    className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl group"
                    aria-label={activePlaying ? `Pause ${track.title}` : `Play ${track.title}`}
                  >
                    <CoverArt colors={track.coverColors} seed={track.seed} rounded="rounded-xl" />
                    <div
                      className={`absolute inset-0 flex items-center justify-center bg-black/40 transition-opacity ${
                        activePlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
                      }`}
                    >
                      {activePlaying ? (
                        <Pause className="h-5 w-5 fill-white text-white" />
                      ) : (
                        <Play className="h-5 w-5 fill-white text-white ml-0.5" />
                      )}
                    </div>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <Link
                        href={`/song/${track.id}`}
                        className="truncate text-sm font-bold text-white hover:text-[#ff9b70]"
                      >
                        {track.title}
                      </Link>
                      {track.variationLabel && (
                        <span className="shrink-0 rounded bg-white/10 px-1.5 py-0.5 text-[9px] font-bold uppercase text-zinc-200">
                          {track.variationLabel}
                        </span>
                      )}
                    </div>
                    <p className="mt-0.5 truncate text-xs text-zinc-400">{track.style}</p>
                    <div className="mt-1 flex items-center gap-2 text-[10px] font-mono text-zinc-500">
                      <span>{track.bpm} BPM</span>
                      <span>·</span>
                      <span>{formatTime(track.duration)}</span>
                      <span>·</span>
                      <span>{track.instrumental ? "INSTRUMENTAL" : "VOCAL"}</span>
                    </div>
                  </div>
                </div>

                {/* Waveform Scrubber */}
                <div className="flex-1 min-w-0 px-1">
                  <Waveform
                    bars={track.waveform}
                    progress={progress}
                    height={38}
                    onSeek={(ratio) => {
                      if (!isCurrent) playTrack(track, displayTracks);
                      seekTo(ratio * (track.duration || 28));
                    }}
                  />
                </div>

                {/* Row Actions */}
                <div className="flex items-center justify-end gap-1.5 shrink-0">
                  <button
                    onClick={() => toggleLike(track.id)}
                    className={`rounded-full p-2 transition-colors ${
                      track.likedByMe
                        ? "text-[#ff5f6d] bg-[#ff5f6d]/10"
                        : "text-zinc-400 hover:bg-white/10 hover:text-white"
                    }`}
                    title="Like"
                  >
                    <Heart className={`h-4 w-4 ${track.likedByMe ? "fill-[#ff5f6d]" : ""}`} />
                  </button>
                  <button
                    onClick={() => handleReuseTrack(track)}
                    className="rounded-full p-2 text-zinc-400 hover:bg-white/10 hover:text-white transition-colors"
                    title="Remix / Reuse settings"
                  >
                    <Repeat2 className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => downloadTrack(track)}
                    className="flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1.5 text-xs font-medium text-zinc-200 hover:bg-white/[0.12] transition-colors"
                    title={track.audioUrl?.startsWith("http") ? "Download MP3" : "Download WAV"}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span className="hidden xl:inline">
                      {track.audioUrl?.startsWith("http") ? "MP3" : "WAV"}
                    </span>
                  </button>
                  {track.isUserCreated && (
                    <button
                      onClick={() => deleteUserTrack(track.id)}
                      className="rounded-full p-2 text-zinc-500 hover:bg-red-500/15 hover:text-red-400 transition-colors"
                      title="Delete track"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
