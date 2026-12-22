export const API = (import.meta.env.VITE_API_URL || "http://localhost:4000").replace(/\/$/, "");
const SITE = (import.meta.env.VITE_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Uploads live on the API; other site paths (/work/...) on the website. */
export const imgUrl = (src: string) => (src.startsWith("/uploads/") ? API + src : src.startsWith("/") ? SITE + src : src);

export type Stat = { value: number; suffix: string; label: string };
export type SiteData = {
  brand: string; short: string; tagline: string; subline: string; email: string; location: string;
  stats: Stat[];
  founders: { name: string; role: string; bio: string; skills: string[] }[];
  services: { title: string; desc: string; icon: string }[];
  process: { step: string; title: string; desc: string }[];
  stack: string[];
  testimonials: { quote: string; name: string; company: string }[];
  socials: { name: string; url: string }[];
};
export type Project = {
  id?: number; slug: string; published: boolean; title: string; category: string; kind: "web" | "mobile"; year: number; color: string;
  tags: string[]; desc: string; client: string; role: string; duration: string; platforms: string; challenge: string; solution: string;
  features: { title: string; desc: string }[]; results: Stat[];
  quote: { text: string; name: string } | null; links: { live?: string; store?: string } | null;
  shots: string[]; cover: string[];
};

const KEY = "bc-token";
export const token = { get: () => localStorage.getItem(KEY), set: (t: string | null) => (t ? localStorage.setItem(KEY, t) : localStorage.removeItem(KEY)) };

export class ApiError extends Error {}

export async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const t = token.get(), form = body instanceof FormData;
  const r = await fetch(API + "/api" + path, {
    method,
    headers: { ...(t ? { authorization: "Bearer " + t } : {}), ...(body !== undefined && !form ? { "content-type": "application/json" } : {}) },
    body: form ? body : body === undefined ? undefined : JSON.stringify(body),
  });
  const data = r.headers.get("content-type")?.includes("json") ? await r.json() : null;
  if (r.status === 401 && path !== "/auth/login" && path !== "/auth/password") {
    token.set(null);
    location.hash = "#/login";
  }
  if (!r.ok) {
    const m = data?.message;
    throw new ApiError(Array.isArray(m) ? m.join(" · ") : m || "Request failed (" + r.status + ")");
  }
  return data as T;
}

export async function upload(file: File) {
  const fd = new FormData();
  fd.append("file", file);
  return (await api<{ url: string }>("POST", "/uploads", fd)).url;
}
