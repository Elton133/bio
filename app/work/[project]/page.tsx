import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowLeft01Icon, ArrowRight01Icon } from "@hugeicons/core-free-icons";
import { projects } from "../../_data/site";
import { caseExtras } from "../../_data/case-extras";
import { systems } from "../../_data/systems";
import { ProjectMedia } from "../../_components/ProjectMedia";
import { SystemDiagram } from "../../_components/SystemDiagram";
import { getSubstackPosts } from "../../_lib/feeds";

export const revalidate = 3600;

export async function generateMetadata({ params }: { params: Promise<{ project: string }> }): Promise<Metadata> {
  const { project: slug } = await params;
  const p = projects.find(x => x.slug === slug);
  if (!p) return {};
  const title = p.name.split(" ").map(w => w.length <= 4 ? w : w[0] + w.slice(1).toLowerCase()).join(" ");
  return { title, description: p.summary, openGraph: { title, description: p.summary } };
}
export function generateStaticParams() { return projects.map(project => ({ project: project.slug })); }

const withMedia = ["beagine", "speakup", "sabary"];

export default async function ProjectPage({ params }: { params: Promise<{ project: string }> }) {
  const { project: slug } = await params;
  const p = projects.find(x => x.slug === slug);
  if (!p) notFound();
  const extras = caseExtras[p.slug];
  const sys = systems[p.slug] ?? {};
  const related = extras?.writing ? (await getSubstackPosts()).filter(post => extras.writing!.some(w => post.title.toLowerCase().includes(w))) : [];
  const next = projects[(projects.indexOf(p) + 1) % projects.length];

  // Sections appear only when there is content for them; numbering follows.
  const sections = [
    { id: "problem", label: "PROBLEM", show: true },
    { id: "constraints", label: "CONSTRAINTS", show: !!sys.constraints?.length },
    { id: "system", label: "SYSTEM", show: !!sys.map },
    { id: "decisions", label: "DECISIONS", show: !!sys.decisions?.length },
    { id: "features", label: "FEATURES", show: p.features.length > 0 },
    { id: "outcome", label: "OUTCOME", show: true },
    { id: "stack", label: "STACK", show: true },
  ].filter(s => s.show);
  const no = (id: string) => String(sections.findIndex(s => s.id === id) + 1).padStart(2, "0");

  return <main className="case-page" style={{ "--project": p.accent, "--project-surface": p.surface, "--project-ink": p.ink } as React.CSSProperties}>
    <section className="case-hero"><div className="case-nav mono"><Link href="/work"><HugeiconsIcon icon={ArrowLeft01Icon} size={15} /> ALL WORK</Link><span>{p.id} / {p.year}</span></div><p className="mono">{p.type}</p><h1 className={p.name.length > 12 ? "is-long" : undefined}>{p.name}</h1><h2>{p.statement}</h2><div className="case-meta mono"><span>ROLE<br /><b>{p.role}</b></span><span>YEAR<br /><b>{p.year}</b></span><span>LOCATION<br /><b>GHANA</b></span></div></section>

    {withMedia.includes(p.slug) && <section className="case-visual has-media"><div className="case-media-frame"><ProjectMedia slug={p.slug} name={p.name} priority /><span className="mono">LIVE PRODUCT CAPTURE / {p.name}</span></div><div className="case-grid" /></section>}

    <nav className="cs-toc mono" aria-label="Case study sections">{sections.map(s => <a key={s.id} href={`#${s.id}`}>{no(s.id)} {s.label}</a>)}</nav>

    <section className="cs-section" id="problem">
      <header className="cs-head"><p className="mono">{no("problem")} / PROBLEM</p><h2>The problem <span>worth solving.</span></h2></header>
      <div className="cs-body"><div className="cs-prose"><p>{p.summary}</p><p>{p.problem}</p><p>{p.process}</p></div>{sys.problemNote && <p className="cs-annot scribble">{sys.problemNote}</p>}</div>
    </section>

    {sys.constraints && <section className="cs-section" id="constraints">
      <header className="cs-head"><p className="mono">{no("constraints")} / CONSTRAINTS</p><h2>What the real world <span>insisted on.</span></h2></header>
      <div className="cs-body"><div className="cs-cards">{sys.constraints.map((c, i) => <article key={c.title} className="cs-card"><span className="mono">{String(i + 1).padStart(2, "0")}</span><h3>{c.title}</h3><p>{c.copy}</p></article>)}</div></div>
    </section>}

    {sys.map && <section className="cs-section" id="system">
      <header className="cs-head"><p className="mono">{no("system")} / SYSTEM</p><h2>How it fits <span>together.</span></h2></header>
      <div className="cs-body">
        <div className="cs-map"><SystemDiagram map={sys.map} slug={p.slug} title={p.name} /></div>
        <div className="cs-map-caption"><p>{sys.map.caption}</p>{sys.map.note && <span className="scribble">{sys.map.note}</span>}</div>
      </div>
    </section>}

    {sys.decisions && <section className="cs-section" id="decisions">
      <header className="cs-head"><p className="mono">{no("decisions")} / DECISIONS</p><h2>The calls <span>that shaped it.</span></h2></header>
      <div className="cs-body"><ol className="cs-decisions">{sys.decisions.map((d, i) => <li key={d.title}><span className="mono">D.{String(i + 1).padStart(2, "0")}</span><h3>{d.title}</h3><p>{d.copy}</p></li>)}</ol></div>
    </section>}

    <section className="cs-section" id="features">
      <header className="cs-head"><p className="mono">{no("features")} / FEATURES</p><h2>What it <span>actually does.</span></h2></header>
      <div className="cs-body"><div className="cs-features">{p.features.map((f, i) => <div key={f}><span className="mono">{p.id}.{i + 1}</span><h3>{f}</h3>{extras?.featureCopy[i] && <p>{extras.featureCopy[i]}</p>}</div>)}</div></div>
    </section>

    <section className="cs-section" id="outcome">
      <header className="cs-head"><p className="mono">{no("outcome")} / OUTCOME</p><h2>Where it <span>stands.</span></h2></header>
      <div className="cs-body"><div className="cs-outcome"><p>{p.status}</p>{extras && <div className="cs-stats">{extras.highlights.map(h => <div key={h.label}><b>{h.value}</b><span>{h.label}</span></div>)}</div>}</div></div>
    </section>

    <section className="cs-section" id="stack">
      <header className="cs-head"><p className="mono">{no("stack")} / STACK</p><h2>Built <span>with.</span></h2></header>
      <div className="cs-body"><div className="cs-stack">{p.tech.length ? p.tech.map(x => <span key={x}>{x}</span>) : <span>Implementation details are intentionally not published.</span>}</div></div>
    </section>

    {related.length > 0 && <section className="case-writing"><p className="mono">RELATED WRITING</p>{related.map(post => <a key={post.url} href={post.url} target="_blank" rel="noreferrer"><span className="mono">{post.date} · SUBSTACK</span><strong>{post.title}</strong><HugeiconsIcon icon={ArrowRight01Icon} size={22} /></a>)}</section>}
    <Link className="next-project" href={`/work/${next.slug}`}><span className="mono">NEXT PROJECT</span><strong>{next.name}</strong><HugeiconsIcon icon={ArrowRight01Icon} size={42} /></Link>
  </main>;
}
