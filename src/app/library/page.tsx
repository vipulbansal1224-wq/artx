"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Download, Heart, Library, ListMusic, Play, Plus, Sparkles, Trash2 } from "lucide-react";
import { useSoundForge } from "@/lib/store";
import { formatTime } from "@/lib/seed-tracks";
import { CoverArt } from "@/components/CoverArt";

export default function LibraryPage() {
  const {
    userTracks,
    allTracks,
    playlists,
    createPlaylist,
    deletePlaylist,
    deleteUserTrack,
    playTrack,
    downloadTrack,
    toggleLike,
  } = useSoundForge();

  const [tab, setTab] = useState<"songs" | "liked" | "playlists">("songs");
  const [newPlName, setNewPlName] = useState("");

  const likedTracks = useMemo(() => allTracks.filter((t) => t.likedByMe), [allTracks]);

  const handleCreatePlaylist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPlName.trim()) return;
    createPlaylist(newPlName);
    setNewPlName("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 sm:px-8 py-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2.5">
            <Library className="h-7 w-7 text-[#ff7a3d]" />
            Your Library
          </h1>
          <p className="mt-1 text-sm text-zinc-400">
            Manage your generated songs, liked tracks, and custom playlists.
          </p>
        </div>

        <Link
          href="/create"
          className="inline-flex items-center justify-center gap-2 rounded-full suno-gradient-btn px-5 py-2.5 text-sm font-bold text-white"
        >
          <Sparkles className="h-4 w-4" />
          New Song
        </Link>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b border-white/[0.08] pb-4 mb-6">
        {[
          { key: "songs", label: `My Songs (${userTracks.length})` },
          { key: "liked", label: `Liked (${likedTracks.length})` },
          { key: "playlists", label: `Playlists (${playlists.length})` },
        ].map((item) => (
          <button
            key={item.key}
            onClick={() => setTab(item.key as typeof tab)}
            className={`rounded-full px-4 py-2 text-xs font-semibold transition-all ${
              tab === item.key
                ? "bg-white text-black"
                : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* MY SONGS */}
      {tab === "songs" && (
        userTracks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#111116] p-12 text-center">
            <Sparkles className="mx-auto h-8 w-8 text-[#ff7a3d] mb-3" />
            <h3 className="text-lg font-bold">No songs created yet</h3>
            <p className="mt-1 text-sm text-zinc-400">
              Head to the Music Studio and generate your very first track!
            </p>
            <Link
              href="/create"
              className="mt-5 inline-flex rounded-full suno-gradient-btn px-6 py-2.5 text-sm font-bold text-white"
            >
              Start Creating
            </Link>
          </div>
        ) : (
          <div className="space-y-2.5">
            {userTracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111116] p-3 hover:border-white/[0.15] transition-colors"
              >
                <button
                  onClick={() => playTrack(track, userTracks)}
                  className="relative h-12 w-12 shrink-0 overflow-hidden rounded-xl group"
                >
                  <CoverArt colors={track.coverColors} seed={track.seed} rounded="rounded-xl" />
                  <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Play className="h-4 w-4 fill-white text-white ml-0.5" />
                  </div>
                </button>
                <div className="min-w-0 flex-1">
                  <Link href={`/song/${track.id}`} className="block truncate text-sm font-bold text-white hover:text-[#ff9b70]">
                    {track.title}
                  </Link>
                  <p className="truncate text-xs text-zinc-400">
                    {track.genre.toUpperCase()} · {track.bpm} BPM · {formatTime(track.duration)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => toggleLike(track.id)}
                    className={`p-2 rounded-full ${track.likedByMe ? "text-[#ff5f6d]" : "text-zinc-400 hover:text-white"}`}
                  >
                    <Heart className={`h-4 w-4 ${track.likedByMe ? "fill-[#ff5f6d]" : ""}`} />
                  </button>
                  <button
                    onClick={() => downloadTrack(track)}
                    className="p-2 rounded-full text-zinc-400 hover:bg-white/10 hover:text-white"
                    title="Download WAV"
                  >
                    <Download className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => deleteUserTrack(track.id)}
                    className="p-2 rounded-full text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* LIKED */}
      {tab === "liked" && (
        likedTracks.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-white/15 bg-[#111116] p-12 text-center">
            <Heart className="mx-auto h-8 w-8 text-zinc-500 mb-3" />
            <h3 className="text-lg font-bold">No liked tracks yet</h3>
            <p className="mt-1 text-sm text-zinc-400">Tap the heart icon on any song in Explore to save it here.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {likedTracks.map((track) => (
              <div
                key={track.id}
                className="flex items-center gap-4 rounded-2xl border border-white/[0.07] bg-[#111116] p-3"
              >
                <button
                  onClick={() => playTrack(track, likedTracks)}
                  className="h-12 w-12 shrink-0 overflow-hidden rounded-xl"
                >
                  <CoverArt colors={track.coverColors} seed={track.seed} rounded="rounded-xl" />
                </button>
                <div className="min-w-0 flex-1">
                  <Link href={`/song/${track.id}`} className="block truncate text-sm font-bold text-white hover:text-[#ff9b70]">
                    {track.title}
                  </Link>
                  <p className="truncate text-xs text-zinc-400">@{track.artist} · {track.genre.toUpperCase()}</p>
                </div>
                <button onClick={() => toggleLike(track.id)} className="p-2 text-[#ff5f6d]">
                  <Heart className="h-4 w-4 fill-[#ff5f6d]" />
                </button>
                <button
                  onClick={() => downloadTrack(track)}
                  className="p-2 text-zinc-400 hover:text-white"
                  title="Download WAV"
                >
                  <Download className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        )
      )}

      {/* PLAYLISTS */}
      {tab === "playlists" && (
        <div className="space-y-6">
          <form onSubmit={handleCreatePlaylist} className="flex flex-col sm:flex-row gap-2.5 max-w-md">
            <input
              type="text"
              value={newPlName}
              onChange={(e) => setNewPlName(e.target.value)}
              placeholder="New playlist name..."
              className="flex-1 rounded-full border border-white/12 bg-[#121217] px-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-[#ff5f6d] focus:outline-none"
            />
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-sm font-bold text-black hover:bg-zinc-200"
            >
              <Plus className="h-4 w-4" />
              Create
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {playlists.map((pl) => {
              const tracks = pl.trackIds
                .map((tid) => allTracks.find((t) => t.id === tid))
                .filter(Boolean) as typeof allTracks;
              return (
                <div
                  key={pl.id}
                  className="rounded-2xl border border-white/[0.08] bg-[#111116] p-5 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-[#ff5f6d]/25 to-[#7928ca]/25 border border-white/10">
                        <ListMusic className="h-5 w-5 text-[#ff8b7a]" />
                      </div>
                      <div>
                        <h3 className="text-base font-bold text-white">{pl.name}</h3>
                        <p className="text-xs text-zinc-400">{tracks.length} track(s)</p>
                      </div>
                    </div>
                    <button
                      onClick={() => deletePlaylist(pl.id)}
                      className="rounded-full p-1.5 text-zinc-500 hover:bg-red-500/15 hover:text-red-400"
                      title="Delete playlist"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                  <p className="text-xs text-zinc-400">{pl.description}</p>
                  {tracks.length > 0 && (
                    <button
                      onClick={() => playTrack(tracks[0], tracks)}
                      className="mt-1 inline-flex w-fit items-center gap-1.5 rounded-full bg-white/[0.08] px-4 py-1.5 text-xs font-semibold text-white hover:bg-white/[0.15]"
                    >
                      <Play className="h-3.5 w-3.5 fill-white" />
                      Play Playlist
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
