"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Playlist, Track, UserProfile } from "./types";
import { SEED_TRACKS } from "./seed-tracks";
import { synthesizeTrackAudioUrl } from "./audio-engine";

interface Toast {
  id: string;
  message: string;
  type?: "info" | "success" | "error";
}

interface ReuseDraft {
  prompt: string;
  style: string;
  lyrics: string;
  title: string;
  instrumental: boolean;
  bpm: number;
}

interface SoundForgeContextValue {
  // Tracks
  seedTracks: Track[];
  userTracks: Track[];
  allTracks: Track[];
  addGeneratedTracks: (tracks: Track[]) => void;
  deleteUserTrack: (id: string) => void;
  toggleLike: (id: string) => void;

  // Playlists
  playlists: Playlist[];
  createPlaylist: (name: string, description?: string) => void;
  deletePlaylist: (id: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => void;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;

  // Player
  currentTrack: Track | null;
  queue: Track[];
  isPlaying: boolean;
  isSynthesizing: boolean;
  currentTime: number;
  duration: number;
  volume: number;
  isMuted: boolean;
  shuffle: boolean;
  repeat: "off" | "one" | "all";
  playTrack: (track: Track, list?: Track[]) => void;
  togglePlayPause: () => void;
  seekTo: (time: number) => void;
  playNext: () => void;
  playPrev: () => void;
  setVolume: (v: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  downloadTrack: (track: Track) => void;

  // Reuse draft into /create
  reuseDraft: ReuseDraft | null;
  setReuseDraft: (draft: ReuseDraft | null) => void;

  // User & Credits
  user: UserProfile;
  spendCredits: (amount: number) => boolean;
  signInDemo: (name: string, email: string) => void;
  signOutDemo: () => void;
  upgradePlan: (plan: UserProfile["plan"]) => void;
  authModalOpen: boolean;
  setAuthModalOpen: (open: boolean) => void;

  // Toasts
  toasts: Toast[];
  showToast: (message: string, type?: Toast["type"]) => void;
}

const SoundForgeContext = createContext<SoundForgeContextValue | null>(null);

const STORAGE_KEYS = {
  userTracks: "soundforge_user_tracks_v1",
  likedIds: "soundforge_liked_ids_v1",
  playlists: "soundforge_playlists_v1",
  user: "soundforge_user_v1",
};

const DEFAULT_USER: UserProfile = {
  name: "Guest Creator",
  email: "creator@soundforge.ai",
  plan: "free",
  credits: 50,
  maxCredits: 50,
  isSignedIn: false,
};

const PLAN_CREDITS: Record<UserProfile["plan"], number> = {
  free: 50,
  pro: 2500,
  premier: 10000,
  studio: 25000,
};

export function SoundForgeProvider({ children }: { children: React.ReactNode }) {
  const [userTracks, setUserTracks] = useState<Track[]>([]);
  const [likedIds, setLikedIds] = useState<Set<string>>(new Set());
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [user, setUser] = useState<UserProfile>(DEFAULT_USER);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [reuseDraft, setReuseDraft] = useState<ReuseDraft | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [hydrated, setHydrated] = useState(false);

  // Player state
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTrack, setCurrentTrack] = useState<Track | null>(null);
  const [queue, setQueue] = useState<Track[]>(SEED_TRACKS);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [volume, setVolumeState] = useState(0.8);
  const [isMuted, setIsMuted] = useState(false);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<"off" | "one" | "all">("all");

  // Load persisted data from localStorage
  useEffect(() => {
    try {
      const savedTracks = localStorage.getItem(STORAGE_KEYS.userTracks);
      if (savedTracks) setUserTracks(JSON.parse(savedTracks));

      const savedLikes = localStorage.getItem(STORAGE_KEYS.likedIds);
      if (savedLikes) setLikedIds(new Set(JSON.parse(savedLikes)));

      const savedPlaylists = localStorage.getItem(STORAGE_KEYS.playlists);
      if (savedPlaylists) {
        setPlaylists(JSON.parse(savedPlaylists));
      } else {
        setPlaylists([
          {
            id: "pl-favorites",
            name: "Night Drive Vibes",
            description: "My favorite synthwave & late-night tracks",
            trackIds: ["seed-neon-skyline", "seed-chandni-lofi", "seed-midnight-coffee"],
            createdAt: new Date().toISOString(),
          },
        ]);
      }

      const savedUser = localStorage.getItem(STORAGE_KEYS.user);
      if (savedUser) setUser(JSON.parse(savedUser));
    } catch {
      // Ignore storage errors
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      // Strip transient blob URLs before saving
      const serializable = userTracks.map((t) => ({
        ...t,
        audioUrl: t.audioUrl?.startsWith("blob:") ? undefined : t.audioUrl,
      }));
      localStorage.setItem(STORAGE_KEYS.userTracks, JSON.stringify(serializable));
    } catch {
      // Ignore quota errors
    }
  }, [userTracks, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.likedIds, JSON.stringify(Array.from(likedIds)));
    } catch {}
  }, [likedIds, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.playlists, JSON.stringify(playlists));
    } catch {}
  }, [playlists, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
    } catch {}
  }, [user, hydrated]);

  const showToast = useCallback((message: string, type: Toast["type"] = "info") => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const seedTracks = useMemo(
    () =>
      SEED_TRACKS.map((t) => ({
        ...t,
        likedByMe: likedIds.has(t.id),
        likes: t.likes + (likedIds.has(t.id) ? 1 : 0),
      })),
    [likedIds]
  );

  const enrichedUserTracks = useMemo(
    () =>
      userTracks.map((t) => ({
        ...t,
        likedByMe: likedIds.has(t.id),
      })),
    [userTracks, likedIds]
  );

  const allTracks = useMemo(
    () => [...enrichedUserTracks, ...seedTracks],
    [enrichedUserTracks, seedTracks]
  );

  const getPlayableUrl = useCallback((track: Track): string => {
    if (track.audioUrl && !track.audioUrl.startsWith("blob:")) {
      return track.audioUrl;
    }
    return synthesizeTrackAudioUrl(track);
  }, []);

  const playTrack = useCallback(
    (track: Track, list?: Track[]) => {
      if (list && list.length > 0) setQueue(list);

      // If toggling the currently loaded track
      if (currentTrack?.id === track.id && audioRef.current) {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.play().catch(() => {});
          setIsPlaying(true);
        }
        return;
      }

      setCurrentTrack(track);
      setCurrentTime(0);
      setDuration(track.duration);
      setIsSynthesizing(true);

      // Defer synthesis slightly so UI responds instantaneously with spinner
      setTimeout(() => {
        try {
          const url = getPlayableUrl(track);
          if (!audioRef.current) return;
          audioRef.current.src = url;
          audioRef.current.volume = isMuted ? 0 : volume;
          audioRef.current.load();
          audioRef.current
            .play()
            .then(() => {
              setIsPlaying(true);
              setIsSynthesizing(false);
            })
            .catch(() => {
              setIsPlaying(false);
              setIsSynthesizing(false);
            });
        } catch {
          setIsSynthesizing(false);
          showToast("Audio playback error", "error");
        }
      }, 20);
    },
    [currentTrack?.id, getPlayableUrl, isMuted, isPlaying, showToast, volume]
  );

  const togglePlayPause = useCallback(() => {
    if (!currentTrack) {
      if (allTracks.length > 0) playTrack(allTracks[0], allTracks);
      return;
    }
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
    }
  }, [allTracks, currentTrack, isPlaying, playTrack]);

  const seekTo = useCallback((time: number) => {
    if (!audioRef.current) return;
    const clamped = Math.max(0, Math.min(time, audioRef.current.duration || duration || 0));
    audioRef.current.currentTime = clamped;
    setCurrentTime(clamped);
  }, [duration]);

  const playNext = useCallback(() => {
    const activeList = queue.length > 0 ? queue : allTracks;
    if (activeList.length === 0) return;

    if (repeat === "one" && currentTrack && audioRef.current) {
      audioRef.current.currentTime = 0;
      audioRef.current.play().catch(() => {});
      setIsPlaying(true);
      return;
    }

    if (shuffle && activeList.length > 1) {
      const others = activeList.filter((t) => t.id !== currentTrack?.id);
      const next = others[Math.floor(Math.random() * others.length)];
      if (next) playTrack(next, activeList);
      return;
    }

    const idx = activeList.findIndex((t) => t.id === currentTrack?.id);
    const nextIdx = idx + 1;
    if (nextIdx < activeList.length) {
      playTrack(activeList[nextIdx], activeList);
    } else if (repeat === "all") {
      playTrack(activeList[0], activeList);
    } else {
      setIsPlaying(false);
    }
  }, [allTracks, currentTrack, playTrack, queue, repeat, shuffle]);

  const playPrev = useCallback(() => {
    const activeList = queue.length > 0 ? queue : allTracks;
    if (activeList.length === 0) return;
    if (currentTime > 3 && audioRef.current) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const idx = activeList.findIndex((t) => t.id === currentTrack?.id);
    const prevIdx = idx <= 0 ? activeList.length - 1 : idx - 1;
    playTrack(activeList[prevIdx], activeList);
  }, [allTracks, currentTime, currentTrack?.id, playTrack, queue]);

  const setVolume = useCallback((v: number) => {
    const clamped = Math.max(0, Math.min(1, v));
    setVolumeState(clamped);
    setIsMuted(clamped === 0);
    if (audioRef.current) audioRef.current.volume = clamped;
  }, []);

  const toggleMute = useCallback(() => {
    setIsMuted((prev) => {
      const next = !prev;
      if (audioRef.current) audioRef.current.volume = next ? 0 : volume;
      return next;
    });
  }, [volume]);

  const toggleShuffle = useCallback(() => setShuffle((s) => !s), []);
  const cycleRepeat = useCallback(
    () => setRepeat((r) => (r === "all" ? "one" : r === "one" ? "off" : "all")),
    []
  );

  const downloadTrack = useCallback(
    (track: Track) => {
      try {
        const isRemoteMp3 = Boolean(track.audioUrl && track.audioUrl.startsWith("http"));
        const safeName = track.title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
        if (isRemoteMp3 && track.audioUrl) {
          const a = document.createElement("a");
          a.href = track.audioUrl;
          a.target = "_blank";
          a.rel = "noopener noreferrer";
          a.download = `${safeName || "soundforge-track"}.mp3`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          showToast(`Opening "${track.title}.mp3"`, "success");
          return;
        }
        const url = getPlayableUrl(track);
        const a = document.createElement("a");
        a.href = url;
        a.download = `${safeName || "soundforge-track"}.wav`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        showToast(`Downloading "${track.title}.wav"`, "success");
      } catch {
        showToast("Could not download track", "error");
      }
    },
    [getPlayableUrl, showToast]
  );

  const addGeneratedTracks = useCallback((tracks: Track[]) => {
    setUserTracks((prev) => [...tracks, ...prev]);
  }, []);

  const deleteUserTrack = useCallback(
    (id: string) => {
      setUserTracks((prev) => prev.filter((t) => t.id !== id));
      if (currentTrack?.id === id) {
        audioRef.current?.pause();
        setIsPlaying(false);
        setCurrentTrack(null);
      }
      showToast("Track removed from library", "info");
    },
    [currentTrack?.id, showToast]
  );

  const toggleLike = useCallback(
    (id: string) => {
      setLikedIds((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
        } else {
          next.add(id);
          showToast("Added to Liked Songs", "success");
        }
        return next;
      });
    },
    [showToast]
  );

  const createPlaylist = useCallback(
    (name: string, description = "") => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const pl: Playlist = {
        id: `pl-${Date.now()}`,
        name: trimmed,
        description: description.trim() || "Custom SoundForge playlist",
        trackIds: [],
        createdAt: new Date().toISOString(),
      };
      setPlaylists((prev) => [pl, ...prev]);
      showToast(`Created playlist "${trimmed}"`, "success");
    },
    [showToast]
  );

  const deletePlaylist = useCallback(
    (id: string) => {
      setPlaylists((prev) => prev.filter((p) => p.id !== id));
      showToast("Playlist deleted", "info");
    },
    [showToast]
  );

  const addTrackToPlaylist = useCallback(
    (playlistId: string, trackId: string) => {
      setPlaylists((prev) =>
        prev.map((p) =>
          p.id === playlistId && !p.trackIds.includes(trackId)
            ? { ...p, trackIds: [...p.trackIds, trackId] }
            : p
        )
      );
      showToast("Added track to playlist", "success");
    },
    [showToast]
  );

  const removeTrackFromPlaylist = useCallback((playlistId: string, trackId: string) => {
    setPlaylists((prev) =>
      prev.map((p) =>
        p.id === playlistId ? { ...p, trackIds: p.trackIds.filter((tid) => tid !== trackId) } : p
      )
    );
  }, []);

  const spendCredits = useCallback(
    (amount: number) => {
      if (user.isOwner) return true;
      if (user.credits < amount) {
        showToast("Not enough credits! Upgrade or top up in Pricing.", "error");
        setAuthModalOpen(true);
        return false;
      }
      setUser((prev) => ({ ...prev, credits: prev.credits - amount }));
      return true;
    },
    [showToast, user.credits, user.isOwner]
  );

  const signInDemo = useCallback(
    (name: string, email: string) => {
      const cleanName = name.trim() || "Creator";
      const cleanEmail = email.trim() || "creator@soundforge.ai";
      const lowerName = cleanName.toLowerCase();
      const lowerEmail = cleanEmail.toLowerCase();
      const isOwner =
        lowerName === "vipul" ||
        lowerName === "vipul bansal" ||
        lowerEmail.includes("vipulbansal");

      setUser((prev) => ({
        ...prev,
        name: cleanName,
        email: cleanEmail,
        isSignedIn: true,
        isOwner,
        plan: isOwner ? "studio" : prev.plan,
        credits: isOwner ? 999999 : Math.max(prev.credits, 50),
        maxCredits: isOwner ? 999999 : Math.max(prev.maxCredits, 50),
      }));
      setAuthModalOpen(false);
      showToast(
        isOwner
          ? `Welcome ${cleanName}! Free Unlimited Owner Access active.`
          : `Welcome, ${cleanName}!`,
        "success"
      );
    },
    [showToast]
  );

  const signOutDemo = useCallback(() => {
    setUser(DEFAULT_USER);
    showToast("Signed out", "info");
  }, [showToast]);

  const upgradePlan = useCallback(
    (plan: UserProfile["plan"]) => {
      const credits = PLAN_CREDITS[plan];
      setUser((prev) => ({
        ...prev,
        plan,
        credits,
        maxCredits: credits,
      }));
      showToast(`Switched to ${plan.toUpperCase()} plan (${credits.toLocaleString()} credits)!`, "success");
    },
    [showToast]
  );

  const value: SoundForgeContextValue = {
    seedTracks,
    userTracks: enrichedUserTracks,
    allTracks,
    addGeneratedTracks,
    deleteUserTrack,
    toggleLike,
    playlists,
    createPlaylist,
    deletePlaylist,
    addTrackToPlaylist,
    removeTrackFromPlaylist,
    currentTrack,
    queue,
    isPlaying,
    isSynthesizing,
    currentTime,
    duration,
    volume,
    isMuted,
    shuffle,
    repeat,
    playTrack,
    togglePlayPause,
    seekTo,
    playNext,
    playPrev,
    setVolume,
    toggleMute,
    toggleShuffle,
    cycleRepeat,
    downloadTrack,
    reuseDraft,
    setReuseDraft,
    user,
    spendCredits,
    signInDemo,
    signOutDemo,
    upgradePlan,
    authModalOpen,
    setAuthModalOpen,
    toasts,
    showToast,
  };

  return (
    <SoundForgeContext.Provider value={value}>
      {children}
      {/* Single hidden HTMLAudioElement shared across all pages */}
      <audio
        ref={audioRef}
        onTimeUpdate={() => setCurrentTime(audioRef.current?.currentTime || 0)}
        onLoadedMetadata={() => {
          if (audioRef.current?.duration && Number.isFinite(audioRef.current.duration)) {
            setDuration(audioRef.current.duration);
          }
        }}
        onEnded={playNext}
        preload="auto"
      />
      {/* Toast Notifications */}
      <div className="fixed bottom-24 right-4 z-[80] flex flex-col gap-2 pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`pointer-events-auto rounded-xl border px-4 py-2.5 text-sm font-medium shadow-2xl backdrop-blur-xl transition-all ${
              toast.type === "error"
                ? "border-red-500/40 bg-red-950/90 text-red-100"
                : toast.type === "success"
                  ? "border-emerald-500/40 bg-emerald-950/90 text-emerald-100"
                  : "border-white/15 bg-[#18181f]/95 text-zinc-100"
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </SoundForgeContext.Provider>
  );
}

export function useSoundForge() {
  const ctx = useContext(SoundForgeContext);
  if (!ctx) throw new Error("useSoundForge must be used inside SoundForgeProvider");
  return ctx;
}
