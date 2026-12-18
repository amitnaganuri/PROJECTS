import "server-only";
import { promises as fs } from "fs";
import path from "path";
import { z } from "zod";
import { iconMap } from "@/components/ui/icons";
import { getDefaults } from "@/data/defaults";
import { CONTENT_KEYS, type ContentKey, type SiteContent } from "@/lib/types";

const ROOT = process.cwd();
const STORE_DIR = path.join(ROOT, "content");
const STORE_FILE = path.join(STORE_DIR, "store.json");

/* ----------------------------- validation ----------------------------- */
const iconNames = Object.keys(iconMap) as [string, ...string[]];
const icon = z.enum(iconNames);
const str = (max: number) => z.string().trim().max(max);
const req = (max: number) => z.string().trim().min(1, "Required").max(max);
const optStr = (max: number) =>
  str(max)
    .optional()
    .transform((v) => v || undefined);
const urlOrEmpty = str(500).refine((v) => v === "" || /^https?:\/\/[^\s]+$/i.test(v), "Must start with http:// or https://");
const optUrl = urlOrEmpty.optional().transform((v) => v || undefined);
const sitePath = str(300).refine((v) => /^\/[A-Za-z0-9_\-./%]+$/.test(v) && !v.includes(".."), "Invalid file path");
const optSitePath = str(300)
  .refine((v) => v === "" || (/^\/[A-Za-z0-9_\-./%]+$/.test(v) && !v.includes("..")), "Invalid file path")
  .optional()
  .transform((v) => v || undefined);
const list = (maxItems: number, maxLen: number) => z.array(str(maxLen).min(1)).max(maxItems);
const optList = (maxItems: number, maxLen: number) =>
  list(maxItems, maxLen)
    .optional()
    .transform((v) => (v && v.length ? v : undefined));

const schemas = {
  settings: z.object({
    github: urlOrEmpty,
    githubRepo: urlOrEmpty,
    linkedin: urlOrEmpty,
    leetcode: urlOrEmpty,
    email: str(200).refine((v) => v === "" || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v), "Invalid email address"),
    phone: str(30).refine((v) => v === "" || /^[+\d\s()-]{7,20}$/.test(v), "Invalid phone number"),
    resumePath: sitePath,
  }),
  about: z.object({
    intro: req(2000),
    goals: list(15, 200),
    facts: z.array(z.object({ icon, text: req(200) })).max(15),
  }),
  education: z
    .array(
      z.object({
        id: req(80),
        level: req(60),
        title: req(150),
        field: optStr(150),
        institution: req(200),
        period: optStr(60),
        details: optStr(500),
        icon,
      }),
    )
    .max(20),
  skills: z
    .array(
      z.object({
        title: req(80),
        icon,
        items: z.array(z.object({ name: req(60), description: str(250) })).max(40),
      }),
    )
    .max(15),
  projects: z
    .array(
      z.object({
        id: req(80),
        name: req(120),
        category: req(60),
        status: z.enum(["completed", "in-progress", "concept"]),
        statusNote: optStr(400),
        description: req(900),
        tech: list(25, 40),
        features: optList(30, 150),
        achievement: optStr(150),
        team: optList(15, 80),
        github: optUrl,
        live: optUrl,
      }),
    )
    .max(60),
  certificates: z
    .array(
      z.object({
        id: req(80),
        title: req(150),
        issuer: req(150),
        date: req(60),
        file: sitePath,
        thumbnail: optSitePath,
      }),
    )
    .max(100),
  achievements: z
    .array(
      z.object({
        id: req(80),
        title: req(150),
        description: req(500),
        icon,
        highlight: optStr(40),
      }),
    )
    .max(30),
  learning: z
    .array(z.object({ id: req(80), title: req(100), icon, description: req(300) }))
    .max(30),
} satisfies Record<ContentKey, z.ZodType>;

/* -------------------------------- storage ------------------------------- */
async function readStore(): Promise<Partial<SiteContent>> {
  try {
    return JSON.parse(await fs.readFile(STORE_FILE, "utf8"));
  } catch {
    return {};
  }
}

export async function getContent(): Promise<SiteContent> {
  const out = getDefaults();
  const stored = await readStore();
  for (const key of CONTENT_KEYS) {
    if (stored[key] === undefined) continue;
    if (key === "settings") out.settings = { ...out.settings, ...stored.settings };
    else if (key === "about") out.about = { ...out.about, ...stored.about };
    else (out as unknown as Record<string, unknown>)[key] = stored[key];
  }
  return out;
}

let queue: Promise<unknown> = Promise.resolve();

/** Validates and saves one collection. Writes are serialised and atomic. */
export function saveKey(key: ContentKey, raw: unknown): Promise<unknown> {
  const run = async () => {
    const value = schemas[key].parse(raw);
    const stored = await readStore();
    (stored as Record<string, unknown>)[key] = value;
    await fs.mkdir(STORE_DIR, { recursive: true });
    const tmp = `${STORE_FILE}.${process.pid}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(stored, null, 2), "utf8");
    await fs.rename(tmp, STORE_FILE);
    return value;
  };
  const p = queue.then(run, run);
  queue = p.catch(() => undefined);
  return p;
}

export function formatZodError(e: z.ZodError): string {
  const i = e.issues[0];
  const where = i.path.length ? `${i.path.join(".")}: ` : "";
  return `${where}${i.message}`;
}

/* -------------------------------- uploads ------------------------------- */
export const UPLOAD_ROOT = path.join(ROOT, "uploads");

type Kind = "certificate" | "thumbnail" | "resume";
const RULES: Record<Kind, { dir: string; exts: string[]; maxMB: number }> = {
  certificate: { dir: "certificates", exts: ["pdf", "png", "jpg", "jpeg", "webp"], maxMB: 15 },
  thumbnail: { dir: "certificates", exts: ["png", "jpg", "jpeg", "webp"], maxMB: 8 },
  resume: { dir: "resume", exts: ["pdf"], maxMB: 10 },
};

function sniff(buf: Buffer): string | null {
  if (buf.subarray(0, 4).toString("latin1") === "%PDF") return "pdf";
  if (buf[0] === 0x89 && buf.subarray(1, 4).toString("latin1") === "PNG") return "png";
  if (buf[0] === 0xff && buf[1] === 0xd8) return "jpg";
  if (buf.subarray(0, 4).toString("latin1") === "RIFF" && buf.subarray(8, 12).toString("latin1") === "WEBP") return "webp";
  return null;
}

export async function saveUpload(file: File, kind: Kind): Promise<string> {
  const rule = RULES[kind];
  if (!rule) throw new Error("Unknown upload type");
  if (file.size === 0) throw new Error("The file is empty");
  if (file.size > rule.maxMB * 1024 * 1024) throw new Error(`File is too large (max ${rule.maxMB} MB)`);
  const buf = Buffer.from(await file.arrayBuffer());
  const real = sniff(buf);
  const ok = real && (rule.exts.includes(real) || (real === "jpg" && rule.exts.includes("jpeg")));
  if (!ok) throw new Error(`Unsupported file. Allowed: ${rule.exts.join(", ").toUpperCase()}`);

  const base =
    file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40) || "file";
  const name = `${base}-${Math.random().toString(36).slice(2, 8)}.${real}`;
  const dir = path.join(UPLOAD_ROOT, rule.dir);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, name), buf);
  return `/api/files/${rule.dir}/${name}`;
}
