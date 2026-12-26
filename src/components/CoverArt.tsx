"use client";

import React from "react";

interface CoverArtProps {
  colors: [string, string, string];
  seed: number;
  title?: string;
  className?: string;
  rounded?: string;
}

export function CoverArt({
  colors,
  seed,
  title = "",
  className = "w-full h-full",
  rounded = "rounded-xl",
}: CoverArtProps) {
  const [c1, c2, c3] = colors;
  const cx1 = 20 + (Math.abs(seed * 7) % 60);
  const cy1 = 20 + (Math.abs(seed * 13) % 60);
  const cx2 = 15 + (Math.abs(seed * 19) % 70);
  const cy2 = 15 + (Math.abs(seed * 23) % 70);
  const ringR = 24 + (Math.abs(seed) % 18);

  return (
    <div
      className={`relative overflow-hidden select-none ${rounded} ${className}`}
      style={{
        background: `radial-gradient(circle at ${cx1}% ${cy1}%, ${c1} 0%, transparent 58%), radial-gradient(circle at ${cx2}% ${cy2}%, ${c2} 0%, transparent 62%), linear-gradient(145deg, ${c3} 0%, #09090d 100%)`,
      }}
      aria-label={title ? `${title} cover art` : "Track cover art"}
    >
      {/* Subtle geometric vinyl/sound rings */}
      <svg
        viewBox="0 0 100 100"
        className="w-full h-full opacity-35 mix-blend-screen"
        preserveAspectRatio="xMidYMid slice"
      >
        <circle cx={cx1} cy={cy1} r={ringR} fill="none" stroke="white" strokeWidth="0.6" strokeOpacity="0.5" />
        <circle cx={cx1} cy={cy1} r={ringR * 0.65} fill="none" stroke="white" strokeWidth="0.5" strokeOpacity="0.35" />
        <circle cx={cx2} cy={cy2} r={ringR * 0.8} fill="none" stroke={c2} strokeWidth="1" strokeOpacity="0.45" />
        <path
          d={`M 0 ${50 + (seed % 15)} Q 25 ${30 - (seed % 12)} 50 50 T 100 ${48 + (seed % 14)}`}
          fill="none"
          stroke="white"
          strokeWidth="0.7"
          strokeOpacity="0.35"
        />
      </svg>
      <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-white/5" />
    </div>
  );
}
