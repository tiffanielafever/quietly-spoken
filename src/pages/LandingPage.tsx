import { PlayerWaveform } from "../components/PlayerWaveform";
import originalPeaks from "../data/original-peaks.json";
import { Waveform } from "../components/Waveform";
import samplePeaks from "../data/sample-peaks.json";
import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { BRAND } from '../brand';
import PricingTiers from '../components/PricingTiers';
import { usePageMeta } from '../lib/usePageMeta';

const PAIN = [
  ['Fridge hum under every whisper', 'Narrow notches target the 60 Hz hum and its harmonics, and leave most of the voice untouched.'],
  ['Mouth clicks that jump the meter', 'Repairs run up to 3 ms long. The detector listens between 1.2 and 4.5 kHz, where wet clicks live.'],
  ['Hiss in the quiet parts', 'One stereo-linked expander moves both ears together, so the image does not wobble.'],
] as const;

const FLOW = [
  ['Video', 'Stream copied bit for bit. Never re-encoded.'],
  ['Audio', 'Video exports keep your picture and replace the sound with cleaned AAC at 320 kbps. WAV exports are uncompressed 16-bit stereo.'],
  ['Files', 'Decoded and processed locally. Nothing is uploaded.'],
] as const;

export default function LandingPage() {
  usePageMeta(
    'Quietly Spoken | ASMR Audio Cleanup in Your Browser',
    'Remove fridge hum, mouth clicks, and room hiss from ASMR audio and video without losing the whisper. Runs locally in your browser, so nothing is uploaded.',
  );

  useEffect(() => {
    const a = document.getElementById('orig-audio') as HTMLAudioElement | null;
    const b = document.getElementById('clean-audio') as HTMLAudioElement | null;
    if (!a || !b) return;
    const onPlayA = () => { b.pause(); b.currentTime = 0; };
    const onPlayB = () => { a.pause(); a.currentTime = 0; };
    a.addEventListener('play', onPlayA);
    b.addEventListener('play', onPlayB);
    return () => {
      a.removeEventListener('play', onPlayA);
      b.removeEventListener('play', onPlayB);
    };
  }, []);

  return (
    <div className="mx-auto max-w-5xl px-5 pb-24">
      <header className="flex items-center justify-between py-6">
        <span className="font-serif text-xl">{BRAND.name}</span>
        <Link to="/login" className="text-sm text-amber">Log in</Link>
        <Link to="/studio" className="text-sm text-amber">Open the studio</Link>
      </header>

      <section className="mt-10 max-w-3xl">
        <p className="font-mono text-xs text-sage">ASMR restoration, local only</p>
        <h1 className="mt-4 font-serif text-5xl leading-[1.05]">Whispers that stay close. Hum that stays gone.</h1>
        <p className="mt-5 max-w-prose text-stone">
          Remove fridge hum, mouth clicks, and room hiss from audio and camera video, entirely in your browser.
        </p>
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <div>
            <p className="font-mono text-xs text-sage">Original</p>
            <PlayerWaveform audioId="orig-audio" peaks={originalPeaks} color="#a7b8ae" />
            <audio id="orig-audio" controls preload="none" src="/original.m4a" className="mt-3 w-full" />
          </div>
          <div>
            <p className="font-mono text-xs text-sage">Cleaned</p>
            <PlayerWaveform audioId="clean-audio" peaks={samplePeaks} color="#f4efe6" />
            <audio id="clean-audio" controls preload="none" src="/preview.m4a" className="mt-3 w-full" />
          </div>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <Link to="/studio" className="rounded-xl bg-amber px-5 py-3 font-semibold text-[#1a140d]">Open the studio</Link>
        </div>
      </section>

      <section className="mt-20 grid gap-4 md:grid-cols-3">
        {PAIN.map(([title, body]) => (
          <article key={title} className="rounded-2xl border border-line bg-card p-6">
            <h2 className="font-serif text-xl">{title}</h2>
            <p className="mt-3 text-sm text-stone">{body}</p>
          </article>
        ))}
      </section>

      <section className="mt-20">
        <h2 className="font-serif text-3xl">What happens to your file</h2>
        <dl className="mt-6 divide-y divide-line border-y border-line">
          {FLOW.map(([k, v]) => (
            <div key={k} className="grid gap-2 py-4 md:grid-cols-[120px_1fr]">
              <dt className="font-mono text-sm text-sage">{k}</dt>
              <dd className="text-stone">{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-20 max-w-2xl">
        <h2 className="font-serif text-3xl">A note from us</h2>
        <p className="mt-4 text-stone">
          Quietly Spoken exists so a quiet recording stays quiet. Clean the hum, the clicks, and the hiss, keep the room,
          and keep the file on your own machine.
        </p>
        <p className="mt-4 font-mono text-sm">{BRAND.signoff}</p>
      </section>

      <PricingTiers />

      <footer className="mt-20 border-t border-line pt-6 flex flex-wrap gap-5 text-sm text-sage">
        <Link to="/privacy" className="hover:text-amber">Privacy</Link>
        <Link to="/terms" className="hover:text-amber">Terms</Link>
        <a href="mailto:support@quietlyspoken.app" className="hover:text-amber">Contact</a>
      </footer>
    </div>
  );
}