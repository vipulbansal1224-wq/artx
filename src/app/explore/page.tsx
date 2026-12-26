"use client";

import React, { useMemo, useState } from "react";
import { Compass, Flame, Search, Sparkles } from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { GENRE_CHIPS } from "@/lib/seed-tracks";
import { TrackCard } from "@/components/TrackCard";

export default function ExplorePage() {
  const { allTracks } = useSoundForge();
  const [query, setQuery] = useState("");
  const [selectedGenre, setSelectedGenre] = useState<string>("all");
  const [tab, setTab] = useState<"trending" | "new" | "instrumental">("trending");

  const filtered = useMemo(() => {
    let list = [...allTracks];

    if (selectedGenre !== "all") {
      list = list.filter((t) => t.genre === selectedGenre);
    }

    if (tab === "instrumental") {
      list = list.filter((t) => t.instrumental);
    }

    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(
        (t) =>
          t.title.toLowerCase().includes(q) ||
          t.style.toLowerCase().includes(q) ||
          t.genre.toLowerCase().includes(q) ||
          t.artist.toLowerCase().includes(q)
      );
    }

    if (tab === "trending") {
      list.sort((a, b) => b.plays - a.plays);
    } else if (tab === "new") {
      list.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
    }

    return list;
  }, [allTracks, query, selectedGenre, tab]);

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-8 py-8">
      {/* Header + Search */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Compass className="h-7 w-7 text-[#ff7a3d]" />
            Explore
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Discover trending AI music tracks, remix their prompts, and play instantly.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search songs, styles, artists..."
            className="w-full rounded-full border border-white/12 bg-[#121217] pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 mb-5">
        {[
          { key: "trending", label: "Trending", icon: Flame },
          { key: "new", label: "Fresh Releases", icon: Sparkles },
          { key: "instrumental", label: "Instrumentals", icon: Compass },
        ].map(({ key, label, icon: Icon }) => (
          <button
            key={key}
            onClick={() => setTab(key as typeof tab)}
            className={`flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              tab === key
                ? "bg-white text-black"
                : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
            }`}
          >
            <Icon className="h-3.5 w-3.5" />
            {label}
          </button>
        ))}
      </div>

      {/* Genre Pills */}
      <div className="flex gap-2 overflow-x-auto pb-3 mb-6">
        <button
          onClick={() => setSelectedGenre("all")}
          className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
            selectedGenre === "all"
              ? "suno-gradient-btn text-white"
              : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white"
          }`}
        >
          All Genres
        </button>
        {GENRE_CHIPS.map((chip) => (
          <button
            key={chip.label}
            onClick={() => setSelectedGenre(chip.key)}
            className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors ${
              selectedGenre === chip.key
                ? "suno-gradient-btn text-white"
                : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:text-white"
            }`}
          >
            {chip.label}
          </button>
        ))}
      </div>

      {/* Grid */}
      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-white/15 bg-[#111116] p-12 text-center">
          <p className="text-base font-semibold text-white">No tracks match your filter</p>
          <p className="mt-1 text-sm text-zinc-400">Try clearing your search or switching genres.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {filtered.map((track) => (
            <TrackCard key={track.id} track={track} playlist={filtered} />
          ))}
        </div>
      )}
    </div>
  );
}
