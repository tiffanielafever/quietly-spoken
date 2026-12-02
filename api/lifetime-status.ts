import { createClient } from '@supabase/supabase-js';

const LIFETIME_CAP = 15;

export default async function handler(req: any, res: any) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return res.status(500).json({ error: 'Server is not configured' });
  }

  const supabase = createClient(supabaseUrl, serviceKey, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase
    .from('lifetime_sales')
    .select('count')
    .eq('id', 1)
    .single();
  if (error) {
    return res.status(500).json({ error: 'Could not load status' });
  }

  const sold = data?.count ?? 0;
  res.setHeader('Cache-Control', 'no-store');
  return res.status(200).json({
    remaining: Math.max(0, LIFETIME_CAP - sold),
    soldOut: sold >= LIFETIME_CAP,
  });
}
