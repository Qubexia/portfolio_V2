import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { api, ApiError, token, type Project, type SiteData } from "./api";
import { Area, Images, List, Num, Tags, Text } from "./fields";

/* ---------- routing: #/site, #/projects, #/projects/new, #/projects/12, #/account, #/login ---------- */
function useHash() {
  const [h, setH] = useState(location.hash.slice(1) || "/projects");
  useEffect(() => {
    const on = () => setH(location.hash.slice(1) || "/projects");
    addEventListener("hashchange", on);
    return () => removeEventListener("hashchange", on);
  }, []);
  return h;
}
const go = (path: string) => { location.hash = "#" + path; };

/* ---------- save state shared by both editors ---------- */
function useSaver() {
  const [state, setState] = useState<{ kind: "idle" | "busy" | "ok" | "err"; msg?: string }>({ kind: "idle" });
  const run = async (fn: () => Promise<void>, ok = "Saved. The site updates on its next visit.") => {
    setState({ kind: "busy" });
    try { await fn(); setState({ kind: "ok", msg: ok }); }
    catch (e) { setState({ kind: "err", msg: e instanceof ApiError ? e.message : "Network error: is the API running?" }); }
  };
  const note = state.kind === "ok" || state.kind === "err" ? <p className={state.kind === "ok" ? "ok" : "error"} role="status">{state.msg}</p> : null;
  return { busy: state.kind === "busy", run, note };
}

function Shell({ children, path, onLogout }: { children: ReactNode; path: string; onLogout: () => void }) {
  const link = (to: string, label: string) => <a href={"#" + to} aria-current={path === to || (to !== "/site" && path.startsWith(to)) ? "page" : undefined}>{label}</a>;
  return (
    <div className="shell">
      <aside>
        <div className="logo">BLACKCODE<span>dashboard</span></div>
        <nav>
          {link("/projects", "Projects")}
          {link("/site", "Site content")}
          {link("/account", "Account")}
        </nav>
        <button className="ghost on-ink" onClick={onLogout}>Sign out</button>
      </aside>
      <main>{children}</main>
    </div>
  );
}

/* ---------- login ---------- */
function Login({ onIn }: { onIn: () => void }) {
  const [email, setEmail] = useState(""), [password, setPassword] = useState(""), [err, setErr] = useState(""), [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setBusy(true); setErr("");
    try { token.set((await api<{ token: string }>("POST", "/auth/login", { email, password })).token); onIn(); }
    catch (e) { setErr(e instanceof ApiError ? e.message : "Cannot reach the API"); }
    finally { setBusy(false); }
  };
  return (
    <div className="login">
      <form onSubmit={submit} className="card">
        <div className="logo">BLACKCODE<span>dashboard</span></div>
        <Text label="Email" type="email" required value={email} onChange={setEmail} wide />
        <Text label="Password" type="password" required value={password} onChange={setPassword} wide />
        {err && <p className="error" role="alert">{err}</p>}
        <button disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
      </form>
    </div>
  );
}

/* ---------- site content ---------- */
function SitePage() {
  const [s, setS] = useState<SiteData | null>(null), [err, setErr] = useState("");
  const { busy, run, note } = useSaver();
  useEffect(() => { api<SiteData>("GET", "/site").then(setS, (e) => setErr(e.message)); }, []);
  if (err) return <p className="error">{err}</p>;
  if (!s) return <p className="muted">Loading…</p>;
  const f = <K extends keyof SiteData>(k: K) => ({ value: s[k], onChange: (v: SiteData[K]) => setS({ ...s, [k]: v }) });
  const save = (e: FormEvent) => { e.preventDefault(); run(async () => setS(await api<SiteData>("PUT", "/site", s))); };
  return (
    <form onSubmit={save}>
      <header className="bar"><h1>Site content</h1><div className="row">{note}<button disabled={busy}>{busy ? "Saving…" : "Save"}</button></div></header>
      <section className="card grid">
        <h2 className="wide">Brand & contact</h2>
        <Text label="Brand" {...f("brand")} />
        <Text label="Short mark" {...f("short")} maxLength={6} />
        <Text label="Tagline" {...f("tagline")} wide />
        <Area label="Sub line" {...f("subline")} rows={2} />
        <Text label="Email" type="email" {...f("email")} />
        <Text label="Location" {...f("location")} />
      </section>
      <List label="Stats" {...f("stats")} blank={{ value: 0, suffix: "", label: "" }} cols={[{ key: "value", label: "Number", type: "number" }, { key: "suffix", label: "Suffix", hint: "+ or %" }, { key: "label", label: "Label" }]} />
      <List label="Founders" {...f("founders")} blank={{ name: "", role: "", bio: "", skills: [] }} cols={[{ key: "name", label: "Name" }, { key: "role", label: "Role" }, { key: "bio", label: "Bio", type: "area" }, { key: "skills", label: "Skills", type: "tags" }]} />
      <List label="Services" {...f("services")} blank={{ title: "", desc: "", icon: "web" }} cols={[{ key: "title", label: "Title" }, { key: "icon", label: "Icon", hint: "web · mobile · system · design · api · cloud" }, { key: "desc", label: "Description", type: "area" }]} />
      <List label="Method steps" {...f("process")} blank={{ step: "", title: "", desc: "" }} cols={[{ key: "step", label: "Number", hint: "01, 02…" }, { key: "title", label: "Title" }, { key: "desc", label: "Description", type: "area" }]} />
      <section className="card"><Tags label="Stack" {...f("stack")} wide /></section>
      <List label="Testimonials" {...f("testimonials")} blank={{ quote: "", name: "", company: "" }} cols={[{ key: "name", label: "Name" }, { key: "company", label: "Company" }, { key: "quote", label: "Quote", type: "area" }]} />
      <List label="Social links" {...f("socials")} blank={{ name: "", url: "" }} cols={[{ key: "name", label: "Name" }, { key: "url", label: "URL" }]} />
    </form>
  );
}

/* ---------- projects ---------- */
function ProjectsPage() {
  const [list, setList] = useState<Project[] | null>(null), [err, setErr] = useState("");
  const { busy, run, note } = useSaver();
  const load = () => api<Project[]>("GET", "/projects").then(setList, (e) => setErr(e.message));
  useEffect(() => { load(); }, []);
  if (err) return <p className="error">{err}</p>;
  if (!list) return <p className="muted">Loading…</p>;
  const move = (i: number, d: number) => {
    const b = list.slice(), j = i + d;
    [b[i], b[j]] = [b[j], b[i]];
    setList(b);
    run(() => api("PUT", "/projects/order", { ids: b.map((p) => p.id) }), "Order saved.");
  };
  return (
    <>
      <header className="bar"><h1>Projects <span className="muted">{list.length}</span></h1><div className="row">{note}<a className="button" href="#/projects/new">+ New project</a></div></header>
      <ol className="projects">
        {list.map((p, i) => (
          <li key={p.id} className="card">
            <span className="dot" style={{ background: p.color }} />
            <a href={"#/projects/" + p.id} className="title">{p.title}<small>{p.category} · {p.year}</small></a>
            {!p.published && <span className="badge">Draft</span>}
            <div className="row-tools">
              <button type="button" className="icon" disabled={busy || i === 0} aria-label={"Move " + p.title + " up"} onClick={() => move(i, -1)}>↑</button>
              <button type="button" className="icon" disabled={busy || i === list.length - 1} aria-label={"Move " + p.title + " down"} onClick={() => move(i, 1)}>↓</button>
            </div>
          </li>
        ))}
      </ol>
    </>
  );
}

const BLANK: Project = { slug: "", published: false, title: "", category: "", kind: "web", year: new Date().getFullYear(), color: "#e3262b", tags: [], desc: "", client: "", role: "", duration: "", platforms: "", challenge: "", solution: "", features: [], results: [], quote: null, links: null, shots: [], cover: [] };

function ProjectPage({ id }: { id: string }) {
  const isNew = id === "new";
  const [p, setP] = useState<Project | null>(isNew ? BLANK : null), [err, setErr] = useState("");
  const { busy, run, note } = useSaver();
  useEffect(() => { if (!isNew) api<Project>("GET", "/projects/" + id).then(setP, (e) => setErr(e.message)); }, [id, isNew]);
  if (err) return <p className="error">{err}</p>;
  if (!p) return <p className="muted">Loading…</p>;
  const f = <K extends keyof Project>(k: K) => ({ value: p[k], onChange: (v: Project[K]) => setP({ ...p, [k]: v }) });
  const save = (e: FormEvent) => {
    e.preventDefault();
    run(async () => {
      const { id: pid, ...body } = p;
      // only the fields the API accepts
      const clean = Object.fromEntries(Object.entries(body).filter(([k]) => k in BLANK));
      const saved = await api<Project>(isNew ? "POST" : "PUT", isNew ? "/projects" : "/projects/" + pid, clean);
      setP(saved);
      if (isNew) go("/projects/" + saved.id);
    });
  };
  const remove = () => {
    if (!confirm(`Delete "${p.title}"? This cannot be undone.`)) return;
    run(async () => { await api("DELETE", "/projects/" + p.id); go("/projects"); }, "Deleted.");
  };
  const quote = p.quote ?? { text: "", name: "" }, links = p.links ?? {};
  return (
    <form onSubmit={save}>
      <header className="bar">
        <h1><a href="#/projects" className="muted">Projects /</a> {isNew ? "New project" : p.title}</h1>
        <div className="row">
          {note}
          {!isNew && <button type="button" className="ghost danger" onClick={remove} disabled={busy}>Delete</button>}
          <button disabled={busy}>{busy ? "Saving…" : "Save"}</button>
        </div>
      </header>
      <section className="card grid">
        <h2 className="wide">Basics</h2>
        <Text label="Title" required {...f("title")} />
        <Text label="Slug" required pattern="[a-z0-9]+(-[a-z0-9]+)*" hint="Page address: /work/<slug>. Lowercase letters, digits, dashes." {...f("slug")} />
        <Text label="Category" {...f("category")} />
        <Num label="Year" {...f("year")} />
        <div className="field">
          <label htmlFor="kind">Kind</label>
          <select id="kind" value={p.kind} onChange={(e) => setP({ ...p, kind: e.target.value as Project["kind"] })}>
            <option value="web">Web (desktop mock-up)</option>
            <option value="mobile">Mobile (phone mock-up)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="color">Colour</label>
          <div className="row"><input id="color" type="color" value={p.color} onChange={(e) => setP({ ...p, color: e.target.value })} /><code>{p.color}</code></div>
        </div>
        <label className="check wide"><input type="checkbox" checked={p.published} onChange={(e) => setP({ ...p, published: e.target.checked })} /> Published on the site</label>
        <Tags label="Tags" {...f("tags")} wide />
        <Area label="Short description" {...f("desc")} rows={2} />
      </section>
      <section className="card grid">
        <h2 className="wide">Case study</h2>
        <Text label="Client" {...f("client")} />
        <Text label="Our role" {...f("role")} />
        <Text label="Duration" {...f("duration")} />
        <Text label="Platforms" {...f("platforms")} />
        <Area label="The challenge" {...f("challenge")} rows={5} />
        <Area label="Our approach" {...f("solution")} rows={5} />
      </section>
      <List label="Features" {...f("features")} blank={{ title: "", desc: "" }} cols={[{ key: "title", label: "Title" }, { key: "desc", label: "Description", type: "area" }]} />
      <List label="Results" {...f("results")} blank={{ value: 0, suffix: "", label: "" }} cols={[{ key: "value", label: "Number", type: "number" }, { key: "suffix", label: "Suffix" }, { key: "label", label: "Label" }]} />
      <Images label="Screenshots" {...f("shots")} hint="Image 0 is the cover and the home thumbnail; 1–3 are the three screens. With a cover set below, 0–2 are the screens." />
      <Images label="Cover plate (optional)" {...f("cover")} hint="For mobile apps: up to three phone shots shown side by side on the cover." />
      <section className="card grid">
        <h2 className="wide">Client quote & links</h2>
        <Area label="Quote" value={quote.text} onChange={(text) => setP({ ...p, quote: text || quote.name ? { ...quote, text } : null })} rows={3} hint="Leave empty to hide the quote." />
        <Text label="Quoted person" value={quote.name} onChange={(name) => setP({ ...p, quote: name || quote.text ? { ...quote, name } : null })} />
        <Text label="Live site URL" value={links.live ?? ""} onChange={(live) => setP({ ...p, links: { ...links, live } })} />
        <Text label="App store URL" value={links.store ?? ""} onChange={(store) => setP({ ...p, links: { ...links, store } })} />
      </section>
    </form>
  );
}

/* ---------- account ---------- */
function AccountPage() {
  const [me, setMe] = useState(""), [current, setCurrent] = useState(""), [next, setNext] = useState("");
  const { busy, run, note } = useSaver();
  useEffect(() => { api<{ email: string }>("GET", "/auth/me").then((m) => setMe(m.email), () => {}); }, []);
  const save = (e: FormEvent) => { e.preventDefault(); run(async () => { await api("PUT", "/auth/password", { current, next }); setCurrent(""); setNext(""); }, "Password changed."); };
  return (
    <form onSubmit={save}>
      <header className="bar"><h1>Account</h1></header>
      <section className="card grid narrow">
        <p className="wide muted">Signed in as <b>{me}</b></p>
        <Text label="Current password" type="password" required value={current} onChange={setCurrent} wide />
        <Text label="New password" type="password" required value={next} onChange={setNext} hint="At least 10 characters." wide />
        <div className="wide row">{note}<button disabled={busy || next.length < 10}>Change password</button></div>
      </section>
    </form>
  );
}

export default function App() {
  const path = useHash();
  const [authed, setAuthed] = useState(!!token.get());
  if (!authed || path === "/login") return <Login onIn={() => { setAuthed(true); go("/projects"); }} />;
  const logout = () => { token.set(null); setAuthed(false); };
  const m = path.match(/^\/projects\/(new|\d+)$/);
  return (
    <Shell path={path} onLogout={logout}>
      {m ? <ProjectPage key={m[1]} id={m[1]} /> : path === "/site" ? <SitePage /> : path === "/account" ? <AccountPage /> : <ProjectsPage />}
    </Shell>
  );
}
