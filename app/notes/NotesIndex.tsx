"use client";
import Link from "next/link";
import { useState } from "react";

export type NoteEntry = { key: string; title: string; date: string; summary: string; meta: string; topic: string; kind: "NOTE" | "BUILD LOG" | "POST"; href: string; external: boolean };
const KINDS = [{ id: null, label: "Everything" }, { id: "NOTE", label: "Notes" }, { id: "BUILD LOG", label: "Build logs" }, { id: "POST", label: "Posts" }] as const;

function Entry({ n, children, className }: { n: NoteEntry; children: React.ReactNode; className: string }) {
  return n.external
    ? <a href={n.href} target="_blank" rel="noreferrer" className={className} data-cursor="READ ↗">{children}</a>
    : <Link href={n.href} className={className} data-cursor="READ ↗">{children}</Link>;
}

export function NotesIndex({ entries }: { entries: NoteEntry[] }) {
  const [kind, setKind] = useState<NoteEntry["kind"] | null>(null);
  const [q, setQ] = useState("");
  const kinds = KINDS.filter(k => !k.id || entries.some(e => e.kind === k.id));
  const list = entries.filter(e => (!kind || e.kind === kind) && (!q || `${e.title} ${e.summary}`.toLowerCase().includes(q.toLowerCase())));
  const [featured, ...rest] = list;
  const years = [...new Set(rest.map(e => e.date.slice(0, 4)))];

  return <section className="nt">
    <div className="nt-controls">
      <div role="group" aria-label="Filter writing">{kinds.map(k => <button key={k.label} className={kind === k.id ? "on" : ""} aria-pressed={kind === k.id} onClick={() => setKind(k.id)}>{k.label}<span className="mono">{k.id ? entries.filter(e => e.kind === k.id).length : entries.length}</span></button>)}</div>
      <label className="nt-search"><span className="mono">SEARCH</span><input value={q} onChange={e => setQ(e.target.value)} placeholder="caching, marketplace, database…" /></label>
    </div>

    {!featured && <p className="nt-empty mono">NOTHING MATCHES “{q}”. TRY A DIFFERENT WORD.</p>}
    {featured && <Entry n={featured} className="nt-featured">
      <p className="mono"><span>LATEST · {featured.kind}</span><span>{featured.date} · {featured.meta}</span></p>
      <h2>{featured.title}</h2>
      {featured.summary && <p className="nt-featured-lead">{featured.summary}</p>}
      <span className="mono nt-read">{featured.external ? "READ ON SUBSTACK ↗" : "READ THE NOTE →"}</span>
    </Entry>}

    {years.map(y => <div key={y} className="nt-year">
      <h3 className="nt-year-label">{y}</h3>
      <ol>{rest.filter(e => e.date.startsWith(y)).map(e => <li key={e.key}><Entry n={e} className="nt-row">
        <span className="mono nt-date">{e.date.slice(5).replace(".", " / ")}</span>
        <span className="mono nt-kind">{e.kind}</span>
        <span className="nt-title"><b>{e.title}</b>{e.summary && <small>{e.summary}</small>}</span>
        <span className="mono nt-meta">{e.meta}</span>
      </Entry></li>)}</ol>
    </div>)}
  </section>;
}
