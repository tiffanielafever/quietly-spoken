import { Resend } from "resend";

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );

type Vars = Record<string, string>;

const templates: Record<
  string,
  { subject: string; required: string[]; html: (v: Vars) => string }
> = {
  welcome: {
    subject: "Welcome to Quietly Spoken",
    required: ["name"],
    html: (v) => `<p>Hi ${esc(v.name)}, welcome to Quietly Spoken.</p>`,
  },
  purchase_receipt: {
    subject: "Your Quietly Spoken receipt",
    required: ["name", "amount"],
    html: (v) =>
      `<p>Hi ${esc(v.name)}, thanks for your purchase of ${esc(v.amount)}.</p>`,
  },
};

// Asks Supabase who this session belongs to. Returns the user's email, or null.
async function getUserEmail(token: string): Promise<string | null> {
  const r = await fetch(`${process.env.SUPABASE_URL}/auth/v1/user`, {
    headers: {
      apikey: process.env.SUPABASE_ANON_KEY as string,
      Authorization: `Bearer ${token}`,
    },
  });
  if (!r.ok) return null;
  const user = await r.json();
  return user?.email ?? null;
}

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!process.env.RESEND_API_KEY) {
    return res.status(500).json({ error: "RESEND_API_KEY is not set" });
  }

  const auth: string = req.headers.authorization ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token) return res.status(401).json({ error: "Not signed in" });

  const email = await getUserEmail(token);
  if (!email) return res.status(401).json({ error: "Invalid session" });

  // The recipient comes only from the session. Any "to" field in the request is ignored.
  const { template, vars = {} } = req.body ?? {};
  const t = templates[template];
  if (!t) return res.status(400).json({ error: "Unknown template" });

  for (const key of t.required) {
    if (typeof vars[key] !== "string" || !vars[key]) {
      return res.status(400).json({ error: `Missing ${key}` });
    }
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: "Quietly Spoken <support@quietlyspoken.app>",
    to: [email],
    subject: t.subject,
    html: t.html(vars),
  });

  if (error) return res.status(500).json({ error: error.message });
  return res.status(200).json({ id: data?.id });
}
