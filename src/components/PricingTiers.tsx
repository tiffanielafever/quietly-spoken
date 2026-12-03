import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../supabaseClient';

const tiers = [
  { name: 'Free', price: '$0', note: '3 exports a month, up to 5 minutes each', cta: 'Start free' },
  { name: 'Studio', price: '$10.99 / mo', note: 'Unlimited exports, full-length WAV and clean MP4', cta: 'Start in the studio' },
];

export default function PricingTiers() {
  const [remaining, setRemaining] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    const load = () => {
      fetch('/api/lifetime-status', { cache: 'no-store' })
        .then((r) => r.json())
        .then((d) => {
          if (!cancelled && typeof d.remaining === 'number') setRemaining(d.remaining);
        })
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 30000);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, []);

  const buyLifetime = async () => {
    setBusy(true);
    setError('');
    const { data } = await supabase.auth.getSession();
    const token = data.session?.access_token;
    if (!token) {
      window.location.href = '/studio';
      return;
    }
    const res = await fetch('/api/create-checkout-session', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ plan: 'lifetime' }),
    });
    const body = await res.json().catch(() => ({}));
    if (res.ok && body.url) {
      window.location.href = body.url;
      return;
    }
    setError(body.error || 'Could not start checkout');
    setBusy(false);
  };

  const soldOut = remaining === 0;
  const lifetimeNote = remaining === null
    ? 'First 15 buyers only. Pay once, keep Studio access forever.'
    : soldOut
      ? 'Sold out. The first 15 buyers have claimed lifetime access.'
      : `${remaining} of 15 left. Pay once, keep Studio access forever.`;

  return (
    <section className="mt-20">
      <h2 className="font-serif text-3xl">Pricing</h2>
      <div className="mt-6 grid gap-4 md:grid-cols-3">
        {tiers.map((t) => (
          <div key={t.name} className="rounded-2xl border border-line bg-card p-6">
            <h3 className="font-serif text-xl">{t.name}</h3>
            <p className="mt-2 font-mono text-2xl text-amber">{t.price}</p>
            <p className="mt-3 text-sm text-stone">{t.note}</p>
            <Link to="/studio" className="mt-5 inline-block text-sm text-amber">{t.cta}</Link>
          </div>
        ))}
        <div className="rounded-2xl border border-line bg-card p-6">
          <h3 className="font-serif text-xl">Lifetime</h3>
          <p className="mt-2 font-mono text-2xl text-amber">$99 one-time</p>
          <p className="mt-3 text-sm text-stone">{lifetimeNote}</p>
          <button
            type="button"
            onClick={buyLifetime}
            disabled={busy || soldOut}
            className="mt-5 inline-block text-sm text-amber disabled:opacity-40"
          >
            {soldOut ? 'Sold out' : busy ? 'Opening checkout...' : 'Get lifetime access'}
          </button>
          {error && <p className="mt-3 text-xs text-red-400">{error}</p>}
        </div>
      </div>
    </section>
  );
}