import type { Metadata } from "next";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { PageIntro } from "../_components/PageIntro";
import { AccraClock } from "../_components/AccraClock";
import { profile } from "../_data/profile";
import { Composer } from "./Composer";

export const metadata: Metadata = { title: "Contact", description: "Get in touch about engineering roles, builds and collaborations, feedback on an idea, or Beagine." };

const pad = (n: number) => String(n).padStart(2, "0");
const openTo = [
  { title: "Engineering roles", copy: "Frontend, mobile or full-stack work on products with real users, especially teams that also care about the systems underneath.", subject: "An engineering role" },
  { title: "Builds & collaborations", copy: "Web and mobile products, from a loosely defined idea to something in production that someone has to maintain.", subject: "A build or collaboration" },
  { title: "Feedback on an idea", copy: "Founders weighing up whether something is technically feasible, what it would take to build, and where the gaps are.", subject: "Feedback on an idea" },
  { title: "Beagine", copy: "Skilled workers, vendors, partners and people who want to help coordinate real-world services in Ghana.", subject: "Beagine" },
];

export default function Contact() {
  const hasCv = existsSync(join(process.cwd(), "public", "cv.pdf"));
  const { email, links } = profile.contact;
  return <main className="route-page contact-page contact-v2">
    <PageIntro index="06" kicker="CONTACT / OPPORTUNITIES" title={<>LET&apos;S BUILD<br /><span>SOMETHING.</span></>} note="bring the problem." />

    <section className="ct-section">
      <header className="cs-head"><p className="mono">01 / OPEN TO</p><h2>Where I can <span>be useful.</span></h2></header>
      <div className="ct-open">{openTo.map((o, i) => <a key={o.title} href={`mailto:${email}?subject=${encodeURIComponent(o.subject)}`} className="ct-card">
        <span className="mono">{pad(i + 1)}</span><h3>{o.title}</h3><p>{o.copy}</p><span className="mono ct-card-cta">EMAIL ABOUT THIS ↗</span>
      </a>)}</div>
    </section>

    <section className="ct-section">
      <header className="cs-head"><p className="mono">02 / WRITE TO ME</p><h2>Start the email <span>here.</span></h2></header>
      <div className="ct-grid">
        <Composer email={email} />
        <aside className="ct-side">
          <div className="ct-block"><p className="mono">DIRECT</p><a className="ct-email" href={`mailto:${email}`}>{email}</a></div>
          <div className="ct-block"><p className="mono">ELSEWHERE</p><ul>{links.map(l => <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer"><span className="mono">{l.label}</span><b>{l.href.replace(/^https?:\/\/(www\.)?/, "")}</b>↗</a></li>)}</ul></div>
          <div className="ct-block"><p className="mono">WHERE &amp; WHEN</p><p className="ct-where">Accra, Ghana</p><AccraClock /><p className="ct-small">If it&apos;s late here, I&apos;ll reply in the morning.</p></div>
          {hasCv && <a className="btn" href="/cv.pdf" download>DOWNLOAD CV ↓</a>}
          <p className="ct-annot scribble">no forms. just email.</p>
        </aside>
      </div>
    </section>
  </main>;
}
