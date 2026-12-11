// Learned noise suppression with DeepFilterNet3 (MIT OR Apache-2.0, via @lofcz/deepfilternet-web).
// Each channel gets its own processor, because the model keeps state between frames.
// The processed signal is blended with the dry input by `mix`. Then the speech level is restored
// during speech only, so pauses keep their denoised level and don't get louder.
import { DeepFilter } from '@lofcz/deepfilternet-web';

async function denoiseChannel(
  x: Float32Array,
  mix: number,
  onProgress?: (p: number) => void,
): Promise<Float32Array> {
  const df = await DeepFilter.create({ wasmUrl: '/df_bg.wasm' });
  try {
    const n = df.frameLength;
    const out = new Float32Array(x.length);
    const frame = new Float32Array(n);
    let f = 0;
    for (let start = 0; start < x.length; start += n, f++) {
      const end = Math.min(start + n, x.length);
      frame.fill(0);
      frame.set(x.subarray(start, end));
      const clean = df.process(frame);
      for (let i = start; i < end; i++) {
        out[i] = x[i] * (1 - mix) + clean[i - start] * mix;
      }
      if (f % 256 === 0) {
        onProgress?.(start / x.length);
        await new Promise<void>((resolve) => setTimeout(resolve, 0));
      }
    }
    return out;
  } finally {
    df.destroy();
  }
}

// RMS level of the louder half of 0.5-second frames, a rough measure of speech level.
function speechRms(x: Float32Array, sr: number): number {
  const n = Math.round(0.5 * sr);
  const frames: number[] = [];
  for (let s = 0; s + n <= x.length; s += n) {
    let a = 0;
    for (let i = s; i < s + n; i++) a += x[i] * x[i];
    frames.push(Math.sqrt(a / n));
  }
  frames.sort((a, b) => a - b);
  const top = frames.slice(Math.floor(frames.length * 0.5));
  return Math.sqrt(top.reduce((a, b) => a + b * b, 0) / Math.max(1, top.length));
}

// Applies `gain` only while speech is present. Frames at or below the speech threshold keep
// gain 1. Gain rises quickly when speech starts and falls slowly when it stops, so nothing clicks.
function applySpeechGain(l: Float32Array, r: Float32Array, sr: number, gain: number): void {
  if (gain === 1) return;
  const n = Math.round(0.05 * sr); // 50 ms analysis frames
  const frames = Math.ceil(l.length / n);
  const level = new Float32Array(frames);
  for (let f = 0; f < frames; f++) {
    let a = 0;
    const s = f * n;
    const e = Math.min(s + n, l.length);
    for (let i = s; i < e; i++) a += l[i] * l[i] + r[i] * r[i];
    level[f] = Math.sqrt(a / (2 * Math.max(1, e - s)));
  }
  const sorted = Array.from(level).sort((a, b) => a - b);
  const top = sorted.slice(Math.floor(sorted.length * 0.5));
  const speech = Math.sqrt(top.reduce((a, b) => a + b * b, 0) / Math.max(1, top.length));
  const threshold = speech * 0.1; // about 20 dB below the speech level

  const attack = Math.exp(-1 / (0.01 * sr)); // 10 ms rise
  const release = Math.exp(-1 / (0.1 * sr)); // 100 ms fall
  let g = 1;
  for (let f = 0; f < frames; f++) {
    const target = level[f] > threshold ? gain : 1;
    const s = f * n;
    const e = Math.min(s + n, l.length);
    for (let i = s; i < e; i++) {
      g = target > g ? attack * g + (1 - attack) * target : release * g + (1 - release) * target;
      l[i] *= g;
      r[i] *= g;
    }
  }
}

export async function deepFilterDenoise(
  [L, R]: [Float32Array, Float32Array],
  sampleRate: number,
  mix: number,
  onProgress?: (p: number) => void,
): Promise<[Float32Array, Float32Array]> {
  if (sampleRate !== 48000) {
    throw new Error(`Learned denoise needs 48 kHz audio; this file is ${sampleRate} Hz.`);
  }
  const l = await denoiseChannel(L, mix, (p) => onProgress?.(p / 2));
  const r = await denoiseChannel(R, mix, (p) => onProgress?.(0.5 + p / 2));

  // Speech level target from the original, at most +12 dB, without clipping.
  const origLevel = speechRms(L, sampleRate);
  const procLevel = speechRms(l, sampleRate);
  let peak = 0;
  for (let i = 0; i < l.length; i++) {
    peak = Math.max(peak, Math.abs(l[i]), Math.abs(r[i]));
  }
  let gain = procLevel > 0 ? origLevel / procLevel : 1;
  gain = Math.min(Math.max(gain, 1), 4, 0.98 / Math.max(peak, 1e-9));
  applySpeechGain(l, r, sampleRate, gain);
  console.log('deepfilter speech gain:', gain.toFixed(2), 'dB:', (20 * Math.log10(gain)).toFixed(1));

  onProgress?.(1);
  return [l, r];
}