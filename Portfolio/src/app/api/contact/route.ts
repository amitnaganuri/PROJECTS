import nodemailer from "nodemailer";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getContent } from "@/lib/server/content";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const schema = z.object({
  name: z.string().trim().min(1).max(100),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(1).max(150),
  message: z.string().trim().min(1).max(4000),
  website: z.string().optional(), // honeypot – real users leave it empty
});

// Tiny in-memory rate limit: 5 messages / 10 minutes per IP.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 10 * 60 * 1000);
  recent.push(now);
  hits.set(ip, recent);
  return recent.length > 5;
}

const esc = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c] as string);

export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "local";
  if (limited(ip)) return NextResponse.json({ error: "Too many messages. Please try again later." }, { status: 429 });

  const parsed = schema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please fill in all fields with valid values." }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true }); // bot: pretend success, send nothing

  const user = process.env.GMAIL_USER?.trim();
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  const dryRun = process.env.CONTACT_DRY_RUN === "1";
  if (!dryRun && (!user || !pass)) {
    return NextResponse.json({ error: "not-configured" }, { status: 503 });
  }

  const content = await getContent();
  const to = process.env.CONTACT_TO_EMAIL?.trim() || content.settings.email || user!;

  const transporter = dryRun
    ? nodemailer.createTransport({ jsonTransport: true })
    : nodemailer.createTransport({ host: "smtp.gmail.com", port: 465, secure: true, auth: { user, pass } });

  try {
    const info = await transporter.sendMail({
      from: `"Portfolio Contact Form" <${user ?? "portfolio@localhost"}>`,
      to,
      replyTo: `"${d.name.replace(/["\r\n]/g, "")}" <${d.email}>`,
      subject: `[Portfolio] ${d.subject.replace(/[\r\n]+/g, " ")}`,
      text: `New message from your portfolio website\n\nName: ${d.name}\nEmail: ${d.email}\nSubject: ${d.subject}\n\n${d.message}\n`,
      html: `<h3>New message from your portfolio website</h3>
<p><b>Name:</b> ${esc(d.name)}<br><b>Email:</b> ${esc(d.email)}<br><b>Subject:</b> ${esc(d.subject)}</p>
<p style="white-space:pre-wrap">${esc(d.message)}</p>`,
    });
    if (dryRun) console.log("[contact dry-run]", String((info as { message?: unknown }).message).slice(0, 300));
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("contact send failed:", e instanceof Error ? e.message : e);
    return NextResponse.json({ error: "send-failed" }, { status: 502 });
  }
}
