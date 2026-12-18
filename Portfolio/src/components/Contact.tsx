"use client";

import { Mail, Phone, Send } from "lucide-react";
import { useState } from "react";
import { formatPhone, telHref } from "@/lib/profile";
import type { Settings } from "@/lib/types";
import FormModal, { type Field } from "./owner/FormModal";
import { useOwner } from "./owner/OwnerContext";
import { EditButton, OwnerToolbar } from "./owner/OwnerControls";
import Section from "./ui/Section";
import SocialLinks from "./ui/SocialLinks";

type Status = "idle" | "sending" | "sent" | "mailto" | "error";

const field =
  "w-full rounded-xl border border-white/10 bg-white/[0.04] px-4 py-3 text-base text-white placeholder:text-white/40 transition focus:border-accent focus:bg-white/[0.06] focus:outline-none focus:ring-2 focus:ring-accent/40";

const contactFields: Field[] = [
  { name: "email", label: "Email address", type: "email", placeholder: "you@gmail.com", help: "Shown on the site and used as the default inbox for the contact form." },
  { name: "phone", label: "Mobile number", type: "tel", placeholder: "8971377002" },
];

export default function Contact({ settings }: { settings: Settings }) {
  const { email, phone } = settings;
  const { save } = useOwner();
  const [editing, setEditing] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = Object.fromEntries(new FormData(form)) as Record<string, string>;
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const body = await res.json().catch(() => ({}));
      if (res.ok) {
        form.reset();
        setStatus("sent");
        return;
      }
      if (body.error === "not-configured" && email) {
        // Server-side email isn't set up: fall back to the visitor's own email app. Never claim it was sent.
        const text = `${data.message}\n\n— ${data.name} (${data.email})`;
        window.location.href = `mailto:${email}?subject=${encodeURIComponent(data.subject)}&body=${encodeURIComponent(text)}`;
        setStatus("mailto");
        return;
      }
      setError(res.status === 429 ? body.error : "The message could not be sent. Please try again later or email me directly.");
      setStatus("error");
    } catch {
      setError("Network problem — the message was not sent. Please try again.");
      setStatus("error");
    }
  }

  return (
    <Section id="contact" eyebrow="Contact" title="Let's Build Something Together." description="I'm always interested in learning, collaborating, and building meaningful technology projects.">
      <OwnerToolbar>
        <EditButton label="Edit contact details" onClick={() => setEditing(true)} />
      </OwnerToolbar>

      <div className="grid gap-10 lg:grid-cols-5">
        <div data-reveal className="space-y-4 lg:col-span-2">
          {email && (
            <a href={`mailto:${email}`} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:border-accent/50">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent/15 text-accent">
                <Mail size={22} aria-hidden="true" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-widest text-muted">Email</span>
                <span className="block break-all font-medium">{email}</span>
              </span>
            </a>
          )}
          {phone && (
            <a href={telHref(phone)} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:border-accent/50">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-accent2/15 text-[#c4a8ff]">
                <Phone size={22} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-xs uppercase tracking-widest text-muted">Mobile</span>
                <span className="block font-medium">{formatPhone(phone)}</span>
              </span>
            </a>
          )}
          <div className="pt-2">
            <p className="mb-3 text-sm text-muted">Find me online</p>
            <SocialLinks settings={settings} />
          </div>
        </div>

        <form data-reveal data-delay="0.1" onSubmit={onSubmit} className="glass space-y-4 rounded-3xl p-6 sm:p-8 lg:col-span-3" aria-describedby="form-note">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="c-name" className="mb-1.5 block text-sm">Name</label>
              <input id="c-name" name="name" required maxLength={100} autoComplete="name" className={field} placeholder="Your name" />
            </div>
            <div>
              <label htmlFor="c-email" className="mb-1.5 block text-sm">Email</label>
              <input id="c-email" name="email" type="email" required maxLength={200} autoComplete="email" className={field} placeholder="you@example.com" />
            </div>
          </div>
          <div>
            <label htmlFor="c-subject" className="mb-1.5 block text-sm">Subject</label>
            <input id="c-subject" name="subject" required maxLength={150} className={field} placeholder="What's this about?" />
          </div>
          <div>
            <label htmlFor="c-message" className="mb-1.5 block text-sm">Message</label>
            <textarea id="c-message" name="message" required rows={5} maxLength={4000} className={field} placeholder="Tell me a bit about your idea or opportunity…" />
          </div>
          {/* honeypot: hidden from people, bots fill it in */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 opacity-0" />

          <div className="flex flex-wrap items-center gap-4">
            <button type="submit" className="btn btn-primary" disabled={status === "sending"}>
              <Send size={16} aria-hidden="true" /> {status === "sending" ? "Sending…" : "Send Message"}
            </button>
            <p id="form-note" role="status" aria-live="polite" className="text-sm text-muted">
              {status === "sent" && <span className="text-emerald-300">Thank you! Your message has been sent.</span>}
              {status === "mailto" && "Your email app should open with the message ready — press send there to deliver it."}
              {status === "error" && <span className="text-rose-300">{error}</span>}
            </p>
          </div>
        </form>
      </div>

      <FormModal
        open={editing}
        title="Edit contact details"
        fields={contactFields}
        initial={{ email, phone }}
        submitLabel="Save changes"
        onClose={() => setEditing(false)}
        onSubmit={async (v) => save("settings", { ...settings, email: v.email, phone: v.phone })}
      />
    </Section>
  );
}
