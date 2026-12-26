export type GenerationMode = "simple" | "custom";

export type VocalType = "auto" | "female" | "male" | "duet";

export type ModelVersion = "v4.5-pro" | "v4.0" | "v3.5-fast";

export type GenreKey =
  | "pop"
  | "lofi"
  | "synthwave"
  | "hiphop"
  | "bollywood"
  | "edm"
  | "rock"
  | "acoustic"
  | "ambient"
  | "jazz";

export interface Track {
  id: string;
  title: string;
  artist: string;
  prompt: string;
  style: string;
  genre: GenreKey;
  mood: string;
  lyrics: string;
  instrumental: boolean;
  vocalType: VocalType;
  model: ModelVersion;
  bpm: number;
  duration: number; // seconds
  createdAt: string;
  plays: number;
  likes: number;
  likedByMe?: boolean;
  isUserCreated?: boolean;
  seed: number;
  coverColors: [string, string, string];
  waveform: number[];
  audioUrl?: string; // external URL when real AI provider is used, otherwise generated on-demand
  provider?: "local-synth" | "replicate" | "suno-api";
  variationLabel?: string;
}

export interface Playlist {
  id: string;
  name: string;
  description: string;
  trackIds: string[];
  createdAt: string;
}

export interface UserProfile {
  name: string;
  email: string;
  plan: "free" | "pro" | "premier" | "studio";
  credits: number;
  maxCredits: number;
  isSignedIn: boolean;
  isOwner?: boolean;
}

export interface GenerateRequest {
  mode: GenerationMode;
  prompt: string;
  title?: string;
  style?: string;
  lyrics?: string;
  instrumental: boolean;
  vocalType: VocalType;
  model: ModelVersion;
  bpm?: number;
  duration?: number;
  mood?: string;
}

export interface GenerateResponse {
  provider: "local-synth" | "replicate" | "suno-api";
  message: string;
  tracks: Omit<Track, "audioUrl">[] | Track[];
  creditsUsed: number;
}
