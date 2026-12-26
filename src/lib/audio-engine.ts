import type { GenreKey, Track } from "./types";

// Deterministic PRNG (Mulberry32) so every track always sounds consistent & musical
function createRng(seed: number) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

interface GenreMusicalProfile {
  rootMidi: number;
  scale: number[]; // semitone offsets
  progressions: number[][]; // scale degree roots (0-indexed)
  padGain: number;
  leadGain: number;
  bassGain: number;
  drumGain: number;
  hatSwing: number;
  filterAlpha: number; // smoothing factor (lower = warmer/darker)
  leadWave: "sine" | "triangle" | "saw" | "square";
}

const PROFILES: Record<GenreKey, GenreMusicalProfile> = {
  pop: {
    rootMidi: 60, // C4
    scale: [0, 2, 4, 5, 7, 9, 11],
    progressions: [
      [0, 4, 5, 3],
      [5, 3, 0, 4],
    ],
    padGain: 0.22,
    leadGain: 0.22,
    bassGain: 0.3,
    drumGain: 0.34,
    hatSwing: 0.0,
    filterAlpha: 0.38,
    leadWave: "triangle",
  },
  lofi: {
    rootMidi: 58, // Bb3
    scale: [0, 2, 3, 5, 7, 9, 10],
    progressions: [
      [0, 3, 5, 4],
      [1, 4, 0, 5],
    ],
    padGain: 0.28,
    leadGain: 0.16,
    bassGain: 0.24,
    drumGain: 0.22,
    hatSwing: 0.08,
    filterAlpha: 0.16,
    leadWave: "sine",
  },
  synthwave: {
    rootMidi: 57, // A3
    scale: [0, 2, 3, 5, 7, 8, 10],
    progressions: [
      [0, 5, 2, 6],
      [0, 6, 5, 4],
    ],
    padGain: 0.24,
    leadGain: 0.24,
    bassGain: 0.34,
    drumGain: 0.36,
    hatSwing: 0,
    filterAlpha: 0.45,
    leadWave: "saw",
  },
  hiphop: {
    rootMidi: 55, // G3
    scale: [0, 2, 3, 5, 7, 8, 10],
    progressions: [
      [0, 0, 5, 4],
      [0, 3, 5, 2],
    ],
    padGain: 0.2,
    leadGain: 0.18,
    bassGain: 0.42,
    drumGain: 0.4,
    hatSwing: 0.04,
    filterAlpha: 0.28,
    leadWave: "triangle",
  },
  bollywood: {
    rootMidi: 62, // D4 (Bhairav / Yaman flavor)
    scale: [0, 2, 4, 6, 7, 9, 11],
    progressions: [
      [0, 4, 3, 0],
      [0, 1, 4, 3],
    ],
    padGain: 0.24,
    leadGain: 0.24,
    bassGain: 0.26,
    drumGain: 0.3,
    hatSwing: 0.05,
    filterAlpha: 0.34,
    leadWave: "sine",
  },
  edm: {
    rootMidi: 60,
    scale: [0, 2, 3, 5, 7, 8, 10],
    progressions: [
      [0, 5, 2, 6],
      [5, 3, 0, 4],
    ],
    padGain: 0.22,
    leadGain: 0.26,
    bassGain: 0.38,
    drumGain: 0.44,
    hatSwing: 0,
    filterAlpha: 0.55,
    leadWave: "saw",
  },
  rock: {
    rootMidi: 52, // E3
    scale: [0, 2, 3, 5, 7, 8, 10],
    progressions: [
      [0, 6, 5, 4],
      [0, 2, 3, 4],
    ],
    padGain: 0.26,
    leadGain: 0.24,
    bassGain: 0.32,
    drumGain: 0.42,
    hatSwing: 0,
    filterAlpha: 0.48,
    leadWave: "square",
  },
  acoustic: {
    rootMidi: 60,
    scale: [0, 2, 4, 5, 7, 9, 11],
    progressions: [
      [0, 3, 4, 0],
      [0, 4, 5, 3],
    ],
    padGain: 0.22,
    leadGain: 0.22,
    bassGain: 0.2,
    drumGain: 0.16,
    hatSwing: 0.03,
    filterAlpha: 0.28,
    leadWave: "triangle",
  },
  ambient: {
    rootMidi: 57,
    scale: [0, 2, 4, 7, 9],
    progressions: [
      [0, 2, 3, 1],
      [0, 4, 2, 3],
    ],
    padGain: 0.34,
    leadGain: 0.12,
    bassGain: 0.18,
    drumGain: 0.04,
    hatSwing: 0,
    filterAlpha: 0.14,
    leadWave: "sine",
  },
  jazz: {
    rootMidi: 58,
    scale: [0, 2, 3, 5, 7, 9, 10],
    progressions: [
      [1, 4, 0, 5],
      [0, 3, 1, 4],
    ],
    padGain: 0.26,
    leadGain: 0.2,
    bassGain: 0.28,
    drumGain: 0.2,
    hatSwing: 0.12,
    filterAlpha: 0.26,
    leadWave: "sine",
  },
};

function waveSample(type: "sine" | "triangle" | "saw" | "square", phase: number): number {
  const p = phase - Math.floor(phase);
  switch (type) {
    case "sine":
      return Math.sin(p * Math.PI * 2);
    case "triangle":
      return 1 - 4 * Math.abs(Math.round(p - 0.25) - (p - 0.25));
    case "saw":
      return 2 * p - 1;
    case "square":
      return p < 0.5 ? 0.65 : -0.65;
  }
}

function getScaleMidi(rootMidi: number, scale: number[], degree: number, octaveShift = 0): number {
  const len = scale.length;
  const wrapped = ((degree % len) + len) % len;
  const extraOct = Math.floor(degree / len);
  return rootMidi + scale[wrapped] + (extraOct + octaveShift) * 12;
}

export function generateWaveformBars(seed: number, count = 64): number[] {
  const rng = createRng(seed + 777);
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    const position = i / count;
    // Give it a realistic song envelope (intro -> verse -> chorus -> bridge -> outro)
    const sectionBoost =
      position < 0.08
        ? 0.45
        : position > 0.25 && position < 0.48
          ? 0.95
          : position > 0.68 && position < 0.88
            ? 1.0
            : position > 0.92
              ? 0.4
              : 0.72;
    const raw = (0.28 + rng() * 0.72) * sectionBoost;
    bars.push(Math.max(0.14, Math.min(1, Number(raw.toFixed(3)))));
  }
  return bars;
}

const audioUrlCache = new Map<string, string>();

/**
 * Generates a real, playable 16-bit PCM WAV Blob URL deterministically for a Track.
 * Cached in memory so repeat plays are instant.
 */
export function synthesizeTrackAudioUrl(track: Pick<Track, "id" | "genre" | "bpm" | "duration" | "seed" | "instrumental">): string {
  if (typeof window === "undefined") return "";
  const cacheKey = `${track.id}-${track.seed}-${track.genre}-${track.bpm}`;
  const existing = audioUrlCache.get(cacheKey);
  if (existing) return existing;

  const sampleRate = 22050; // Crisp enough & super fast synthesis in browser
  const durationSec = Math.min(Math.max(track.duration || 28, 18), 42);
  const numSamples = Math.floor(sampleRate * durationSec);
  const left = new Float32Array(numSamples);
  const right = new Float32Array(numSamples);

  const profile = PROFILES[track.genre] ?? PROFILES.pop;
  const rng = createRng(track.seed);
  const bpm = Math.max(66, Math.min(155, track.bpm || 110));
  const beatDur = 60 / bpm;
  const barDur = beatDur * 4;
  const stepDur = beatDur / 2; // 8th note grid

  const progression = profile.progressions[Math.floor(rng() * profile.progressions.length)];
  const totalBars = Math.ceil(durationSec / barDur);

  // Build melody motif (2-bar phrase repeated with variations)
  const motif: (number | null)[] = [];
  for (let s = 0; s < 16; s++) {
    if (rng() < (track.genre === "ambient" ? 0.35 : 0.62)) {
      motif.push(Math.floor(rng() * profile.scale.length));
    } else {
      motif.push(null);
    }
  }

  // 1) Lush Chord Pads
  for (let bar = 0; bar < totalBars; bar++) {
    const degree = progression[bar % progression.length];
    const chordStart = Math.floor(bar * barDur * sampleRate);
    const chordLen = Math.floor(barDur * sampleRate);
    const chordTones = [
      getScaleMidi(profile.rootMidi, profile.scale, degree, 0),
      getScaleMidi(profile.rootMidi, profile.scale, degree + 2, 0),
      getScaleMidi(profile.rootMidi, profile.scale, degree + 4, 0),
      getScaleMidi(profile.rootMidi, profile.scale, degree + 6, 0),
    ];
    const freqs = chordTones.map(midiToFreq);
    const sectionVol = bar === 0 ? 0.65 : bar === totalBars - 1 ? 0.55 : 1.0;

    for (let i = 0; i < chordLen && chordStart + i < numSamples; i++) {
      const t = i / sampleRate;
      const norm = i / chordLen;
      const env = Math.sin(Math.min(1, norm * 4) * Math.PI * 0.5) * (1 - Math.pow(norm, 2.2) * 0.55);
      let sL = 0;
      let sR = 0;
      for (let c = 0; c < freqs.length; c++) {
        const f = freqs[c];
        const detune = c % 2 === 0 ? 1.003 : 0.997;
        sL += Math.sin(2 * Math.PI * f * t) * 0.5 + waveSample("triangle", f * detune * t) * 0.25;
        sR += Math.sin(2 * Math.PI * f * detune * t) * 0.5 + waveSample("triangle", f * t) * 0.25;
      }
      const gain = (profile.padGain * env * sectionVol) / freqs.length;
      left[chordStart + i] += sL * gain;
      right[chordStart + i] += sR * gain;
    }

    // 2) Warm Bassline
    const bassFreq = midiToFreq(getScaleMidi(profile.rootMidi, profile.scale, degree, -2));
    const bassHits = track.genre === "edm" || track.genre === "synthwave" ? 8 : track.genre === "ambient" ? 1 : 2;
    const hitLen = Math.floor((barDur / bassHits) * sampleRate);
    for (let h = 0; h < bassHits; h++) {
      const start = chordStart + h * hitLen;
      for (let i = 0; i < hitLen && start + i < numSamples; i++) {
        const t = i / sampleRate;
        const norm = i / hitLen;
        const env = Math.min(1, i / 120) * Math.exp(-norm * (bassHits > 2 ? 3.2 : 1.4));
        const val = (Math.sin(2 * Math.PI * bassFreq * t) * 0.8 + waveSample("triangle", bassFreq * t) * 0.2) * env * profile.bassGain;
        left[start + i] += val;
        right[start + i] += val;
      }
    }
  }

  // 3) Melody / Lead (or vocal-like formant glide when non-instrumental)
  const totalSteps = Math.floor(durationSec / stepDur);
  for (let step = 0; step < totalSteps; step++) {
    const barIdx = Math.floor(step / 8);
    if (barIdx === 0 && step < 4) continue; // subtle intro breathing room
    const motifNote = motif[step % 16];
    if (motifNote === null) continue;

    const degree = progression[barIdx % progression.length];
    const octave = step % 3 === 0 ? 1 : 0;
    const midi = getScaleMidi(profile.rootMidi, profile.scale, degree + motifNote, octave + 1);
    const freq = midiToFreq(midi);
    const start = Math.floor(step * stepDur * sampleRate);
    const noteLen = Math.floor(stepDur * (track.genre === "ambient" ? 2.8 : 1.35) * sampleRate);
    const pan = 0.4 + rng() * 0.2;

    for (let i = 0; i < noteLen && start + i < numSamples; i++) {
      const t = i / sampleRate;
      const norm = i / noteLen;
      const attack = Math.min(1, i / (sampleRate * 0.018));
      const decay = Math.exp(-norm * 3.1);
      const vibrato = !track.instrumental ? 1 + 0.006 * Math.sin(2 * Math.PI * 5.2 * t) : 1;
      const raw = waveSample(profile.leadWave, freq * vibrato * t);
      const overtone = Math.sin(2 * Math.PI * freq * 2 * t) * 0.15;
      const sample = (raw * 0.85 + overtone) * attack * decay * profile.leadGain;
      left[start + i] += sample * (1 - pan);
      right[start + i] += sample * pan;
    }
  }

  // 4) Drums (Kick, Snare, Hi-Hat)
  if (profile.drumGain > 0.05) {
    const totalBeats = Math.floor(durationSec / beatDur);
    for (let beat = 0; beat < totalBeats; beat++) {
      const inBar = beat % 4;
      const barIdx = Math.floor(beat / 4);
      const drumStart = Math.floor(beat * beatDur * sampleRate);
      const energy = barIdx === 0 ? 0.55 : barIdx === totalBars - 1 ? 0.45 : 1.0;

      // Kick on 0, 2 (or every beat for EDM)
      if (inBar === 0 || inBar === 2 || track.genre === "edm") {
        const kickLen = Math.floor(0.18 * sampleRate);
        for (let i = 0; i < kickLen && drumStart + i < numSamples; i++) {
          const t = i / sampleRate;
          const freq = 140 * Math.exp(-t * 22) + 46;
          const env = Math.exp(-t * 14);
          const v = Math.sin(2 * Math.PI * freq * t) * env * profile.drumGain * energy;
          left[drumStart + i] += v;
          right[drumStart + i] += v;
        }
      }

      // Snare on 1, 3
      if (inBar === 1 || inBar === 3) {
        const snareLen = Math.floor(0.14 * sampleRate);
        for (let i = 0; i < snareLen && drumStart + i < numSamples; i++) {
          const t = i / sampleRate;
          const noise = (rng() * 2 - 1) * Math.exp(-t * 24);
          const tone = Math.sin(2 * Math.PI * 190 * t) * Math.exp(-t * 30) * 0.35;
          const v = (noise * 0.65 + tone) * profile.drumGain * 0.58 * energy;
          left[drumStart + i] += v;
          right[drumStart + i] += v;
        }
      }

      // Hi-hats on 8th notes with swing
      for (let sub = 0; sub < 2; sub++) {
        const swingOffset = sub === 1 ? profile.hatSwing * beatDur : 0;
        const hatStart = Math.floor((beat * beatDur + sub * (beatDur / 2) + swingOffset) * sampleRate);
        const hatLen = Math.floor(0.045 * sampleRate);
        for (let i = 0; i < hatLen && hatStart + i < numSamples; i++) {
          const t = i / sampleRate;
          const v = (rng() * 2 - 1) * Math.exp(-t * 68) * profile.drumGain * (sub === 0 ? 0.2 : 0.14) * energy;
          left[hatStart + i] += v * 0.9;
          right[hatStart + i] += v * 1.1;
        }
      }
    }
  }

  // 5) Simple Low-Pass Smoothing + Gentle Ping-Pong Delay + Fade In/Out
  const alpha = profile.filterAlpha;
  let prevL = 0;
  let prevR = 0;
  const delaySamples = Math.floor(beatDur * 0.75 * sampleRate);

  for (let i = 0; i < numSamples; i++) {
    prevL += alpha * (left[i] - prevL);
    prevR += alpha * (right[i] - prevR);
    left[i] = prevL;
    right[i] = prevR;

    if (i >= delaySamples) {
      left[i] += right[i - delaySamples] * 0.22;
      right[i] += left[i - delaySamples] * 0.22;
    }
  }

  // Peak normalize + fade edges
  let maxPeak = 0.001;
  for (let i = 0; i < numSamples; i++) {
    const aL = Math.abs(left[i]);
    const aR = Math.abs(right[i]);
    if (aL > maxPeak) maxPeak = aL;
    if (aR > maxPeak) maxPeak = aR;
  }
  const normGain = 0.88 / maxPeak;
  const fadeIn = Math.floor(sampleRate * 0.4);
  const fadeOut = Math.floor(sampleRate * 1.8);

  for (let i = 0; i < numSamples; i++) {
    let f = 1;
    if (i < fadeIn) f = i / fadeIn;
    else if (i > numSamples - fadeOut) f = (numSamples - i) / fadeOut;
    left[i] *= normGain * f;
    right[i] *= normGain * f;
  }

  // 6) Encode 16-bit Stereo PCM WAV
  const buffer = new ArrayBuffer(44 + numSamples * 4);
  const view = new DataView(buffer);
  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };
  writeStr(0, "RIFF");
  view.setUint32(4, 36 + numSamples * 4, true);
  writeStr(8, "WAVE");
  writeStr(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // AudioFormat PCM
  view.setUint16(22, 2, true); // NumChannels Stereo
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 4, true); // ByteRate
  view.setUint16(32, 4, true); // BlockAlign
  view.setUint16(34, 16, true); // BitsPerSample
  writeStr(36, "data");
  view.setUint32(40, numSamples * 4, true);

  let offset = 44;
  for (let i = 0; i < numSamples; i++) {
    const sL = Math.max(-1, Math.min(1, left[i]));
    const sR = Math.max(-1, Math.min(1, right[i]));
    view.setInt16(offset, sL < 0 ? sL * 0x8000 : sL * 0x7fff, true);
    view.setInt16(offset + 2, sR < 0 ? sR * 0x8000 : sR * 0x7fff, true);
    offset += 4;
  }

  const blob = new Blob([buffer], { type: "audio/wav" });
  const url = URL.createObjectURL(blob);
  audioUrlCache.set(cacheKey, url);
  return url;
}
