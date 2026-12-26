import { NextResponse } from "next/server";
import type { GenerateRequest, Track } from "@/lib/types";
import {
  coverPaletteForGenre,
  defaultBpmForGenre,
  detectGenre,
  detectMood,
  generateLyricsFromPrompt,
  generateTitleFromPrompt,
  genreStyleTags,
} from "@/lib/lyrics-generator";
import { generateWaveformBars } from "@/lib/audio-engine";

function mapModelForSunoApi(model: string): string {
  if (model === "v4.5-pro") return "V4_5";
  if (model === "v4.0") return "V4";
  return "V3_5";
}

function getSunoConfig() {
  const apiKey = process.env.SUNO_API_KEY?.trim() || "";
  const apiUrl = (process.env.SUNO_API_URL?.trim() || "https://api.sunoapi.org/api/v1").replace(/\/$/, "");
  return { apiKey, apiUrl };
}

/**
 * POST /api/generate
 *
 * Option A (Live AI Vocal MP3 Generation):
 *   When SUNO_API_KEY is configured (with optional SUNO_API_URL defaulting to api.sunoapi.org/api/v1
 *   and compatible with Kie.ai / SunoAPI.org), submits a real async generation job with full custom
 *   Punjabi/Hindi/English lyrics and returns { status: "PENDING", taskId } for /api/status polling.
 *
 * Option B (Honest Instrumental Synth Fallback):
 *   When SUNO_API_KEY is missing or the upstream API rejects/fails, gracefully returns 2 playable
 *   instrumental .wav synth tracks labeled clearly as Demo Mode (no vocals).
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<GenerateRequest>;
    const mode = body.mode === "custom" ? "custom" : "simple";
    const prompt = (body.prompt || body.style || "").trim();
    const instrumental = Boolean(body.instrumental);
    const vocalType = body.vocalType || "auto";
    const model = body.model || "v4.5-pro";

    if (!prompt && !body.lyrics?.trim()) {
      return NextResponse.json(
        { error: "Please enter a song description, style, or lyrics." },
        { status: 400 }
      );
    }

    const combinedText = `${prompt} ${body.style || ""} ${body.lyrics || ""}`;
    const genre = detectGenre(combinedText);
    const mood = body.mood || detectMood(combinedText);
    const style = (body.style?.trim() || genreStyleTags(genre)).slice(0, 220);
    const bpm =
      typeof body.bpm === "number" && body.bpm >= 60 && body.bpm <= 180
        ? Math.round(body.bpm)
        : defaultBpmForGenre(genre);
    const duration =
      typeof body.duration === "number" && body.duration >= 18 && body.duration <= 42
        ? Math.round(body.duration)
        : 28;

    const lyrics =
      mode === "custom" && body.lyrics?.trim()
        ? body.lyrics.trim()
        : mode === "simple" && prompt.includes("[")
          ? prompt
          : generateLyricsFromPrompt(prompt || style, instrumental);

    const baseSeed = Date.now() % 10000000;
    const resolvedTitle =
      body.title?.trim() || generateTitleFromPrompt(prompt || style, genre, baseSeed);

    // ===== OPTION A: REAL SUNO-COMPATIBLE VOCAL MP3 API =====
    const { apiKey, apiUrl } = getSunoConfig();
    let fallbackReason: string | undefined;

    if (apiKey) {
      try {
        const isCustomPayload = mode === "custom" || Boolean(body.lyrics?.trim()) || prompt.includes("[");
        const reqOrigin = new URL(req.url).origin;
        const publicBase =
          reqOrigin.startsWith("http") && !reqOrigin.includes("localhost")
            ? reqOrigin
            : (process.env.NEXT_PUBLIC_APP_URL || "https://soundforge-lyart.vercel.app").replace(/\/$/, "");
        const callBackUrl = `${publicBase}/api/callback`;

        const requestBody: Record<string, unknown> = {
          customMode: isCustomPayload,
          instrumental,
          model: mapModelForSunoApi(model),
          prompt: isCustomPayload ? lyrics : prompt,
          callBackUrl,
        };
        if (isCustomPayload) {
          requestBody.style = style;
          requestBody.title = resolvedTitle.slice(0, 80);
        }
        if (vocalType === "female" || vocalType === "male") {
          requestBody.vocalGender = vocalType === "female" ? "f" : "m";
        }

        const upstream = await fetch(`${apiUrl}/generate`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${apiKey}`,
          },
          body: JSON.stringify(requestBody),
        });

        const rawText = await upstream.text();
        let data: Record<string, unknown> = {};
        try {
          data = JSON.parse(rawText) as Record<string, unknown>;
        } catch {
          data = {};
        }

        const apiCode = typeof data.code === "number" ? data.code : upstream.ok ? 200 : upstream.status;

        if (upstream.ok && apiCode === 200) {
          const payload = (data.data as Record<string, unknown>) || data;
          const taskId = payload.taskId || payload.task_id || data.taskId;

          // Case 1: Async taskId returned (standard SunoAPI.org / Kie.ai flow)
          if (typeof taskId === "string" && taskId.length > 0) {
            return NextResponse.json({
              status: "PENDING",
              provider: "suno-api",
              taskId,
              genre,
              title: resolvedTitle,
              message: "Generating real AI vocal MP3 song... Please wait ~30-90 seconds.",
              creditsUsed: 10,
            });
          }

          // Case 2: Synchronous clips array returned immediately
          const items = Array.isArray(payload)
            ? payload
            : ((payload.clips || payload.data || data.clips || []) as Record<string, unknown>[]);

          if (Array.isArray(items) && items.length > 0) {
            const tracks: Track[] = items.slice(0, 2).map((item, i) => {
              const seed = baseSeed + i * 7919;
              const audioUrl = item.audioUrl || item.audio_url;
              return {
                id: String(item.id || `suno-${Date.now()}-${i}`),
                title: String(item.title || resolvedTitle),
                artist: "You",
                prompt,
                style,
                genre,
                mood,
                lyrics: String(item.lyric || lyrics),
                instrumental,
                vocalType,
                model,
                bpm,
                duration: Number(item.duration || 120),
                createdAt: new Date().toISOString(),
                plays: 1,
                likes: 0,
                isUserCreated: true,
                seed,
                coverColors: coverPaletteForGenre(genre, seed),
                waveform: generateWaveformBars(seed),
                audioUrl: typeof audioUrl === "string" ? audioUrl : undefined,
                provider: "suno-api",
                variationLabel: i === 0 ? "Take A" : "Take B",
              };
            });

            return NextResponse.json({
              status: "SUCCESS",
              provider: "suno-api",
              message: "Generated real AI vocal MP3 tracks!",
              tracks,
              creditsUsed: 10,
            });
          }
        }

        fallbackReason = `Live AI API error (${apiCode})${data.msg ? `: ${String(data.msg)}` : ""}. Switched to Instrumental Demo Mode.`;
        return NextResponse.json(
          { error: `AI Music API Error: ${String(data.msg || apiCode)}`, code: apiCode },
          { status: 502 }
        );
      } catch (apiErr) {
        console.error("Live AI API failed, falling back to Option B:", apiErr);
        fallbackReason = "Live AI API unreachable. Switched to Instrumental Demo Mode.";
      }
    } else {
      fallbackReason =
        "SUNO_API_KEY not configured yet — running in Instrumental Synth Demo Mode (no singing vocals).";
    }

    // ===== OPTION B: HONEST INSTRUMENTAL DEMO FALLBACK =====
    const tracks: Track[] = [0, 1].map((idx) => {
      const seed = baseSeed + idx * 7919 + Math.floor(Math.random() * 999);
      const trackBpm = idx === 0 ? bpm : Math.min(165, Math.max(66, bpm + 4));
      const trackDuration = idx === 0 ? duration : Math.min(40, duration + 2);
      return {
        id: `track-${Date.now()}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
        title: idx === 0 ? resolvedTitle : `${resolvedTitle} (Alt)`,
        artist: "You",
        prompt: prompt || style,
        style,
        genre,
        mood,
        lyrics,
        instrumental: true,
        vocalType,
        model,
        bpm: trackBpm,
        duration: trackDuration,
        createdAt: new Date().toISOString(),
        plays: 1,
        likes: 0,
        isUserCreated: true,
        seed,
        coverColors: coverPaletteForGenre(genre, seed + idx),
        waveform: generateWaveformBars(seed),
        provider: "local-synth",
        variationLabel: idx === 0 ? "Demo A" : "Demo B",
      };
    });

    return NextResponse.json({
      status: "SUCCESS",
      provider: "local-synth",
      fallbackReason,
      message: fallbackReason,
      tracks,
      creditsUsed: 0,
    });
  } catch (err) {
    console.error("Generation error:", err);
    return NextResponse.json({ error: "Failed to generate music." }, { status: 500 });
  }
}
