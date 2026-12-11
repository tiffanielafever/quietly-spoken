import { useEffect, useRef } from 'react';

type Props = { analyser: AnalyserNode | null; color?: string; height?: number };

export function LiveWaveform({ analyser, color = '#f4efe6', height = 64 }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !analyser) return;
    const g = canvas.getContext('2d');
    if (!g) return;
    const data = new Uint8Array(analyser.fftSize);
    const bars = 120;
    let raf = 0;

    const draw = () => {
      raf = requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(data);
      const w = canvas.width;
      const h = canvas.height;
      g.clearRect(0, 0, w, h);
      g.fillStyle = color;
      const step = Math.floor(data.length / bars);
      const bw = w / bars;
      for (let i = 0; i < bars; i++) {
        let max = 0;
        for (let j = i * step; j < (i + 1) * step; j++) {
          const v = Math.abs(data[j] - 128) / 128;
          if (v > max) max = v;
        }
        const bh = Math.max(2, max * h);
        g.fillRect(i * bw + bw * 0.2, (h - bh) / 2, bw * 0.6, bh);
      }
    };

    draw();
    return () => cancelAnimationFrame(raf);
  }, [analyser, color]);

  return <canvas ref={canvasRef} width={600} height={height} style={{ width: '100%', height }} />;
}
