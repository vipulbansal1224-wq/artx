"use client";

import React from "react";

interface WaveformProps {
  bars: number[];
  progress?: number; // 0 to 1
  height?: number;
  onSeek?: (ratio: number) => void;
  className?: string;
}

export function Waveform({
  bars,
  progress = 0,
  height = 36,
  onSeek,
  className = "",
}: WaveformProps) {
  const safeBars = bars.length > 0 ? bars : Array.from({ length: 48 }, () => 0.4);

  const handleClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!onSeek) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    onSeek(ratio);
  };

  return (
    <div
      onClick={handleClick}
      className={`flex items-center gap-[2px] ${onSeek ? "cursor-pointer group" : ""} ${className}`}
      style={{ height }}
      role={onSeek ? "slider" : undefined}
      aria-label={onSeek ? "Seek waveform" : "Audio waveform"}
      aria-valuenow={Math.round(progress * 100)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {safeBars.map((amp, idx) => {
        const barRatio = idx / safeBars.length;
        const active = barRatio <= progress;
        return (
          <div
            key={idx}
            className="flex-1 min-w-[2px] rounded-full transition-colors duration-100"
            style={{
              height: `${Math.max(14, Math.round(amp * 100))}%`,
              background: active
                ? "linear-gradient(180deg, #ff9966 0%, #ff5f6d 55%, #e62e9c 100%)"
                : "rgba(255,255,255,0.22)",
            }}
          />
        );
      })}
    </div>
  );
}
