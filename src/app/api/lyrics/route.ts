import { NextResponse } from "next/server";
import { detectGenre, generateLyricsFromPrompt, generateTitleFromPrompt } from "@/lib/lyrics-generator";

export async function POST(req: Request) {
  try {
    const { prompt, instrumental } = (await req.json()) as {
      prompt?: string;
      instrumental?: boolean;
    };
    const topic = (prompt || "midnight dreams in the city").trim();
    const genre = detectGenre(topic);
    const seed = Date.now() % 100000;

    return NextResponse.json({
      title: generateTitleFromPrompt(topic, genre, seed),
      lyrics: generateLyricsFromPrompt(topic, Boolean(instrumental)),
      genre,
    });
  } catch {
    return NextResponse.json({ error: "Failed to write lyrics." }, { status: 500 });
  }
}
