import { Link } from 'react-router-dom';

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-2xl px-5 py-16 text-stone">
      <Link to="/" className="text-sm text-amber">Back to Quietly Spoken</Link>
      <h1 className="mt-6 font-serif text-4xl">Terms of Service</h1>
      <p className="mt-2 font-mono text-xs text-sage">Last updated: November 30, 2026</p>

      <h2 className="mt-10 font-serif text-2xl">Using Quietly Spoken</h2>
      <p className="mt-3">
        By using Quietly Spoken, you agree to these terms. If you don't agree, don't use the service.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Your recordings</h2>
      <p className="mt-3">
        You keep all rights to the recordings you process. You confirm that you have the right to edit them. We don't claim any ownership of your files.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Free and paid use</h2>
      <p className="mt-3">
        Free use includes 3 exports per month. Studio is a monthly subscription at $10.99 per month and removes the monthly export limit. Lifetime access is a one-time payment of $99, limited to 15 buyers. Once that limit is reached, the option is no longer offered. Prices may change, but we will tell you before a change applies to your subscription.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Payments, cancellation, and refunds</h2>
      <p className="mt-3">
        Subscriptions renew automatically each month until you cancel. You can cancel at any time, and access continues until the end of the paid period.
      </p>
      <p className="mt-3">
        Refunds: if a technical failure stops Quietly Spoken from working for you, contact support@quietlyspoken.app within 5 days of the charge, and we will refund that charge. Refunds are not available for other reasons, such as a change of mind or a recording that doesn't come out as you hoped.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Acceptable use</h2>
      <p className="mt-3">
        Don't use Quietly Spoken to break the law, to infringe on someone else's rights, to attack or disrupt the service, or to try to access accounts or data that aren't yours.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Results</h2>
      <p className="mt-3">
        Quietly Spoken reduces steady noise such as hum and hiss. It does not remove speech, television, or other loud sounds, and results vary by recording. We don't guarantee that every recording will come out as you hope.
      </p>

      <h2 className="mt-10 font-serif text-2xl">No warranty</h2>
      <p className="mt-3">
        The service is provided as is, without warranties of any kind. Keep a copy of your original recordings.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Limitation of liability</h2>
      <p className="mt-3">
        To the extent the law allows, our liability for any claim is limited to the amount you paid us in the 12 months before the claim.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Ending your account</h2>
      <p className="mt-3">
        You can delete your account at any time. We may suspend or end accounts that break these terms.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Changes</h2>
      <p className="mt-3">
        We may update these terms. Continued use after an update means you accept it.
      </p>

      <h2 className="mt-10 font-serif text-2xl">Contact</h2>
      <p className="mt-3">
        Questions about these terms: support@quietlyspoken.app
      </p>
    </div>
  );
}
