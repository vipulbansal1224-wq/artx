"use client";

import React from "react";
import Link from "next/link";
import {
  Download,
  Heart,
  Loader2,
  Pause,
  Play,
  Repeat,
  Repeat1,
  Shuffle,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { formatTime } from "@/lib/seed-tracks";
import { CoverArt } from "./CoverArt";

export function AudioPlayer() {
  const {
    currentTrack,
    isPlaying,
    isSynthesizing,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    togglePlayPause,
    seekTo,
    playNext,
    playPrev,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    toggleLike,
    downloadTrack,
  } = useSoundForge();

  if (!currentTrack) return null;

  const progress = duration > 0 ? Math.min(1, currentTime / duration) : 0;

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/[0.1] bg-[#0b0b0f]/95 backdrop-blur-xl px-4 py-2.5">
      {/* Top thin progress bar for mobile */}
      <div
        className="absolute left-0 right-0 top-0 h-[3px] bg-white/10 cursor-pointer md:hidden"
        onClick={(e) => {
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          seekTo(ratio * (duration || currentTrack.duration));
        }}
      >
        <div
          className="h-full bg-gradient-to-r from-[#ff5f6d] via-[#ff7a3d] to-[#e62e9c]"
          style={{ width: `${progress * 100}%` }}
        />
      </div>

      <div className="mx-auto flex max-w-[1600px] items-center justify-between gap-4">
        {/* Track Info */}
        <div className="flex min-w-0 flex-1 items-center gap-3 md:max-w-[300px]">
          <Link href={`/song/${currentTrack.id}`} className="h-11 w-11 shrink-0 overflow-hidden rounded-lg">
            <CoverArt colors={currentTrack.coverColors} seed={currentTrack.seed} rounded="rounded-lg" />
          </Link>
          <div className="min-w-0 flex-1">
            <Link
              href={`/song/${currentTrack.id}`}
              className="block truncate text-sm font-semibold text-white hover:underline"
            >
              {currentTrack.title}
            </Link>
            <p className="truncate text-xs text-zinc-400">
              @{currentTrack.artist} · {currentTrack.style.split(",")[0]}
            </p>
          </div>
          <button
            onClick={() => toggleLike(currentTrack.id)}
            className={`hidden sm:inline-flex p-1.5 rounded-full transition-colors ${
              currentTrack.likedByMe ? "text-[#ff5f6d]" : "text-zinc-400 hover:text-white"
            }`}
            aria-label="Like current track"
          >
            <Heart className={`h-4 w-4 ${currentTrack.likedByMe ? "fill-[#ff5f6d]" : ""}`} />
          </button>
        </div>

        {/* Center Controls + Progress */}
        <div className="flex flex-col items-center gap-1.5 md:flex-1 md:max-w-[540px]">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={toggleShuffle}
              className={`hidden sm:inline-flex transition-colors ${
                shuffle ? "text-[#ff7a3d]" : "text-zinc-400 hover:text-white"
              }`}
              aria-label="Shuffle"
            >
              <Shuffle className="h-4 w-4" />
            </button>
            <button
              onClick={playPrev}
              className="text-zinc-300 hover:text-white transition-colors"
              aria-label="Previous track"
            >
              <SkipBack className="h-4.5 w-4.5 fill-current" />
            </button>
            <button
              onClick={togglePlayPause}
              className="flex h-9 w-9 items-center justify-center rounded-full bg-white text-black shadow-lg hover:scale-105 transition-transform"
              aria-label={isPlaying ? "Pause" : "Play"}
            >
              {isSynthesizing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="h-4 w-4 fill-black" />
              ) : (
                <Play className="h-4 w-4 fill-black ml-0.5" />
              )}
            </button>
            <button
              onClick={playNext}
              className="text-zinc-300 hover:text-white transition-colors"
              aria-label="Next track"
            >
              <SkipForward className="h-4.5 w-4.5 fill-current" />
            </button>
            <button
              onClick={cycleRepeat}
              className={`hidden sm:inline-flex transition-colors ${
                repeat !== "off" ? "text-[#ff7a3d]" : "text-zinc-400 hover:text-white"
              }`}
              aria-label="Repeat mode"
            >
              {repeat === "one" ? <Repeat1 className="h-4 w-4" /> : <Repeat className="h-4 w-4" />}
            </button>
          </div>

          <div className="hidden w-full items-center gap-2.5 md:flex">
            <span className="w-9 text-right text-[11px] font-mono text-zinc-400">
              {formatTime(currentTime)}
            </span>
            <input
              type="range"
              min={0}
              max={duration || currentTrack.duration || 30}
              step={0.1}
              value={Math.min(currentTime, duration || currentTrack.duration || 30)}
              onChange={(e) => seekTo(Number(e.target.value))}
              className="h-1 flex-1 cursor-pointer appearance-none rounded-full bg-white/15 accent-[#ff5f6d]"
              aria-label="Playback position"
            />
            <span className="w-9 text-[11px] font-mono text-zinc-400">
              {formatTime(duration || currentTrack.duration)}
            </span>
          </div>
        </div>

        {/* Right Controls */}
        <div className="hidden md:flex items-center justify-end gap-3 w-[220px]">
          <button
            onClick={() => downloadTrack(currentTrack)}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.05] px-2.5 py-1 text-xs font-medium text-zinc-200 hover:bg-white/[0.12] transition-colors"
            title="Download WAV"
          >
            <Download className="h-3.5 w-3.5" />
            WAV
          </button>
          <button
            onClick={toggleMute}
            className="text-zinc-400 hover:text-white transition-colors"
            aria-label={isMuted ? "Unmute" : "Mute"}
          >
            {isMuted || volume === 0 ? (
              <VolumeX className="h-4 w-4" />
            ) : (
              <Volume2 className="h-4 w-4" />
            )}
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.02}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="h-1 w-20 cursor-pointer appearance-none rounded-full bg-white/15 accent-white"
            aria-label="Volume"
          />
        </div>
      </div>
    </div>
  );
}
