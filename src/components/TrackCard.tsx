"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Heart, Pause, Play, Repeat2, Headphones } from "lucide-react";
import type { Track } from "@/lib/types";
import { useSoundForge } from "@/lib/store";
import { formatNumber, formatTime } from "@/lib/seed-tracks";
import { CoverArt } from "./CoverArt";

interface TrackCardProps {
  track: Track;
  playlist?: Track[];
}

export function TrackCard({ track, playlist }: TrackCardProps) {
  const router = useRouter();
  const { currentTrack, isPlaying, playTrack, toggleLike, setReuseDraft, showToast } =
    useSoundForge();

  const isCurrent = currentTrack?.id === track.id;
  const activePlaying = isCurrent && isPlaying;

  const handleReuse = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setReuseDraft({
      prompt: track.prompt,
      style: track.style,
      lyrics: track.lyrics,
      title: `${track.title} Remix`,
      instrumental: track.instrumental,
      bpm: track.bpm,
    });
    showToast("Prompt loaded into Studio!", "info");
    router.push("/create");
  };

  return (
    <div className="group flex flex-col rounded-2xl border border-white/[0.07] bg-[#121217] p-3 transition-all hover:border-white/[0.16] hover:bg-[#17171e]">
      {/* Artwork */}
      <div className="relative aspect-square w-full overflow-hidden rounded-xl mb-3">
        <CoverArt colors={track.coverColors} seed={track.seed} title={track.title} rounded="rounded-xl" />

        {/* Model badge */}
        <span className="absolute left-2.5 top-2.5 rounded-full bg-black/65 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90 backdrop-blur-md border border-white/10">
          {track.model.replace("-", " ")}
        </span>

        {/* Duration badge */}
        <span className="absolute right-2.5 bottom-2.5 rounded-md bg-black/65 px-1.5 py-0.5 text-[11px] font-mono text-white/90 backdrop-blur-md">
          {formatTime(track.duration)}
        </span>

        {/* Play / Pause Overlay */}
        <button
          onClick={() => playTrack(track, playlist)}
          aria-label={activePlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          className={`absolute inset-0 flex items-center justify-center bg-black/30 transition-opacity ${
            activePlaying ? "opacity-100" : "opacity-0 group-hover:opacity-100"
          }`}
        >
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-black shadow-2xl transition-transform group-hover:scale-105">
            {activePlaying ? (
              <Pause className="h-5 w-5 fill-black" />
            ) : (
              <Play className="h-5 w-5 fill-black ml-0.5" />
            )}
          </span>
        </button>

        {/* Equalizer when playing */}
        {activePlaying && (
          <div className="absolute left-2.5 bottom-2.5 flex h-4 items-end gap-[2px] rounded-md bg-black/65 px-1.5 py-1 backdrop-blur-md">
            <span className="w-[3px] h-full rounded-full bg-[#ff7a3d] eq-bar-1 origin-bottom" />
            <span className="w-[3px] h-full rounded-full bg-[#ff5f6d] eq-bar-2 origin-bottom" />
            <span className="w-[3px] h-full rounded-full bg-[#e62e9c] eq-bar-3 origin-bottom" />
          </div>
        )}
      </div>

      {/* Info */}
      <Link href={`/song/${track.id}`} className="min-w-0">
        <h3 className="truncate text-sm font-semibold text-white group-hover:text-[#ff9b70] transition-colors">
          {track.title}
        </h3>
      </Link>
      <p className="mt-0.5 truncate text-xs text-zinc-400">
        @{track.artist} · {track.genre.toUpperCase()}
      </p>

      {/* Actions row */}
      <div className="mt-3 flex items-center justify-between border-t border-white/[0.06] pt-2.5 text-xs text-zinc-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1">
            <Headphones className="h-3.5 w-3.5" />
            {formatNumber(track.plays)}
          </span>
          <button
            onClick={() => toggleLike(track.id)}
            className={`flex items-center gap-1 transition-colors ${
              track.likedByMe ? "text-[#ff5f6d]" : "hover:text-white"
            }`}
            aria-label="Like track"
          >
            <Heart className={`h-3.5 w-3.5 ${track.likedByMe ? "fill-[#ff5f6d]" : ""}`} />
            {formatNumber(track.likes)}
          </button>
        </div>

        <button
          onClick={handleReuse}
          className="flex items-center gap-1 rounded-full bg-white/[0.06] px-2.5 py-1 text-[11px] font-medium text-zinc-200 hover:bg-white/[0.14] transition-colors"
          title="Remix / Reuse prompt in Studio"
        >
          <Repeat2 className="h-3 w-3" />
          Remix
        </button>
      </div>
    </div>
  );
}
