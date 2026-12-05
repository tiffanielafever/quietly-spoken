export async function computePeaks(file: File, buckets = 300): Promise<number[]> {
  const data = await file.arrayBuffer();
  const ctx = new AudioContext();
  const audio = await ctx.decodeAudioData(data);
  await ctx.close();

  const channel = audio.getChannelData(0);
  const size = Math.floor(channel.length / buckets);
  const peaks: number[] = [];
  for (let b = 0; b < buckets; b++) {
    let max = 0;
    for (let i = b * size; i < (b + 1) * size; i++) {
      const v = Math.abs(channel[i]);
      if (v > max) max = v;
    }
    peaks.push(max);
  }
  const overall = Math.max(...peaks) || 1;
  return peaks.map((p) => +(p / overall).toFixed(3));
}
