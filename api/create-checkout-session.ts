import Stripe from 'stripe';
import { createClient } from '@supabase/supabase-js';

const SITE = 'https://www.quietlyspoken.app';

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const key = process.env.STRIPE_SECRET_KEY;
  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  const plan = req.body?.plan === 'lifetime' ? 'lifetime' : 'studio';
  const priceId = plan === 'lifetime'
    ? process.env.STRIPE_PRICE_LIFETIME
    : process.env.STRIPE_PRICE_STUDIO;

  if (!key || !supabaseUrl || !serviceKey || !priceId) {
    console.error(`Checkout missing env: key=${!!key} supabaseUrl=${!!supabaseUrl} serviceKey=${!!serviceKey} priceId=${!!priceId} plan=${plan}`);
    return res.status(500).json({ error: 'Server is not configured' });
  }

  const token = String(req.headers.authorization || '').replace(/^Bearer /, '');
  if (!token) return res.status(401).json({ error: 'Log in first' });

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
  const { data: userData, error: userError } = await supabase.auth.getUser(token);
  if (userError || !userData.user) {
    return res.status(401).json({ error: 'Log in first' });
  }
  const userId = userData.user.id;

  if (plan === 'lifetime') {
    const { data: sales } = await supabase
      .from('lifetime_sales')
      .select('count')
      .eq('id', 1)
      .single();
    if (sales && sales.count >= 15) {
      return res.status(409).json({ error: 'Sold out' });
    }
  }

  try {
    const stripe = new Stripe(key);
    const isLifetime = plan === 'lifetime';
    const session = await stripe.checkout.sessions.create({
      mode: isLifetime ? 'payment' : 'subscription',
      line_items: [{ price: priceId, quantity: 1 }],
      client_reference_id: userId,
      ...(isLifetime
        ? { payment_intent_data: { metadata: { supabase_user_id: userId, plan: 'lifetime' } } }
        : { subscription_data: { metadata: { supabase_user_id: userId } } }),
      success_url: `${SITE}/studio?checkout=success`,
      cancel_url: `${SITE}/studio?checkout=cancel`,
    });
    return res.status(200).json({ url: session.url });
  } catch (err) {
    console.error('Checkout error', err);
    return res.status(500).json({ error: 'Could not start checkout' });
  }
}