type WaveformProps = {
  peaks: number[];
  color?: string;
  height?: number;
};

export function Waveform({ peaks, color = "#3a4642", height = 96 }: WaveformProps) {
  const barWidth = 100 / peaks.length;
  return (
    <svg viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" width="100%" height={height}>
      {peaks.map((p, i) => {
        const h = Math.max(2, p * height);
        return (
          <rect key={i} x={i * barWidth} y={(height - h) / 2}
                width={barWidth * 0.6} height={h} fill={color} />
        );
      })}
    </svg>
  );
}
