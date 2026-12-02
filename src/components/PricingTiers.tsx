import { Link } from 'react-router-dom';

const tiers = [
  { name: 'Free', price: '$0', note: '3 exports a month, up to 5 minutes each', cta: 'Start free' },
  { name: 'Studio', price: '$10.99 / mo', note: 'Unlimited exports, full-length WAV and clean MP4', cta: 'Start in the studio' },
];

export default function PricingTiers() {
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
      </div>
    </section>
  );
}