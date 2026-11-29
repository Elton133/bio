"use client";
// Disabled: not routed (see README.md).
import Link from "next/link";
import { Fragment, useState } from "react";
import { LAYERS, type StackSource, type StackTool } from "./stack-data";

type Sort = "LAYER" | "MOST USED" | "NEWEST";

export function StackMatrix({ sources, tools }: { sources: StackSource[]; tools: StackTool[] }) {
  const [sort, setSort] = useState<Sort>("LAYER");
  const [focus, setFocus] = useState<string | null>(null);
  const [hoverCol, setHoverCol] = useState<string | null>(null);
  const [hoverRow, setHoverRow] = useState<string | null>(null);

  const visible = focus ? tools.filter(t => t.uses.includes(focus)) : tools;
  const groups = sort === "LAYER"
    ? [...LAYERS, "OTHER" as const].map(layer => ({ label: layer, rows: visible.filter(t => t.layer === layer).sort((a, b) => b.uses.length - a.uses.length || a.name.localeCompare(b.name)) })).filter(g => g.rows.length)
    : [{ label: sort === "MOST USED" ? "BY NUMBER OF BUILDS" : "MOST RECENTLY ADOPTED FIRST", rows: [...visible].sort(sort === "MOST USED" ? (a, b) => b.uses.length - a.uses.length || a.first - b.first : (a, b) => b.first - a.first || b.uses.length - a.uses.length) }];

  const focused = sources.find(s => s.id === focus);
  const projectCount = sources.filter(s => s.kind === "PROJECT").length;
  const top = [...tools].sort((a, b) => b.uses.length - a.uses.length)[0];
  const latestYear = Math.max(...tools.map(t => t.first));
  const fresh = tools.filter(t => t.first === latestYear).sort((a, b) => b.uses.length - a.uses.length);
  const earliest = Math.min(...tools.map(t => t.first));
  const stayed = tools.filter(t => t.first === earliest && t.uses.some(u => sources.find(s => s.id === u)?.year === latestYear));

  return <section className="wiring">
    <div className="wiring-insights">
      <article><p className="mono">MOST WIRED</p><b>{top.name}</b><span>In {top.uses.length} of {sources.length} builds and roles. The one constant.</span></article>
      <article><p className="mono">NEW IN {latestYear}</p><b>{fresh.length} tools</b><span>{fresh.slice(0, 6).map(t => t.name).join(", ")}{fresh.length > 6 ? "…" : ""}</span></article>
      <article><p className="mono">STILL HERE SINCE {earliest}</p><b>{stayed.length ? stayed.map(t => t.name).slice(0, 3).join(" · ") : "—"}</b><span>Tools that earned a place early and kept it.</span></article>
      <article><p className="mono">THE WHOLE MAP</p><b>{tools.length} × {sources.length}</b><span>{tools.length} tools across {projectCount} projects and {sources.length - projectCount} roles, {tools.reduce((a, t) => a + t.uses.length, 0)} connections.</span></article>
    </div>
    <div className="wiring-controls">
      <div role="group" aria-label="Sort tools"><span className="mono">SORT</span>{(["LAYER", "MOST USED", "NEWEST"] as Sort[]).map(s => <button key={s} className={sort === s ? "on" : ""} aria-pressed={sort === s} onClick={() => setSort(s)}>{s}</button>)}</div>
      <p className="mono">{focused ? <>SHOWING THE STACK OF <b>{focused.name}</b> · <button className="wiring-clear" onClick={() => setFocus(null)}>SHOW EVERYTHING ✕</button></> : "CLICK A COLUMN TO ISOLATE ONE BUILD"}</p>
    </div>
    <div className="wiring-scroll">
      <table className={`wiring-table${focus ? " is-focused" : ""}`} onMouseLeave={() => { setHoverCol(null); setHoverRow(null); }}>
        <thead><tr>
          <th className="wt-tool mono">TOOL</th>
          {sources.map(s => <th key={s.id} className={`wt-col${hoverCol === s.id ? " is-hover" : ""}${focus === s.id ? " is-focus" : ""}`} style={{ "--c": s.accent ?? "var(--accent)" } as React.CSSProperties} onMouseEnter={() => setHoverCol(s.id)}>
            <button onClick={() => setFocus(focus === s.id ? null : s.id)} aria-pressed={focus === s.id} title={`${s.name} · ${s.year}`}><span className="mono">{s.kind === "ROLE" ? "ROLE" : s.year}</span><b>{s.short}</b></button>
          </th>)}
          <th className="wt-count mono">BUILDS</th><th className="wt-first mono">SINCE</th>
        </tr></thead>
        <tbody>{groups.map(g => <Fragment key={g.label}>
          <tr className="wt-group"><td colSpan={sources.length + 3} className="mono">{g.label} <span>· {g.rows.length}</span></td></tr>
          {g.rows.map(t => <tr key={t.name} className={hoverRow === t.name ? "is-hover" : undefined} onMouseEnter={() => setHoverRow(t.name)}>
            <th scope="row" className="wt-tool">{t.name}</th>
            {sources.map(s => <td key={s.id} className={`wt-cell${hoverCol === s.id ? " col-hover" : ""}`} onMouseEnter={() => setHoverCol(s.id)}>
              {t.uses.includes(s.id) ? <i style={{ "--c": s.accent ?? "var(--accent)" } as React.CSSProperties} aria-label={`${t.name} used in ${s.name}`} /> : <span aria-hidden />}
            </td>)}
            <td className="wt-count"><span className="wt-bar"><em style={{ width: `${t.uses.length / sources.length * 100}%` }} /></span><b className="mono">{t.uses.length}</b></td>
            <td className="wt-first mono">{t.first}</td>
          </tr>)}
        </Fragment>)}</tbody>
      </table>
    </div>
    {focused?.href && <p className="wiring-open mono"><Link href={focused.href}>OPEN THE {focused.name} CASE STUDY ↗</Link></p>}
    <p className="wiring-foot mono">GENERATED FROM EACH PROJECT&apos;S STACK.</p>
  </section>;
}
