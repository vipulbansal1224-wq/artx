"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Download,
  Heart,
  Pause,
  Play,
  Repeat2,
  Share2,
} from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { formatNumber, formatTime } from "@/lib/seed-tracks";
import { CoverArt } from "@/components/CoverArt";
import { Waveform } from "@/components/Waveform";
import { TrackCard } from "@/components/TrackCard";

function SongDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const {
    allTracks,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    playTrack,
    seekTo,
    toggleLike,
    downloadTrack,
    setReuseDraft,
    showToast,
  } = useSoundForge();

  const track = useMemo(
    () => allTracks.find((t) => t.id === params.id),
    [allTracks, params.id]
  );

  if (!track) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Track not found</h1>
        <p className="mt-2 text-sm text-zinc-400">
          This track may have been deleted or only existed in another browser session.
        </p>
        <Link
          href="/explore"
          className="mt-6 inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-bold text-black"
        >
          Back to Explore
        </Link>
      </div>
    );
  }

  const isCurrent = currentTrack?.id === track.id;
  const activePlaying = isCurrent && isPlaying;
  const progress = isCurrent && duration > 0 ? Math.min(1, currentTime / duration) : 0;

  const related = allTracks.filter((t) => t.id !== track.id).slice(0, 4);

  const handleShare = () => {
    if (typeof window !== "undefined") {
      navigator.clipboard.writeText(window.location.href).catch(() => {});
      showToast("Song link copied to clipboard!", "success");
    }
  };

  const handleRemix = () => {
    setReuseDraft({
      prompt: track.prompt,
      style: track.style,
      lyrics: track.lyrics,
      title: `${track.title} Remix`,
      instrumental: track.instrumental,
      bpm: track.bpm,
    });
    router.push("/create");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8 py-8">
      <Link
        href="/explore"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Explore
      </Link>

      {/* Hero Card */}
      <div className="rounded-3xl border border-white/[0.1] bg-[#111116] p-6 sm:p-8 flex flex-col md:flex-row gap-8">
        <div className="w-full md:w-72 aspect-square shrink-0 overflow-hidden rounded-2xl shadow-2xl">
          <CoverArt colors={track.coverColors} seed={track.seed} title={track.title} rounded="rounded-2xl" />
        </div>

        <div className="flex-1 min-w-0 flex flex-col">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className="rounded-full bg-[#ff5f6d]/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#ff9b70]">
              {track.genre}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-mono text-zinc-300">
              {track.model.toUpperCase()}
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-mono text-zinc-300">
              {track.bpm} BPM
            </span>
            <span className="rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-0.5 text-[10px] font-mono text-zinc-300">
              {formatTime(track.duration)}
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
            {track.title}
          </h1>
          <p className="mt-1.5 text-sm text-zinc-400">
            Created by <span className="text-white font-semibold">@{track.artist}</span> ·{" "}
            {formatNumber(track.plays)} plays · {formatNumber(track.likes)} likes
          </p>

          <p className="mt-4 text-sm text-zinc-300">{track.style}</p>

          {/* Waveform */}
          <div className="mt-6">
            <Waveform
              bars={track.waveform}
              progress={progress}
              height={54}
              onSeek={(ratio) => {
                if (!isCurrent) playTrack(track, allTracks);
                seekTo(ratio * (track.duration || 28));
              }}
            />
          </div>

          {/* Action Buttons */}
          <div className="mt-6 flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => playTrack(track, allTracks)}
              className="flex items-center gap-2 rounded-full suno-gradient-btn px-6 py-2.5 text-sm font-bold text-white shadow-lg shadow-[#ff5f6d]/20"
            >
              {activePlaying ? (
                <>
                  <Pause className="h-4 w-4 fill-white" /> Pause
                </>
              ) : (
                <>
                  <Play className="h-4 w-4 fill-white ml-0.5" /> Play Track
                </>
              )}
            </button>
            <button
              onClick={() => toggleLike(track.id)}
              className={`flex items-center gap-1.5 rounded-full border px-4 py-2.5 text-xs font-semibold transition-colors ${
                track.likedByMe
                  ? "border-[#ff5f6d]/50 bg-[#ff5f6d]/15 text-[#ff8b7a]"
                  : "border-white/12 bg-white/[0.04] text-zinc-200 hover:bg-white/[0.1]"
              }`}
            >
              <Heart className={`h-4 w-4 ${track.likedByMe ? "fill-[#ff5f6d]" : ""}`} />
              Like
            </button>
            <button
              onClick={handleRemix}
              className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.1]"
            >
              <Repeat2 className="h-4 w-4" />
              Remix Prompt
            </button>
            <button
              onClick={() => downloadTrack(track)}
              className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.1]"
            >
              <Download className="h-4 w-4" />
              Download WAV
            </button>
            <button
              onClick={handleShare}
              className="flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:bg-white/[0.1]"
            >
              <Share2 className="h-4 w-4" />
              Share
            </button>
          </div>
        </div>
      </div>

      {/* Lyrics & Prompt */}
      <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 rounded-3xl border border-white/[0.08] bg-[#111116] p-6">
          <h2 className="text-lg font-bold mb-4">Lyrics</h2>
          <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-200">
            {track.lyrics}
          </pre>
        </div>

        <div className="rounded-3xl border border-white/[0.08] bg-[#111116] p-6 h-fit">
          <h2 className="text-lg font-bold mb-3">Original Prompt</h2>
          <p className="text-sm leading-relaxed text-zinc-300">{track.prompt}</p>
          <div className="mt-5 pt-4 border-t border-white/[0.06] space-y-2 text-xs text-zinc-400">
            <div className="flex justify-between">
              <span>Mood</span>
              <span className="text-white">{track.mood}</span>
            </div>
            <div className="flex justify-between">
              <span>Vocals</span>
              <span className="text-white capitalize">
                {track.instrumental ? "Instrumental" : track.vocalType}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Engine</span>
              <span className="text-white font-mono">{track.provider || "local-synth"}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Related Tracks */}
      <section className="mt-12">
        <h2 className="text-xl font-bold mb-5">More like this</h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {related.map((item) => (
            <TrackCard key={item.id} track={item} playlist={related} />
          ))}
        </div>
      </section>
    </div>
  );
}

export default function SongDetailPage() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-6xl px-4 py-12 text-sm text-zinc-400">Loading track...</div>}>
      <SongDetailContent />
    </Suspense>
  );
}
