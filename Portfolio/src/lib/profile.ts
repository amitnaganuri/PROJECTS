/** Pure helpers (safe on server and client). */
export function getLeetCodeUsername(url: string): string | null {
  const m = url.match(/leetcode\.com\/(?:u\/)?([^/?#]+)/i);
  return m ? m[1] : null;
}

export function getGithubUsername(url: string): string | null {
  const m = url.match(/github\.com\/([^/?#]+)/i);
  return m ? m[1] : null;
}

export function formatPhone(p: string): string {
  const d = p.replace(/\D/g, "");
  if (d.length === 10) return `+91 ${d}`;
  return p;
}

export function telHref(p: string): string {
  const d = p.replace(/\D/g, "");
  return d.length === 10 ? `tel:+91${d}` : `tel:${d}`;
}

export function slugify(s: string): string {
  return (
    s
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")
      .slice(0, 40) || "item"
  );
}

export function newId(base: string): string {
  return `${slugify(base)}-${Math.random().toString(36).slice(2, 7)}`;
}
