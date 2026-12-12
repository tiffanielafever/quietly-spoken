import { createClient } from '@supabase/supabase-js';

const FREE_EXPORTS_PER_MONTH = 3;

export default async function handler(req: any, res: any) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    console.error('Export check is missing server environment variables');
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
    // Owner accounts skip the export cap
  const adminIds = String(process.env.ADMIN_USER_IDS || '')
    .split(',')
    .map((id) => id.trim())
    .filter(Boolean);
  if (adminIds.includes(userId)) {
    return res.status(200).json({ ok: true, plan: 'admin' });
  }
  // Paid plans and lifetime buyers skip the monthly limit
  const { data: subs, error: subError } = await supabase
    .from('subscriptions')
    .select('status')
    .eq('user_id', userId)
    .in('status', ['active', 'trialing', 'lifetime'])
    .limit(1);
  if (subError) {
    console.error('Subscription lookup failed', subError);
    return res.status(500).json({ error: 'Could not check plan' });
  }
  if (subs && subs.length > 0) {
    return res.status(200).json({ ok: true, plan: 'paid' });
  }

  const { data: used, error: rpcError } = await supabase.rpc('record_export', {
    p_user: userId,
    p_limit: FREE_EXPORTS_PER_MONTH,
  });
  if (rpcError) {
    console.error('Export count failed', rpcError);
    return res.status(500).json({ error: 'Could not record export' });
  }

  if ((used as number) < 0) {
    return res.status(403).json({
      error: `You've used your ${FREE_EXPORTS_PER_MONTH} free exports this month. Upgrade for unlimited exports.`,
      limit: FREE_EXPORTS_PER_MONTH,
    });
  }

  return res.status(200).json({ ok: true, plan: 'free', used, limit: FREE_EXPORTS_PER_MONTH });
}
