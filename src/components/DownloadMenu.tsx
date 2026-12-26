"use client";

import React, { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Download, FileAudio, Link2, Music } from "lucide-react";
import type { Track } from "@/lib/types";
import { useSoundForge } from "@/lib/store";

interface DownloadMenuProps {
  track: Track;
  direction?: "up" | "down";
  compact?: boolean;
}

export function DownloadMenu({
  track,
  direction = "down",
  compact = false,
}: DownloadMenuProps) {
  const { downloadTrack, showToast } = useSoundForge();
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const isLiveMp3 = Boolean(track.audioUrl && track.audioUrl.startsWith("http"));
  const primaryLabel = isLiveMp3 ? "MP3" : "WAV";

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    if (open) document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, [open]);

  const handleDownloadMp3 = () => {
    setOpen(false);
    if (isLiveMp3 && track.audioUrl) {
      downloadTrack(track);
      return;
    }
    showToast("Sample demo tracks are synthesized as WAV. Generate a live AI song for MP3!", "info");
    downloadTrack(track);
  };

  const handleDownloadWav = () => {
    setOpen(false);
    if (!isLiveMp3) {
      downloadTrack(track);
      return;
    }
    // For remote MP3 tracks, trigger direct file download as well
    const safeName = track.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const a = document.createElement("a");
    a.href = track.audioUrl || "";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.download = `${safeName || "soundforge-track"}.wav`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    showToast(`Opened "${track.title}" audio file (save as WAV/MP3).`, "success");
  };

  const handleCopyLink = () => {
    const url =
      isLiveMp3 && track.audioUrl
        ? track.audioUrl
        : typeof window !== "undefined"
          ? `${window.location.origin}/song/${track.id}`
          : "";
    if (url && typeof navigator !== "undefined") {
      navigator.clipboard.writeText(url).catch(() => {});
      setCopied(true);
      showToast(isLiveMp3 ? "Direct MP3 URL copied!" : "Track link copied!", "success");
      setTimeout(() => setCopied(false), 1600);
    }
    setOpen(false);
  };

  return (
    <div ref={menuRef} className="relative inline-block">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className={`flex items-center gap-1 rounded-full border border-white/12 bg-white/[0.06] font-semibold text-zinc-100 hover:bg-white/[0.14] transition-colors ${
          compact ? "px-2.5 py-1 text-[11px]" : "px-3 py-1.5 text-xs"
        }`}
        title="Download formats (MP3, WAV, Link)"
      >
        <Download className="h-3.5 w-3.5" />
        <span>{primaryLabel}</span>
        <ChevronDown className="h-3 w-3 opacity-70" />
      </button>

      {open && (
        <div
          className={`absolute right-0 z-50 w-48 rounded-2xl border border-white/15 bg-[#16161d] p-1.5 shadow-2xl backdrop-blur-xl ${
            direction === "up" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          <button
            type="button"
            onClick={handleDownloadMp3}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-100 hover:bg-white/10 transition-colors"
          >
            <Music className="h-3.5 w-3.5 text-[#ff7a3d]" />
            <div className="flex-1">
              <div className="font-semibold">Download MP3</div>
              <div className="text-[10px] text-zinc-400">
                {isLiveMp3 ? "High quality AI audio" : "Requires live AI song"}
              </div>
            </div>
          </button>

          <button
            type="button"
            onClick={handleDownloadWav}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-100 hover:bg-white/10 transition-colors"
          >
            <FileAudio className="h-3.5 w-3.5 text-sky-400" />
            <div className="flex-1">
              <div className="font-semibold">Download WAV</div>
              <div className="text-[10px] text-zinc-400">Uncompressed PCM audio</div>
            </div>
          </button>

          <div className="my-1 h-px bg-white/10" />

          <button
            type="button"
            onClick={handleCopyLink}
            className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs text-zinc-100 hover:bg-white/10 transition-colors"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-emerald-400" />
            ) : (
              <Link2 className="h-3.5 w-3.5 text-zinc-400" />
            )}
            <span className="font-medium">{isLiveMp3 ? "Copy MP3 URL" : "Copy Song Link"}</span>
          </button>
        </div>
      )}
    </div>
  );
}
