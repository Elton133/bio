import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { projects, notes } from "./_data/site";
import { experience } from "./_data/experience";
import { getGitHubStats, getSubstackPosts, GITHUB_USER, SUBSTACK_URL } from "./_lib/feeds";
import { ProjectMedia } from "./_components/ProjectMedia";
import { HomeHero } from "./_components/HomeHero";
import { AccraClock } from "./_components/AccraClock";

export const revalidate = 3600;

const orgs = [
  { name: "Global Icons", logo: "/orgs/global-icons.svg", note: "Where I work" },
  { name: "Transport for Ghana", logo: "/orgs/transport-for-ghana.png", wide: true, note: "The consortium behind Ghana's Tap n' Go, GoRide and GoDriver: public-transport payments and ride-hailing, for commuters and drivers." },
  { name: "Tap n' Go", logo: "/orgs/tapngo.png", note: "Ghana's digital payment system for public transport: a tap-to-pay card and an app for trotro, intercity and taxi fares." },
  { name: "Moveet", logo: "/orgs/moveet.png", note: "A super-app for moving around Accra: rides, deliveries and food, all in one place." },
  { name: "NSS", logo: "/orgs/nss.jpg", note: "Ghana's National Service Scheme: where graduates register for national service and get their postings. I worked on its caching system." },
];

const facts = [
  { label: "BASED", value: "Accra, Ghana" },
  { label: "WORKS AT", value: "Global Icons" },
  { label: "BUILDING", value: "Beagine, as founder" },
  { label: "STUDIED", value: "BSc IT, Regional Maritime University" },
  { label: "AWARD", value: "Best Graduating Student, IT (2026)" },
  { label: "CERTIFIED", value: "AWS Cloud Practitioner" },
];

const principles = [
  { title: "Model the whole service, not just the screen.", copy: "On Beagine, discovery turned out to be one moment. The product also has to carry availability, assignment, progress, payment and accountability.", source: "BEAGINE", href: "/work/beagine" },
  { title: "Production changes the questions.", copy: "Not just whether the code works, but how it fits, fails, scales and stays understandable to the next engineer.", source: "NOTE", href: "/notes/frontend-to-across-the-stack" },
  { title: "Let the people who own the content change it.", copy: "Sabary Tours moved its offerings into a CMS, so pricing and tours change without waiting for a developer or a deploy.", source: "SABARY TOURS", href: "/work/sabary" },
];

const stack = ["REACT / NEXT.JS", "TYPESCRIPT", "REACT NATIVE / EXPO", "NODE.JS / SPRING", "AWS / CLOUDFLARE", "GSAP / MOTION"];

export default async function Home() {
  const [github, substack] = await Promise.all([getGitHubStats(), getSubstackPosts()]);
  const writing = [
    ...notes.map(n => ({ key: n.slug, title: n.title, date: n.date, meta: `${n.topic} · ${n.read}`, summary: n.lead, href: `/notes/${n.slug}`, external: false })),
    ...substack.map(p => ({ key: p.url, title: p.title, date: p.date, meta: "SUBSTACK", summary: p.summary, href: p.url, external: true })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const numbers = [
    github && { value: String(github.publicRepos), label: "Public repositories on GitHub", href: `https://github.com/${GITHUB_USER}` },
    github && { value: String(new Date().getFullYear() - Number(github.since)), label: `Years shipping on GitHub, since ${github.since}`, href: `https://github.com/${GITHUB_USER}` },
    { value: String(projects.length).padStart(2, "0"), label: "Case studies, from founder products to client work", href: "/work" },
    { value: String(writing.length).padStart(2, "0"), label: "Notes and build logs written so far", href: "/notes" },
    { value: "06", label: "People building Beagine, the team I founded", href: "/work/beagine" },
  ].filter(Boolean) as { value: string; label: string; href: string }[];

  return <HomeHero>
    <section className="glance">
      <p className="section-tag mono">01 / AT A GLANCE</p>
      <div className="glance-grid">
        <div className="reveal">
          <h2>Frontend taught me how software feels. Production taught me <em>everything behind it.</em></h2>
          <p className="glance-lede">These days that means engineering at Global Icons, building Beagine from the ground up, and writing down what each build teaches me.</p>
          <div className="glance-actions"><Link href="#work" className="btn btn--solid">SEE THE WORK</Link><Link href="/about" className="btn">MY STORY ↗</Link></div>
        </div>
        <dl className="glance-facts reveal">{facts.map(f => <div key={f.label}><dt className="mono">{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      </div>
    </section>

    <section className="work" id="work"><div className="section-head"><span className="mono">02 / SELECTED WORK</span><Link className="mono" href="/work">ALL {String(projects.length).padStart(2, "0")} PROJECTS ↗</Link></div>{projects.slice(0, 3).map(p => <Link key={p.slug} href={`/work/${p.slug}`} className="project" style={{ "--project": p.accent } as React.CSSProperties} data-cursor="VIEW ↗"><span className="project-no mono">{p.id}</span><span className="project-name">{p.name}</span><span className="project-meta mono">{p.type}<br />{p.year}</span><span className={`project-visual ${["beagine", "speakup"].includes(p.slug) ? "has-image" : ""}`}><ProjectMedia slug={p.slug} name={p.name} /><i /><b>{p.id}</b></span><HugeiconsIcon icon={ArrowUpRight01Icon} size={32} className="project-arrow" /></Link>)}</section>

    <section className="experience" id="experience">
      <div className="home-head"><p className="section-tag mono">03 / EXPERIENCE</p><h2 className="home-title">Every role left <span>something running.</span></h2></div>
      <ol className="exp-list">{experience.map((e, i) => <li key={e.org + e.role} className="reveal">
        <details open={i === 0}>
          <summary>
            <span className="mono exp-no">{String(i + 1).padStart(2, "0")}</span>
            <span className="exp-when mono">{e.now && <i />}{e.when}<small>{e.kind}</small></span>
            <span className="exp-title"><b>{e.org}</b><span>{e.role}</span></span>
            <span className="exp-toggle" aria-hidden />
          </summary>
          <div className="exp-body">
            <p>{e.summary}</p>
            {e.points && <ul>{e.points.map(p => <li key={p}>{p}</li>)}</ul>}
            {e.href && <Link className="mono" href={e.href}>OPEN THE BUILD ↗</Link>}
          </div>
        </details>
      </li>)}</ol>
    </section>

    <section className="orgs"><p className="section-tag mono">04 / ORGANISATIONS</p><div className="org-grid">{orgs.map(o => <article key={o.name} className="org-card"><span className={`org-logo${o.wide ? " org-logo--wide" : ""}`}><Image src={o.logo} alt={`${o.name} logo`} width={o.wide ? 140 : 56} height={o.wide ? 36 : 56} /></span><h3>{o.name}</h3><p>{o.note}</p></article>)}</div></section>

    <section className="manifesto"><p className="section-tag mono">05 / OPERATING PRINCIPLE</p><h2>I BUILD THE<br /><span>WHOLE THING.</span></h2><div className="manifesto-copy"><p>From an idea on a whiteboard to a product in someone&apos;s hand. Interfaces, systems, decisions—and the uncomfortable parts between them.</p><span className="scribble">preferably in that order.</span></div>
      <div className="principles">{principles.map((p, i) => <Link key={p.title} href={p.href} className="principle reveal"><span className="mono">{String(i + 1).padStart(2, "0")} · {p.source}</span><h3>{p.title}</h3><p>{p.copy}</p><HugeiconsIcon icon={ArrowUpRight01Icon} size={20} /></Link>)}</div>
    </section>

    <section className="numbers">
      <div className="home-head"><p className="section-tag mono">06 / BY THE NUMBERS</p><h2 className="home-title">The work, <span>counted.</span></h2></div>
      <div className="numbers-grid">{numbers.map(n => <a key={n.label} href={n.href} className="number reveal" {...(n.href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}><b>{n.value}</b><span>{n.label}</span></a>)}</div>
      {github && <p className="mono numbers-note">GITHUB FIGURES ARE LIVE, REFRESHED HOURLY.</p>}
    </section>

    {writing.length > 0 && <section className="writing">
      <div className="home-head"><p className="section-tag mono">07 / WRITING</p><Link className="mono" href="/notes">ALL NOTES ↗</Link></div>
      <div className="writing-list">{writing.slice(0, 3).map(w => <a key={w.key} href={w.href} className="post reveal" {...(w.external ? { target: "_blank", rel: "noreferrer" } : {})}><span className="mono">{w.date} · {w.meta}</span><h3>{w.title}</h3><p>{w.summary}</p><HugeiconsIcon icon={ArrowUpRight01Icon} size={22} /></a>)}</div>
    </section>}

    <section className="system-map"><div><p className="section-tag mono">08 / CURRENT LOADOUT</p><h2>SYSTEMS.<br />SCREENS.<br /><span>EVERYTHING<br />BETWEEN.</span></h2></div><div className="stack-list">{stack.map((x, i) => <Link href="/stack" key={x}><span className="mono">0{i + 1}</span><b>{x}</b><i /></Link>)}</div></section>

    <section className="lab-tease"><p className="mono">09 / THE LAB</p><h2>THINGS I BUILT<br />BECAUSE I COULD.</h2><p className="scribble">some were actually useful.</p><Link href="/lab" className="round-link" data-cursor="GO ↗"><span>ENTER<br />THE LAB</span><HugeiconsIcon icon={ArrowUpRight01Icon} size={24} /></Link></section>

    <footer><p className="mono">AVAILABLE FOR THE RIGHT PROBLEM</p><h2>LET&apos;S BUILD<br /><span>SOMETHING.</span></h2>
      <div className="footer-contact">
        <Link href="/contact" className="contact-link">START A CONVERSATION <HugeiconsIcon icon={ArrowUpRight01Icon} size={28} /></Link>
        <p>A product that needs building, a system that needs untangling, or an idea that needs a second engineer. Bring the problem; I&apos;ll bring the whole stack.</p>
        <ul className="footer-links mono">
          <li><a href="mailto:eltonmorden029@gmail.com">EMAIL ↗</a></li>
          <li><a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">GITHUB ↗</a></li>
          <li><a href={SUBSTACK_URL} target="_blank" rel="noreferrer">SUBSTACK ↗</a></li>
          <li><a href="https://instagram.com/_.el_ton" target="_blank" rel="noreferrer">INSTAGRAM ↗</a></li>
        </ul>
      </div>
      <div className="footer-meta mono"><span>ELTON JOHN MORDEN<br />SOFTWARE ENGINEER / GHANA</span><span>DESIGNED + ENGINEERED<br />WITH INTENT © 2026</span><AccraClock /><span className="scribble">thanks for scrolling.</span></div></footer>
  </HomeHero>;
}
