import { useEffect, useMemo, useRef } from 'react';

const sources = new WeakMap<HTMLMediaElement, { ctx: AudioContext; analyser: AnalyserNode }>();

type Props = { audioId: string; peaks: number[]; color?: string; height?: number; bars?: number };

// Collapse many peaks into fewer bars, keeping the loudest value in each group.
function downsample(peaks: number[], count: number): number[] {
  if (peaks.length <= count) return peaks;
  const out: number[] = [];
  const size = peaks.length / count;
  for (let i = 0; i < count; i++) {
    const start = Math.floor(i * size);
    const end = Math.max(start + 1, Math.floor((i + 1) * size));
    let max = 0;
    for (let j = start; j < end; j++) if (peaks[j] > max) max = peaks[j];
    out.push(max);
  }
  return out;
}

export function PlayerWaveform({ audioId, peaks, color = '#f4efe6', height = 64, bars = 96 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shown = useMemo(() => downsample(peaks, bars), [peaks, bars]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const media = document.getElementById(audioId) as HTMLMediaElement | null;
    if (!canvas || !media) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    let raf = 0;
    const data = new Uint8Array(2048);

    const connect = () => {
      const existing = sources.get(media);
      if (existing) return existing;
      const ctx = new AudioContext();
      const src = ctx.createMediaElementSource(media);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 2048;
      src.connect(analyser);
      analyser.connect(ctx.destination);
      const entry = { ctx, analyser };
      sources.set(media, entry);
      return entry;
    };

    const draw = () => {
      raf = requestAnimationFrame(draw);
      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);
      const n = shown.length;
      const bw = w / n;
      const barW = bw * 0.55;

      g.fillStyle = color;
      g.globalAlpha = 0.25;
      shown.forEach((p, i) => {
        const bh = Math.max(2, p * h);
        g.fillRect(i * bw + (bw - barW) / 2, (h - bh) / 2, barW, bh);
      });

      const entry = sources.get(media);
      if (entry && !media.paused) {
        g.globalAlpha = 1;
        entry.analyser.getByteTimeDomainData(data);
        const step = Math.floor(data.length / n);
        for (let i = 0; i < n; i++) {
          let max = 0;
          for (let j = i * step; j < (i + 1) * step; j++) {
            const v = Math.abs(data[j] - 128) / 128;
            if (v > max) max = v;
          }
          const bh = Math.max(2, max * h);
          g.fillRect(i * bw + (bw - barW) / 2, (h - bh) / 2, barW, bh);
        }
      }
      g.globalAlpha = 1;
    };

    const onPlay = () => {
      const entry = connect();
      void entry.ctx.resume();
    };
    media.addEventListener('play', onPlay);
    draw();
    return () => {
      media.removeEventListener('play', onPlay);
      cancelAnimationFrame(raf);
    };
  }, [audioId, shown, color]);

  return <canvas ref={canvasRef} width={600} height={height} style={{ width: '100%', height }} />;
}