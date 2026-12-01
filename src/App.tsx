import { Link } from 'react-router-dom';

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 text-stone">
      <Link to="/" className="text-sm text-amber">Back to Quietly Spoken</Link>
      <h1 className="mt-6 font-serif text-4xl">Privacy Policy</h1>
      <p className="mt-2 font-mono text-xs text-sage">Last updated: November 30, 2026</p>

      <h2 className="mt-10 font-serif text-2xl">Your audio stays on your computer</h2>
      <p className="mt-3">
        Quietly Spoken cleans recordings inside your browser. Your audio and video files are not uploaded to our servers, and we do not keep copies of them.
      </p>

      <h2 className="mt-10 font-serif text-2xl">What we collect</h2>
      <p className="mt-3">
        If you create an account, we collect your email address. Your password is stored by our authentication provider, Supabase, in encrypted form. We do not see it.
      </p>
      <p className="mt-3">
        If you pay for a subscription, Stripe collects your payment details. We receive only the subscription status and a customer identifier. We do not store your card number.
      </p>
      <p className="mt-3">
        Our hosting provider, Vercel, keeps standard server logs, such as request times and error messages, for a limited period.
      </p>

      <h2 className="mt-10 font-serif text-2xl">How we use your information</h2>
      <p className="mt-3">
        We use your email to run your account, send account and security messages such as your welcome email and password resets, respond to support
