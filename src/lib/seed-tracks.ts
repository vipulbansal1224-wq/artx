import type { Track } from "./types";
import { generateWaveformBars } from "./audio-engine";

export const SEED_TRACKS: Track[] = [
  {
    id: "seed-neon-skyline",
    title: "Neon Skyline Drive",
    artist: "ARIA_SYNTH",
    prompt: "80s synthwave night drive through rain-soaked Tokyo streets with analog arpeggios and emotional chorus",
    style: "80s synthwave, analog arpeggios, neon pads, punchy gated drums",
    genre: "synthwave",
    mood: "Energetic",
    lyrics: `[Verse 1]
Headlights paint the avenue in chrome
Midnight hums a frequency of home
Static whispers through the radio
Every turn a place we used to know

[Chorus]
We're racing down the neon skyline drive
Where silver towers flicker and survive
Hold the wheel and let the synth waves roll
Electric fire running through my soul

[Outro]
Afterglow across the rain-lit street
Fading softly with the midnight beat`,
    instrumental: false,
    vocalType: "female",
    model: "v4.5-pro",
    bpm: 112,
    duration: 28,
    createdAt: "2026-12-20T18:30:00Z",
    plays: 148200,
    likes: 19400,
    seed: 10421,
    coverColors: ["#ff0080", "#7928ca", "#0f0c29"],
    waveform: generateWaveformBars(10421),
    provider: "local-synth",
  },
  {
    id: "seed-chandni-lofi",
    title: "Chandni Rain (Desi Lo-Fi)",
    artist: "KABIR_BEATS",
    prompt: "Soft Bollywood Hindi lo-fi remix with warm rain sounds, mellow chords, and late night Mumbai vibes",
    style: "desi lo-fi, warm vinyl, mellow Hindi ballad, rain ambience",
    genre: "bollywood",
    mood: "Romantic",
    lyrics: `[Verse 1]
Baarish ki boondein sheeshe pe ruki hain
Yaadein teri aaj phir se jagi hain
Chai ki garam bhaap mein ghula hai pyaar
Raat bhar tera karoon intezaar

[Chorus]
Oh chandni raat, dheemi si dhun
Dil ki dhadkan bas tu hi sun
Shehar so gaya, par jaage hum
Tere sang beete har ek gham`,
    instrumental: false,
    vocalType: "male",
    model: "v4.5-pro",
    bpm: 88,
    duration: 30,
    createdAt: "2026-12-21T14:15:00Z",
    plays: 234500,
    likes: 34200,
    seed: 20884,
    coverColors: ["#ff512f", "#dd2476", "#2c0b1e"],
    waveform: generateWaveformBars(20884),
    provider: "local-synth",
  },
  {
    id: "seed-midnight-coffee",
    title: "Midnight Coffee Loops",
    artist: "LOFI_MUSE",
    prompt: "Cozy lo-fi hip-hop study beat with dusty vinyl crackle, warm Rhodes chords, and swung drums",
    style: "lo-fi chillhop, dusty vinyl, warm Rhodes, mellow beat",
    genre: "lofi",
    mood: "Chill",
    lyrics: "[Instrumental]\n\nWarm late-night study groove crafted for deep focus.",
    instrumental: true,
    vocalType: "auto",
    model: "v4.0",
    bpm: 80,
    duration: 32,
    createdAt: "2026-12-19T22:00:00Z",
    plays: 98400,
    likes: 12100,
    seed: 31902,
    coverColors: ["#667eea", "#764ba2", "#141e30"],
    waveform: generateWaveformBars(31902),
    provider: "local-synth",
  },
  {
    id: "seed-pulse-festival",
    title: "Pulse Elevation",
    artist: "NOVA_DJ",
    prompt: "Euphoric progressive house festival anthem with rising synth leads and massive four-on-the-floor drop",
    style: "festival house, euphoric synth lead, driving kick, massive drop",
    genre: "edm",
    mood: "Energetic",
    lyrics: `[Build]
Feel the floor begin to lift away
Every heartbeat turning night to day

[Drop]
Let the pulse take over now
Higher than the skyline cloud!`,
    instrumental: false,
    vocalType: "female",
    model: "v4.5-pro",
    bpm: 128,
    duration: 26,
    createdAt: "2026-12-22T09:40:00Z",
    plays: 187300,
    likes: 25600,
    seed: 44510,
    coverColors: ["#00dbde", "#fc00ff", "#090422"],
    waveform: generateWaveformBars(44510),
    provider: "local-synth",
  },
  {
    id: "seed-gold-808",
    title: "Gold Rush 808",
    artist: "VEX_FLOW",
    prompt: "Dark modern trap hip-hop beat with heavy sub 808 bass, crisp triplet hi-hats, and atmospheric keys",
    style: "modern hip-hop, deep 808 bass, crisp trap hi-hats, moody keys",
    genre: "hiphop",
    mood: "Dark & Moody",
    lyrics: `[Verse 1]
Step into the booth when the city goes quiet
Sub bass shaking like a midnight riot
Built every lane from a bedroom floor
Now the whole world knocking on the studio door

[Chorus]
Gold rush 808, feel the ground shake
No shortcuts taken on the road I make`,
    instrumental: false,
    vocalType: "male",
    model: "v4.0",
    bpm: 96,
    duration: 28,
    createdAt: "2026-12-18T11:20:00Z",
    plays: 112600,
    likes: 15800,
    seed: 55129,
    coverColors: ["#f12711", "#f5af19", "#111111"],
    waveform: generateWaveformBars(55129),
    provider: "local-synth",
  },
  {
    id: "seed-velvet-sunset",
    title: "Velvet Sunset Pop",
    artist: "SOLA_WAV",
    prompt: "Sunny upbeat modern pop song about coastal road trips with glossy synths and feel-good rhythm",
    style: "modern pop, glossy synths, catchy hook, crisp drums",
    genre: "pop",
    mood: "Uplifting",
    lyrics: `[Verse 1]
Windows rolled down, salt in the breeze
Golden horizon through the palm trees
Sunglasses on, no map in sight
Chasing the glow till the edge of night

[Chorus]
Velvet sunset, paint us gold
Best damn story ever told
Turn it up and lose the clock
Dancing on the boardwalk block`,
    instrumental: false,
    vocalType: "female",
    model: "v4.5-pro",
    bpm: 118,
    duration: 28,
    createdAt: "2026-12-23T16:10:00Z",
    plays: 164900,
    likes: 21300,
    seed: 66203,
    coverColors: ["#ff5f6d", "#ffc371", "#2b1055"],
    waveform: generateWaveformBars(66203),
    provider: "local-synth",
  },
  {
    id: "seed-glass-ocean",
    title: "Glass Ocean Drift",
    artist: "ETHER_LAB",
    prompt: "Expansive cinematic ambient soundscape with shimmering reverb pads and peaceful oceanic warmth",
    style: "cinematic ambient, lush reverb pads, shimmering textures, ethereal",
    genre: "ambient",
    mood: "Chill",
    lyrics: "[Instrumental]\n\nEthereal ambient drift composed for meditation, cinema, and calm.",
    instrumental: true,
    vocalType: "auto",
    model: "v4.0",
    bpm: 72,
    duration: 34,
    createdAt: "2026-12-17T08:00:00Z",
    plays: 74200,
    likes: 9800,
    seed: 77814,
    coverColors: ["#2193b0", "#6dd5ed", "#0b132b"],
    waveform: generateWaveformBars(77814),
    provider: "local-synth",
  },
  {
    id: "seed-blue-room",
    title: "Blue Velvet Lounge",
    artist: "MILES_AI",
    prompt: "Smooth midnight neo-soul jazz groove with swung hi-hats, warm seventh chords, and mellow bass",
    style: "midnight neo-soul jazz, warm chords, brushed drums, smooth groove",
    genre: "jazz",
    mood: "Chill",
    lyrics: "[Instrumental]\n\nLate-night lounge session with warm seventh chords and brushed percussion.",
    instrumental: true,
    vocalType: "auto",
    model: "v4.5-pro",
    bpm: 98,
    duration: 30,
    createdAt: "2026-12-16T21:45:00Z",
    plays: 63900,
    likes: 8450,
    seed: 88321,
    coverColors: ["#c79081", "#dfa579", "#1b1411"],
    waveform: generateWaveformBars(88321),
    provider: "local-synth",
  },
];

export const GENRE_CHIPS = [
  { key: "bollywood", label: "Punjabi / Dhol & Tumbi", tag: "punjabi pop, heavy bass, tumbi, dhol, deep male vocals, energetic" },
  { key: "bollywood", label: "Desi / Bollywood", tag: "desi fusion, melodic strings, rhythmic percussion" },
  { key: "lofi", label: "Lo-Fi Chill", tag: "lo-fi chillhop, dusty vinyl, warm Rhodes" },
  { key: "synthwave", label: "Synthwave", tag: "80s synthwave, analog arpeggios, neon pads" },
  { key: "pop", label: "Pop", tag: "modern pop, glossy synths, catchy hook" },
  { key: "hiphop", label: "Hip-Hop / Trap", tag: "modern hip-hop, deep 808 bass, crisp trap hi-hats" },
  { key: "edm", label: "EDM / House", tag: "festival house, euphoric synth lead, driving kick" },
  { key: "rock", label: "Indie Rock", tag: "indie alternative rock, electric guitars, live drums" },
  { key: "acoustic", label: "Acoustic", tag: "intimate acoustic folk, warm fingerpicked guitar" },
  { key: "ambient", label: "Ambient", tag: "cinematic ambient, lush reverb pads, ethereal" },
  { key: "jazz", label: "Jazz / Soul", tag: "midnight neo-soul jazz, warm chords, smooth groove" },
] as const;

export const PROMPT_IDEAS = [
  "A dreamy Bollywood lo-fi track about Mumbai rain at midnight",
  "Upbeat 80s synthwave anthem for a late-night neon highway drive",
  "Chill acoustic indie ballad about summer campfires and stargazing",
  "Hard-hitting dark trap hip-hop beat with heavy 808 basslines",
  "Euphoric EDM festival house track with a soaring synth drop",
  "Smooth midnight jazz instrumental for a cozy coffee shop",
];

export function formatNumber(n: number): string {
  if (n >= 1000000) return `${(n / 1000000).toFixed(1)}M`;
  if (n >= 1000) return `${(n / 1000).toFixed(1)}K`;
  return String(n);
}

export function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const m = Math.floor(seconds / 60);
  const s = Math.floor(seconds % 60);
  return `${m}:${s < 10 ? "0" : ""}${s}`;
}
