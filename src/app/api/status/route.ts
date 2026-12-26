import { NextResponse } from "next/server";
import type { GenreKey, Track } from "@/lib/types";
import { coverPaletteForGenre } from "@/lib/lyrics-generator";
import { generateWaveformBars } from "@/lib/audio-engine";

function getSunoConfig() {
  const apiKey = process.env.SUNO_API_KEY?.trim() || "";
  const apiUrl = (process.env.SUNO_API_URL?.trim() || "https://api.sunoapi.org/api/v1").replace(/\/$/, "");
  return { apiKey, apiUrl };
}

function normalizeSunoTracks(items: Record<string, unknown>[], fallbackGenre: GenreKey): Track[] {
  return items.slice(0, 2).map((item, idx) => {
    const seed = Math.floor(Math.random() * 900000) + 10000 + idx * 97;
    const rawUrl = item.audioUrl || item.audio_url || item.streamAudioUrl || item.stream_audio_url;
    const audioUrl = typeof rawUrl === "string" && rawUrl.startsWith("http") ? rawUrl : undefined;
    const durationNum = Number(item.duration || 120);
    return {
      id: String(item.id || `suno-${Date.now()}-${idx}`),
      title: String(item.title || `AI Song ${idx === 0 ? "A" : "B"}`),
      artist: "You",
      prompt: String(item.prompt || ""),
      style: String(item.tags || item.style || fallbackGenre),
      genre: fallbackGenre,
      mood: "Energetic",
      lyrics: String(item.lyric || item.prompt || ""),
      instrumental: Boolean(item.instrumental),
      vocalType: "auto",
      model: "v4.5-pro",
      bpm: 112,
      duration: Number.isFinite(durationNum) && durationNum > 0 ? Math.round(durationNum) : 120,
      createdAt: new Date().toISOString(),
      plays: 1,
      likes: 0,
      isUserCreated: true,
      seed,
      coverColors: coverPaletteForGenre(fallbackGenre, seed),
      waveform: generateWaveformBars(seed),
      audioUrl,
      provider: "suno-api",
      variationLabel: idx === 0 ? "Take A" : "Take B",
    };
  });
}

/**
 * GET /api/status
 * - Without ?taskId: reports whether real AI Vocal MP3 API (Option A) is configured.
 * - With ?taskId=...: polls SunoAPI.org / Kie.ai task status and returns completed MP3 tracks.
 */
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const taskId = searchParams.get("taskId")?.trim();
  const genreParam = (searchParams.get("genre")?.trim() || "bollywood") as GenreKey;
  const { apiKey, apiUrl } = getSunoConfig();

  // Status probe for Studio UI banner (Option A vs Option B)
  if (!taskId) {
    return NextResponse.json({
      liveApiConfigured: Boolean(apiKey),
      provider: apiKey ? "suno-api" : "local-synth",
      providerHost: apiKey ? new URL(apiUrl).host : null,
    });
  }

  if (!apiKey) {
    return NextResponse.json(
      { status: "FAILED", error: "SUNO_API_KEY is not configured in environment variables." },
      { status: 400 }
    );
  }

  try {
    // Support both common SunoAPI / Kie.ai record-info endpoint & /query fallback
    const candidates = [
      `${apiUrl}/generate/record-info?taskId=${encodeURIComponent(taskId)}`,
      `${apiUrl}/query?taskId=${encodeURIComponent(taskId)}`,
    ];

    let data: Record<string, unknown> | null = null;
    for (const url of candidates) {
      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${apiKey}` },
        cache: "no-store",
      });
      if (res.ok) {
        data = (await res.json()) as Record<string, unknown>;
        break;
      }
    }

    if (!data) {
      return NextResponse.json({ status: "PROCESSING", taskId });
    }

    const payload = (data.data as Record<string, unknown>) || data;
    const rawStatus = String(payload.status || data.status || "PENDING").toUpperCase();

    if (
      rawStatus.includes("FAIL") ||
      rawStatus.includes("ERROR") ||
      rawStatus === "SENSITIVE_WORD_ERROR"
    ) {
      return NextResponse.json({
        status: "FAILED",
        taskId,
        error: String(payload.errorMessage || data.msg || "AI music generation failed upstream."),
      });
    }

    const responseObj = (payload.response as Record<string, unknown>) || payload;
    const sunoData =
      (responseObj.sunoData as Record<string, unknown>[]) ||
      (responseObj.data as Record<string, unknown>[]) ||
      (Array.isArray(payload) ? (payload as Record<string, unknown>[]) : []);

    const hasAudio =
      Array.isArray(sunoData) &&
      sunoData.some(
        (i) =>
          typeof i?.audioUrl === "string" ||
          typeof i?.audio_url === "string" ||
          typeof i?.streamAudioUrl === "string"
      );

    if (rawStatus === "SUCCESS" || rawStatus === "COMPLETE" || rawStatus === "TEXT_SUCCESS" && hasAudio || hasAudio) {
      const tracks = normalizeSunoTracks(sunoData, genreParam);
      if (tracks.some((t) => Boolean(t.audioUrl))) {
        return NextResponse.json({
          status: "SUCCESS",
          taskId,
          provider: "suno-api",
          tracks,
        });
      }
    }

    return NextResponse.json({
      status: "PROCESSING",
      taskId,
      upstreamStatus: rawStatus,
    });
  } catch (err) {
    console.error("Status poll error:", err);
    return NextResponse.json({ status: "PROCESSING", taskId });
  }
}
