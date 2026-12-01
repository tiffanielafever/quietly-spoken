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
        We use your email to run your account, send account and security messages such as your welcome email and password resets, respond to support requests, and keep the service secure.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Who we share it with</h2>
      <p className="mt-3">
        We use service providers to run Quietly Spoken: Supabase for accounts, Stripe for payments, Resend for email, and Vercel for hosting. They may process your information only to provide their services to us. We do not sell your information.
      </p>

      <h2 className="mt-10 font-serif text-2xl">How long we keep it</h2>
      <p className="mt-3">
        We keep your account information while your account is active. You can ask us to delete your account at any time, and we will delete the account information we hold, except where we must keep records for legal or payment reasons.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Your choices</h2>
      <p className="mt-3">
        You can request a copy of your information or ask us to correct or delete it by emailing support@quietlyspoken.app.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Children</h2>
      <p className="mt-3">
        Quietly Spoken is not intended for children under 13, and we do not knowingly collect information from them.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Changes</h2>
      <p className="mt-3">
        If we change this policy, we will update the date above. Material changes will be announced on this site or by email.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Contact</h2>
      <p className="mt-3">
        Questions about this policy: support@quietlyspoken.app
      </p>
    </div>
  );
}
