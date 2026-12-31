import type { Overlay } from "./overlay";

/** English and Arabic of one text. Texts are HTML-safe: what comes from the dashboard is escaped in data.ts. */
export type Pair = [string, string];

/** What a project says in Arabic. Anything missing falls back to the English field. */
export type CaseAr = {
  n: string; t: string; d: string; did: string; on: string; tm: string; q: string; a: string;
  f: [string, string][];
  r: [string, string][];
  k?: string;
};

export type Case = {
  /** slug: /work/<s> */
  s: string;
  /** name, type, year, colour, a shape of the earlier design, not drawn any more */
  n: string; t: string; y: number; c: string; sh: string;
  /** description, what we did, runs on, built in, the problem, the solution */
  d: string; did: string; on: string; tm: string; q: string; a: string;
  /** features: title, text, picture ("" for none) */
  f: [string, string, string][];
  /** results: number, label */
  r: [string, string][];
  /** built with, comma separated */
  k: string;
  /** a shorter description for the archive */
  ds?: Pair;
  /** main picture, second picture, 1 when they are wide screens. A picture is a name in /public/img, or one the dashboard added (SiteData.img) */
  v?: [string, string, number];
  /** kinds of work, when they were changed in the dashboard (see TG in parts.ts) */
  tg?: string;
  /** which features and results of the dashboard these are, when some are hidden */
  fk?: number[];
  rk?: number[];
  /** added in the dashboard */
  added?: boolean;
  ar: CaseAr;
};

export type Service = {
  /** slug: /services/<s> */
  s: string;
  c: string; sh: string;
  /** projects that prove it */
  p: string[];
  /** name, short text, promise */
  n: Pair; d: Pair; h: Pair;
  /** what you get: title, text */
  g: [Pair, Pair][];
  /** you need this when */
  w: Pair[];
  gk?: number[];
  wk?: number[];
};

export type SiteData = {
  /** what the dashboard changed */
  o: Overlay;
  /** the page is open inside the dashboard: texts keep their keys */
  keep: boolean;
  /** requests go to the dashboard's inbox. Without the API they open an email */
  inbox: boolean;
  /** the assistant may ask Claude (app/api/assistant) */
  ai: boolean;
  /** in order, without the hidden ones */
  cases: Case[];
  services: Service[];
  /** the enlarged detail of a wide screen: x, y, width, height inside a picture of width × height */
  lens: Record<string, number[]>;
  /** pictures replaced or added in the dashboard: name → address */
  img: Record<string, string>;
  /** words of the project page and the service page */
  words: { case: { en: string[]; ar: string[] }; serv: { en: string[]; ar: string[] } };
  /** projects on the home page, four at most */
  cards: string[];
  /** what the assistant knows beyond the page: question, answer */
  know: [Pair, Pair][];
  email: string;
  /** "" when removed */
  linkedin: string;
  facebook: string;
  instagram: string;
  tiktok: string;
  /** digits only */
  whatsapp: string;
};

export type View =
  | { k: "home" }
  | { k: "proj" }
  | { k: "case"; s: string }
  | { k: "serv"; s: string };
