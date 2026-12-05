// Reads raw mono 16-bit PCM from stdin and prints ~300 normalized peaks as JSON.
const chunks = [];
process.stdin.on("data", (c) => chunks.push(c));
process.stdin.on("end", () => {
  const buf = Buffer.concat(chunks);
  const samples = new Int16Array(buf.buffer, buf.byteOffset, buf.length / 2);
  const buckets = 300;
  const size = Math.floor(samples.length / buckets);
  const peaks = [];
  for (let b = 0; b < buckets; b++) {
    let max = 0;
    for (let i = b * size; i < (b + 1) * size; i++) {
      const v = Math.abs(samples[i]) / 32768;
      if (v > max) max = v;
    }
    peaks.push(Number(max.toFixed(3)));
  }
  const overall = Math.max(...peaks) || 1;
  console.log(JSON.stringify(peaks.map((p) => +(p / overall).toFixed(3))));
});
