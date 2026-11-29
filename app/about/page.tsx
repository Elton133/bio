import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import Link from "next/link";
import { PageIntro } from "../_components/PageIntro";
import { Timeline } from "./Timeline";
import { profile, about } from "../_data/profile";

export const metadata: Metadata = { title: "About", description: "Elton John Morden: Ghanaian software engineer, founder of Beagine and product builder working across web, mobile, backend, cloud and AI-enabled systems." };

const pad = (n: number) => String(n).padStart(2, "0");

export default function About() {
  // Only offer the CV once the file is actually in /public.
  const hasCv = existsSync(join(process.cwd(), "public", "cv.pdf"));
  return <main className="route-page about-page about-v2">
    <PageIntro index="03" kicker="ABOUT / EVOLUTION" title={<>I DIDN&apos;T<br /><span>START HERE.</span></>} note="the path kept getting wider." />

    <section className="ab-section ab-bio">
      <header className="cs-head"><p className="mono">01 / IN SHORT</p><h2>Engineer. Founder. <span>Product builder.</span></h2></header>
      <div className="ab-bio-grid">
        <div className="ab-prose">{about.bio.map((p, i) => <p key={i}>{p}</p>)}
          <div className="ab-actions">{hasCv && <a className="btn btn--solid" href="/cv.pdf" download>DOWNLOAD CV ↓</a>}<Link className="btn" href="/contact">GET IN TOUCH ↗</Link></div>
        </div>
        <dl className="ab-facts">{profile.facts.map(f => <div key={f.label}><dt className="mono">{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </div>
    </section>

    <section className="ab-section">
      <header className="cs-head"><p className="mono">02 / THE WHOLE JOURNEY</p><h2>Where I like <span>to be involved.</span></h2></header>
      <p className="ab-annot scribble">all of it, honestly.</p>
      <ol className="ab-journey">{about.journey.map((j, i) => <li key={j.step}><span className="mono">{pad(i + 1)}</span><b>{j.step}</b><p>{j.copy}</p></li>)}</ol>
    </section>

    <Timeline />

    <section className="ab-section">
      <header className="cs-head"><p className="mono">04 / BEFORE I BUILD</p><h2>The questions <span>I ask first.</span></h2></header>
      <div className="ab-split">
        <p className="ab-split-lead">I don&apos;t build things just because the technology is interesting. Before a line of code, I want to know whether the thing deserves to exist, and what it takes to keep it alive.</p>
        <ol className="ab-questions">{about.questions.map((q, i) => <li key={q}><span className="mono">Q.{pad(i + 1)}</span>{q}</li>)}</ol>
      </div>
    </section>

    <section className="ab-section">
      <header className="cs-head"><p className="mono">05 / VALUES</p><h2>What I <span>hold to.</span></h2></header>
      <div className="ab-values">{profile.principles.map((p, i) => <article key={p.title}><span className="mono">{pad(i + 1)}</span><h3>{p.title}</h3><p>{p.copy}</p></article>)}</div>
    </section>

    <section className="ab-section">
      <header className="cs-head"><p className="mono">06 / RECOGNITION</p><h2>On <span>paper.</span></h2></header>
      <div className="ab-recognition">
        <div><span className="mono">REGIONAL MARITIME UNIVERSITY · 2022—2026</span><b>BSc Information Technology</b></div>
        <div><span className="mono">ACADEMIC RECOGNITION</span><b>Best Graduating Student, Information Technology</b></div>
        <div><span className="mono">AMAZON WEB SERVICES · JULY 2025</span><b>AWS Certified Cloud Practitioner</b><small className="mono">VALID TO 2028 · VIA AWS RE/START</small></div>
      </div>
    </section>

    <section className="ab-section">
      <header className="cs-head"><p className="mono">07 / WHERE I&apos;M HEADING</p><h2>The next few years, <span>roughly.</span></h2></header>
      <ol className="ab-heading">{about.heading.map((h, i) => <li key={h}><span className="mono">{pad(i + 1)}</span>{h}</li>)}</ol>
    </section>

    <section className="ab-section ab-beyond">
      <header className="cs-head"><p className="mono">08 / BEYOND THE BUILD</p><h2>Code is central. <span>Not everything.</span></h2></header>
      <div className="ab-beyond-grid">
        <div className="ab-interests">{about.interests.map(x => <span key={x}>{x}</span>)}</div>
        <div className="ab-trumpet">
          <div className="sound-wave">{Array.from({ length: 28 }).map((_, i) => <i style={{ height: `${18 + (i * 17) % 74}%` }} key={i} />)}</div>
          <p><b>Trumpet.</b> I read music and keep working on tone, articulation, high notes and speed.</p>
          <p className="scribble">music keeps the other half awake.</p>
        </div>
      </div>
    </section>
  </main>;
}
