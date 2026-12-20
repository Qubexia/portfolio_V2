import { useId, useRef, useState, type ReactNode } from "react";
import { imgUrl, upload } from "./api";

export function Field({ label, hint, children, wide }: { label: string; hint?: string; children: (id: string) => ReactNode; wide?: boolean }) {
  const id = useId();
  return (
    <div className={"field" + (wide ? " wide" : "")}>
      <label htmlFor={id}>{label}</label>
      {children(id)}
      {hint && <small>{hint}</small>}
    </div>
  );
}

type P<T> = { label: string; value: T; onChange: (v: T) => void; hint?: string; wide?: boolean };

export function Text({ label, value, onChange, hint, wide, ...rest }: P<string> & { type?: string; required?: boolean; pattern?: string; maxLength?: number }) {
  return <Field label={label} hint={hint} wide={wide}>{(id) => <input id={id} value={value ?? ""} onChange={(e) => onChange(e.target.value)} {...rest} />}</Field>;
}

export function Area({ label, value, onChange, hint, rows = 4 }: P<string> & { rows?: number }) {
  return <Field label={label} hint={hint} wide>{(id) => <textarea id={id} rows={rows} value={value ?? ""} onChange={(e) => onChange(e.target.value)} />}</Field>;
}

export function Num({ label, value, onChange, hint }: P<number>) {
  return <Field label={label} hint={hint}>{(id) => <input id={id} type="number" step="any" value={Number.isFinite(value) ? value : ""} onChange={(e) => onChange(e.target.value === "" ? 0 : Number(e.target.value))} />}</Field>;
}

/** A list of short words, typed and confirmed with Enter or a comma. */
export function Tags({ label, value, onChange, hint, wide }: P<string[]>) {
  const [draft, setDraft] = useState("");
  const add = () => {
    const parts = draft.split(",").map((s) => s.trim()).filter((s) => s && !value.includes(s));
    if (parts.length) onChange([...value, ...parts]);
    setDraft("");
  };
  return (
    <Field label={label} hint={hint ?? "Press Enter to add"} wide={wide}>
      {(id) => (
        <div className="tags">
          {value.map((t, i) => (
            <span key={t + i} className="tag">
              {t}
              <button type="button" aria-label={"Remove " + t} onClick={() => onChange(value.filter((_, j) => j !== i))}>×</button>
            </span>
          ))}
          <input
            id={id}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === ",") { e.preventDefault(); add(); }
              else if (e.key === "Backspace" && !draft && value.length) onChange(value.slice(0, -1));
            }}
            onBlur={add}
          />
        </div>
      )}
    </Field>
  );
}

const move = <T,>(a: T[], i: number, d: number) => {
  const b = a.slice(), j = i + d;
  if (j < 0 || j >= b.length) return a;
  [b[i], b[j]] = [b[j], b[i]];
  return b;
};

function RowTools({ i, n, onMove, onRemove, what }: { i: number; n: number; onMove: (d: number) => void; onRemove: () => void; what: string }) {
  return (
    <div className="row-tools">
      <button type="button" className="icon" disabled={i === 0} aria-label={"Move " + what + " up"} onClick={() => onMove(-1)}>↑</button>
      <button type="button" className="icon" disabled={i === n - 1} aria-label={"Move " + what + " down"} onClick={() => onMove(1)}>↓</button>
      <button type="button" className="icon danger" aria-label={"Remove " + what} onClick={onRemove}>×</button>
    </div>
  );
}

export type Col = { key: string; label: string; type?: "text" | "area" | "number" | "tags"; hint?: string };

/** Repeating group of fields, e.g. founders or features. */
export function List<T extends Record<string, any>>({ label, value, onChange, cols, blank, hint }: P<T[]> & { cols: Col[]; blank: T }) {
  const set = (i: number, k: string, v: unknown) => onChange(value.map((it, j) => (j === i ? { ...it, [k]: v } : it)));
  return (
    <fieldset className="list">
      <legend>{label}</legend>
      {hint && <p className="muted">{hint}</p>}
      {value.map((it, i) => (
        <div className="item" key={i}>
          <span className="n">{String(i + 1).padStart(2, "0")}</span>
          <div className="grid">
            {cols.map((c) =>
              c.type === "area" ? <Area key={c.key} label={c.label} hint={c.hint} value={it[c.key]} onChange={(v) => set(i, c.key, v)} rows={3} />
              : c.type === "number" ? <Num key={c.key} label={c.label} hint={c.hint} value={it[c.key]} onChange={(v) => set(i, c.key, v)} />
              : c.type === "tags" ? <Tags key={c.key} label={c.label} hint={c.hint} value={it[c.key] ?? []} onChange={(v) => set(i, c.key, v)} wide />
              : <Text key={c.key} label={c.label} hint={c.hint} value={it[c.key]} onChange={(v) => set(i, c.key, v)} />,
            )}
          </div>
          <RowTools i={i} n={value.length} what={label + " " + (i + 1)} onMove={(d) => onChange(move(value, i, d))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
        </div>
      ))}
      <button type="button" className="ghost" onClick={() => onChange([...value, { ...blank }])}>+ Add</button>
    </fieldset>
  );
}

/** Ordered image list: upload, paste a URL, reorder, remove. */
export function Images({ label, value, onChange, hint }: P<string[]>) {
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  const pick = async (files: FileList | null) => {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try {
      const urls: string[] = [];
      for (const f of Array.from(files)) urls.push(await upload(f));
      onChange([...value, ...urls]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
      if (file.current) file.current.value = "";
    }
  };
  return (
    <fieldset className="list">
      <legend>{label}</legend>
      {hint && <p className="muted">{hint}</p>}
      <div className="shots">
        {value.map((src, i) => (
          <figure key={src + i} className="shot">
            <span className="n">{i}</span>
            <img src={imgUrl(src)} alt="" loading="lazy" />
            <figcaption title={src}>{src.split("/").pop()}</figcaption>
            <RowTools i={i} n={value.length} what={"image " + i} onMove={(d) => onChange(move(value, i, d))} onRemove={() => onChange(value.filter((_, j) => j !== i))} />
          </figure>
        ))}
      </div>
      <div className="row">
        <button type="button" className="ghost" disabled={busy} onClick={() => file.current?.click()}>{busy ? "Uploading…" : "+ Upload images"}</button>
        <button type="button" className="ghost" onClick={() => { const u = prompt("Image URL or site path (/work/...)"); if (u?.trim()) onChange([...value, u.trim()]); }}>+ Add by URL</button>
        <input ref={file} type="file" accept="image/jpeg,image/png,image/webp,image/avif,image/gif" multiple hidden onChange={(e) => pick(e.target.files)} />
      </div>
      {err && <p className="error" role="alert">{err}</p>}
    </fieldset>
  );
}
