import type { GenreKey } from "./types";

const GENRE_KEYWORDS: Record<GenreKey, string[]> = {
  bollywood: [
    "bollywood", "hindi", "desi", "punjabi", "bhangra", "sufi", "qawwali", "tabla", "sitar",
    "tumbi", "dhol", "koka", "sohniye", "dil", "ishq", "pyaar", "raat", "baarish", "chai", "mumbai",
    "ਕੋਕਾ", "ਢੋਲ", "ਤੁੰਬੀ", "ਪੰਜਾਬੀ", "ਦਿਲ", "ਇਸ਼ਕ", "ਸੋਹਣੀਏ", "ਹਾਏ",
  ],
  lofi: ["lofi", "lo-fi", "chill", "study", "rain", "sleep", "relax", "vinyl", "nostalgic", "soft", "cozy", "coffee"],
  synthwave: ["synthwave", "synth", "80s", "retro", "neon", "cyberpunk", "vaporwave", "outrun", "night drive", "futuristic", "laser"],
  hiphop: ["hip hop", "hip-hop", "rap", "trap", "drill", "boom bap", "808", "beat", "flow", "street", "freestyle"],
  edm: ["edm", "house", "techno", "dance", "club", "drop", "trance", "dubstep", "party", "festival", "rave", "electronic"],
  rock: ["rock", "guitar", "punk", "metal", "alt", "grunge", "drums", "band", "anthem", "electric guitar"],
  acoustic: ["acoustic", "folk", "indie", "unplugged", "campfire", "ballad", "singer", "warm guitar", "ukulele"],
  ambient: ["ambient", "cinematic", "space", "meditation", "calm", "score", "orchestral", "ethereal", "drone", "healing"],
  jazz: ["jazz", "blues", "swing", "sax", "soul", "groove", "bossa", "smooth", "piano bar", "funk"],
  pop: ["pop", "catchy", "summer", "radio", "upbeat", "happy", "love", "starlight", "disco"],
};

export function detectGenre(text: string): GenreKey {
  const lower = text.toLowerCase();
  let bestGenre: GenreKey = "pop";
  let bestScore = 0;

  for (const [genre, words] of Object.entries(GENRE_KEYWORDS) as [GenreKey, string[]][]) {
    let score = 0;
    for (const w of words) {
      if (lower.includes(w)) score += w.includes(" ") ? 2 : 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestGenre = genre;
    }
  }
  return bestGenre;
}

export function detectMood(text: string): string {
  const lower = text.toLowerCase();
  if (/sad|lonely|heartbreak|cry|tears|dard|udaas|rain|melanchol/.test(lower)) return "Melancholic";
  if (/hype|party|energy|fire|fast|dance|banger|lit|club|anthem/.test(lower)) return "Energetic";
  if (/calm|chill|sleep|peace|relax|soft|ambient|study|meditat/.test(lower)) return "Chill";
  if (/love|romantic|heart|ishq|pyaar|sweet|dream|midnight/.test(lower)) return "Romantic";
  if (/dark|night|shadow|mystery|cyber|trap|intense/.test(lower)) return "Dark & Moody";
  return "Uplifting";
}

export function defaultBpmForGenre(genre: GenreKey): number {
  const map: Record<GenreKey, number> = {
    pop: 118,
    lofi: 82,
    synthwave: 108,
    hiphop: 94,
    bollywood: 104,
    edm: 128,
    rock: 132,
    acoustic: 96,
    ambient: 70,
    jazz: 100,
  };
  return map[genre] ?? 112;
}

export function genreStyleTags(genre: GenreKey): string {
  const map: Record<GenreKey, string> = {
    pop: "modern pop, glossy synths, catchy hook, crisp drums",
    lofi: "lo-fi chillhop, dusty vinyl, warm Rhodes, mellow beat",
    synthwave: "80s synthwave, analog arpeggios, neon pads, punchy gated drums",
    hiphop: "modern hip-hop, deep 808 bass, crisp trap hi-hats, moody keys",
    bollywood: "desi fusion, melodic strings, rhythmic percussion, warm vocals",
    edm: "festival house, euphoric synth lead, driving four-on-the-floor kick",
    rock: "indie alternative rock, gritty electric guitars, live drums, anthem",
    acoustic: "intimate acoustic folk, warm fingerpicked guitar, organic percussion",
    ambient: "cinematic ambient, lush reverb pads, shimmering textures, ethereal",
    jazz: "midnight neo-soul jazz, warm chords, brushed drums, smooth groove",
  };
  return map[genre];
}

export function coverPaletteForGenre(genre: GenreKey, seed: number): [string, string, string] {
  const palettes: Record<GenreKey, [string, string, string][]> = {
    pop: [
      ["#ff5f6d", "#ffc371", "#2b1055"],
      ["#f953c6", "#b91d73", "#1e1b4b"],
    ],
    lofi: [
      ["#667eea", "#764ba2", "#141e30"],
      ["#f7971e", "#ffd200", "#1f2937"],
    ],
    synthwave: [
      ["#ff0080", "#7928ca", "#0f0c29"],
      ["#00f2fe", "#4facfe", "#120458"],
    ],
    hiphop: [
      ["#f12711", "#f5af19", "#111111"],
      ["#8e2de2", "#4a00e0", "#0a0a0f"],
    ],
    bollywood: [
      ["#ff512f", "#dd2476", "#2c0b1e"],
      ["#f7971e", "#ff4b2b", "#1a0a10"],
    ],
    edm: [
      ["#00dbde", "#fc00ff", "#090422"],
      ["#12c2e9", "#c471ed", "#f64f59"],
    ],
    rock: [
      ["#cb2d3e", "#ef473a", "#141414"],
      ["#3a1c71", "#d76d77", "#ffaf7b"],
    ],
    acoustic: [
      ["#e65c00", "#f9d423", "#1d1a14"],
      ["#134e5e", "#71b280", "#0c1f1a"],
    ],
    ambient: [
      ["#2193b0", "#6dd5ed", "#0b132b"],
      ["#4568dc", "#b06ab3", "#0f172a"],
    ],
    jazz: [
      ["#c79081", "#dfa579", "#1b1411"],
      ["#4e54c8", "#8f94fb", "#0e1026"],
    ],
  };
  const choices = palettes[genre] ?? palettes.pop;
  return choices[Math.abs(seed) % choices.length];
}

export function generateTitleFromPrompt(prompt: string, genre: GenreKey, seed: number): string {
  const cleaned = prompt
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .trim()
    .split(/\s+/)
    .filter((w) => w.length > 2);

  if (cleaned.length >= 2) {
    const pick = cleaned.slice(0, Math.min(3, cleaned.length));
    return pick.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join(" ");
  }

  const fallbacks: Record<GenreKey, string[]> = {
    pop: ["Neon Heartbeat", "Electric Summer", "Velvet Skyline"],
    lofi: ["Rain On Window", "Midnight Cassette", "Warm Coffee Loops"],
    synthwave: ["Chrome Horizon", "Afterglow 1986", "Turbo Dreams"],
    hiphop: ["Concrete Echoes", "Gold Rush 808", "Late Night Cipher"],
    bollywood: ["Chandni Nights", "Dil Ki Dhadkan", "Baarish Mein"],
    edm: ["Strobe Runner", "Pulse Elevation", "Midnight Drop"],
    rock: ["Static Anthem", "Broken Highway", "Wild Voltage"],
    acoustic: ["Paper Lanterns", "Open Road Folk", "Golden Hour Strings"],
    ambient: ["Floating Nebula", "Glass Ocean", "Still Horizon"],
    jazz: ["Blue Velvet Room", "Brass & Smoke", "Rainy Boulevard"],
  };
  const list = fallbacks[genre] ?? fallbacks.pop;
  return list[Math.abs(seed) % list.length];
}

export function generateLyricsFromPrompt(prompt: string, instrumental: boolean): string {
  if (instrumental) return "[Instrumental]\n\n(No vocals — crafted as a pure instrumental arrangement)";

  const lower = prompt.toLowerCase();
  const isHindiHinglish = /\b(hindi|desi|bollywood|punjabi|dil|ishq|pyaar|raat|baarish|yaad|safar|sapne|khushi|dost|zindagi|chai|mumbai|delhi)\b/.test(lower);

  const cleanTopic = prompt.trim().slice(0, 60) || "chasing city lights tonight";

  if (isHindiHinglish) {
    return `[Verse 1]
Dheere dheere badhti jaaye yeh raat
Dil ke kone mein hai teri hi baat
${cleanTopic.charAt(0).toUpperCase() + cleanTopic.slice(1)}
Har pal lage jaise nayi shuruaat

[Pre-Chorus]
Hawaon mein ghul raha hai yeh rang
Saari duniya ruk jaaye mere sang

[Chorus]
Oh, dil ki dhadkan gaaye yeh geet
Har lamha ban jaaye sangeet
Chamke sitare, roshan hai raah
Aaj jo maanga woh mil jaaye yaar

[Verse 2]
Shehar ki roshni mein khoye hum
Dheemi si dhun pe naache kadam
Waqt ko rok lein bas ek pal
Kal ki na chinta, aaj hai apna kal

[Bridge]
Band aankhon mein sapne sajaate hain
Khuli fiza mein geet gungunaate hain

[Chorus]
Oh, dil ki dhadkan gaaye yeh geet
Har lamha ban jaaye sangeet
Chamke sitare, roshan hai raah
Aaj jo maanga woh mil jaaye yaar

[Outro]
Haan, yahi hai apni dhun...
Raat bhar baje yeh geet...`;
  }

  return `[Verse 1]
City lights reflect across the glass
Watching every silver shadow pass
Thinking of ${cleanTopic}
Feeling like this moment's built to last

[Pre-Chorus]
Turn the dial up, let the rhythm breathe
Everything we need is right beneath

[Chorus]
We're chasing echoes through the neon sky
Holding onto sparks before they fly
No looking back, we're wired into sound
Lost inside the beat until we're found

[Verse 2]
Heartbeats syncing to the midnight drum
Every melody just starts to hum
Hands up high, the bass begins to rise
Painting static gold across our eyes

[Bridge]
Even when the quiet takes the room
We can turn the silence into bloom

[Chorus]
We're chasing echoes through the neon sky
Holding onto sparks before they fly
No looking back, we're wired into sound
Lost inside the beat until we're found

[Outro]
Ooh, let the melody fade...
Wired into sound, tonight we stay.`;
}
