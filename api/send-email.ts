import { Resend } from "resend";

type Vars = Record<string, string>;

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]!)
  );

const templates: Record<
  string,
  { subject: string; required: string[]; html: (v: Vars) => string }
> = {
  welcome: {
    subject: "Welcome to Quietly Spoken",
    required: ["name"],
    html: (v) => `<p>Hi ${esc(v.name)}, welcome to Quietly Spoken.</p>`,
  },
  password_reset: {
    subject: "Reset your Quietly Spoken password",
    required: ["name", "resetUrl"],
    html: (v) =>
      `<p>Hi ${esc(v.name)},</p><p><a href="${esc(v.resetUrl)}">Reset your password</a></p>`,
  },
  purchase_receipt: {
    subject: "Your Quietly Spoken receipt",
    required: ["name", "amount"],
    html: (v) =>
      `<p>Hi ${esc(v.name)}, thanks for your purchase of ${esc(v.amount)}.</p>`,
  },
};

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }
  if (!process.env.RESEND_API_KEY) {
    return res.status(500).json({ error: "RESEND_API_KEY is not set" });
  }

  const { template, to, vars = {} } = req.body ?? {};

  const t = templates[template];
  if (!t) return res.status(400).json({ error: "Unknown template" });
  if (!to || typeof to !== "string") {
    return res.status(400).json({ error: "Missing to" });
  }
  for (const key of t.required) {
    if (typeof vars[key] !== "string" || !vars[key]) {
      return res.status(400).json({ error: `Missing ${key}` });
    }
  }

  const resend = new Resend(process.env.RESEND_API_KEY);
  const { data, error } = await resend.emails.send({
    from: "Quietly Spoken <support@quietlyspoken.app>",
    to: [to],
    subject: t.subject,
    html: t.html(vars),
  });

  if (error) return res.status(500).json({ error: error.message });
  return res.status(200).json({ id: data?.id });
}
