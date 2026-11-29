import Link from "next/link";
import Image from "next/image";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowUpRight01Icon } from "@hugeicons/core-free-icons";
import { projects, notes } from "./_data/site";
import { experience } from "./_data/experience";
import { profile, orgs } from "./_data/profile";
import { systems } from "./_data/systems";
import { getAllTimeContributions, getContributions, getLatestActivity, getRepoStats, getSubstackPosts, GITHUB_USER } from "./_lib/feeds";
import { GitHubPanel } from "./_components/GitHubPanel";
import { HomeHero } from "./_components/HomeHero";
import { AccraClock } from "./_components/AccraClock";
import { SystemDiagram } from "./_components/SystemDiagram";

export const revalidate = 3600;

const pad = (n: number) => String(n).padStart(2, "0");
const ext = (href: string) => href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {};
const statusClass = (s: string) => `status-tag status-tag--${s.toLowerCase().replace(/\s+/g, "-")}`;

export default async function Home() {
  const [contributions, allTime, repoStats, activity, substack] = await Promise.all([getContributions(), getAllTimeContributions(), getRepoStats(), getLatestActivity(), getSubstackPosts()]);
  const writing = [
    ...notes.map(n => ({ key: n.slug, title: n.title, date: n.date, meta: n.read, source: "NOTE", href: `/notes/${n.slug}` })),
    ...substack.map(p => ({ key: p.url, title: p.title, date: p.date, meta: "", source: "SUBSTACK", href: p.url })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const featured = profile.featured.map(slug => projects.find(p => p.slug === slug)!).filter(Boolean);
  const numbers: { value: string; label: string; href: string }[] = [
    { value: "06", label: "people on the Beagine team", href: "/work/beagine" },
    { value: pad(projects.length), label: "case studies", href: "/work" },
    { value: pad(writing.length), label: "notes & build logs", href: "/notes" },
  ];

  return <HomeHero>
    {/* live status strip */}
    <div className="status-strip mono" aria-label="Live status">
      <AccraClock />
      <span><small>NOW BUILDING</small><Link href={profile.nowBuilding.href}>{profile.nowBuilding.label} ↗</Link></span>
      {activity && <span><small>{activity.kind}</small><a href={activity.url} target="_blank" rel="noreferrer">{activity.repo} · {activity.date}</a></span>}
      {writing[0] && <span className="status-post"><small>LATEST WRITING</small><a href={writing[0].href} {...ext(writing[0].href)}>{writing[0].title}</a></span>}
    </div>

    {/* 01 who I am */}
    <section className="intro grid12">
      <p className="section-tag mono">01 / WHO I AM</p>
      <div className="intro-copy">
        <p className="mono intro-tagline">{profile.tagline}</p>
        <h2 className="intro-title">{profile.positioning.lead} <em>{profile.positioning.accent}</em></h2>
        <p className="intro-lede reveal">{profile.intro}</p>
        <div className="intro-actions reveal"><Link href="#systems" className="btn btn--solid">SEE WHAT I&apos;VE BUILT</Link><Link href="/about" className="btn">THE LONGER STORY ↗</Link></div>
        <p className="annot annot--intro scribble">an engineer and a businessman<br />who solves problems.</p>
      </div>
      <dl className="facts reveal">{profile.facts.map(f => <div key={f.label}><dt className="mono">{f.label}</dt><dd>{f.value}</dd></div>)}</dl>
      <ol className="dimensions reveal">{profile.dimensions.map((d, i) => <li key={d.label}><span className="mono">{pad(i + 1)} / {d.label}</span><p>{d.copy}</p></li>)}</ol>
    </section>

    {/* proof strip */}
    <section className="proof" aria-label="Organisations">
      <p className="mono">IN PRODUCTION WITH</p>
      <ul>{orgs.map(o => <li key={o.name}><span className={`proof-logo${o.wide ? " is-wide" : ""}`}><Image src={o.logo} alt="" width={o.wide ? 120 : 40} height={o.wide ? 30 : 40} /></span><span><b>{o.name}</b><small>{o.caption}</small></span></li>)}</ul>
    </section>

    {/* 02 featured systems */}
    <section className="systems" id="systems">
      <header className="block-head"><p className="section-tag mono">02 / FEATURED SYSTEMS</p><h2 className="block-title">Three builds, <span>drawn as systems.</span></h2><Link className="mono block-link" href="/work">ALL {pad(projects.length)} PROJECTS ↗</Link></header>
      <div className="system-cards">{featured.map(p => {
        const map = systems[p.slug]?.map;
        return <Link key={p.slug} href={`/work/${p.slug}`} className="system-card reveal" data-cursor="OPEN ↗" style={{ "--project": p.accent } as React.CSSProperties}>
          <div className="system-card-map">{map ? <SystemDiagram map={map} slug={p.slug} title={p.name} compact /> : <b>{p.id}</b>}</div>
          <div className="system-card-body">
            <p className="mono"><span>{p.id} / {p.type}</span><span>{p.year}</span></p>
            <h3>{p.name}<HugeiconsIcon icon={ArrowUpRight01Icon} size={24} /></h3>
            <p>{p.summary}</p>
            <p className="mono system-card-role">{p.role}</p>
          </div>
        </Link>;
      })}</div>
    </section>

    {/* 03 ventures */}
    <section className="ventures" id="ventures">
      <header className="block-head"><p className="section-tag mono">03 / VENTURES</p><h2 className="block-title">Building companies, <span>not just code.</span></h2></header>
      <div className="venture-list">{profile.ventures.map((v, i) => <article key={v.name} className="venture reveal">
        <span className="mono venture-no">{pad(i + 1)}</span>
        <div className="venture-head"><h3>{v.name}</h3><p className="mono">{v.role}</p><span className={statusClass(v.status)}>{v.status}</span></div>
        <p className="venture-copy">{v.copy}</p>
        <div className="venture-side">
          {v.owns.length > 0 && <><p className="mono">WHAT I OWN</p><ul>{v.owns.map(o => <li key={o}>{o}</li>)}</ul></>}
          <div className="venture-links mono">{v.href && <Link href={v.href}>CASE STUDY ↗</Link>}{v.site && <a href={v.site} target="_blank" rel="noreferrer">{v.site.replace("https://", "").toUpperCase()} ↗</a>}</div>
        </div>
      </article>)}</div>
      <div className="explorations">
        <p className="mono">ALSO IN THE WORKSHOP</p>
        <ul>{profile.explorations.map(x => {
          const inner = <><span className={statusClass(x.status)}>{x.status}</span><b>{x.name}</b><p>{x.copy}</p></>;
          return <li key={x.name}>{x.href ? <Link href={x.href}>{inner}</Link> : <div>{inner}</div>}</li>;
        })}</ul>
      </div>
    </section>

    {/* 04 experience */}
    <section className="experience" id="experience">
      <header className="block-head"><p className="section-tag mono">04 / EXPERIENCE</p><h2 className="block-title">Every role left <span>something running.</span></h2></header>
      <ol className="exp-list">{experience.map((e, i) => <li key={e.org + e.role} className="reveal">
        <details open={i === 0}>
          <summary>
            <span className="mono exp-no">{pad(i + 1)}</span>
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

    {/* 05 capabilities */}
    <section className="capabilities">
      <header className="block-head"><p className="section-tag mono">05 / CAPABILITIES</p><h2 className="block-title">Frontend at heart, <span>systems in mind.</span></h2><Link className="mono block-link" href="/work">SEE IT IN THE WORK ↗</Link></header>
      <dl className="cap-grid">{profile.capabilities.map(c => <div key={c.area} className="reveal"><dt className="mono">{c.area}</dt><dd>{c.items.map(x => <span key={x}>{x}</span>)}</dd></div>)}</dl>
    </section>

    {/* 06 how I work */}
    <section className="principles-block">
      <header className="block-head"><p className="section-tag mono">06 / HOW I WORK</p><h2 className="block-title">I build the <span>whole thing.</span></h2><p className="annot annot--head scribble">preferably in that order.</p></header>
      <div className="principles">{profile.principles.map((p, i) => <article key={p.title} className="principle reveal"><span className="mono">{pad(i + 1)}</span><h3>{p.title}</h3><p>{p.copy}</p></article>)}</div>
      <div className="numbers">{numbers.map(n => <a key={n.label} href={n.href} className="number" {...ext(n.href)}><b>{n.value}</b><span className="mono">{n.label}</span></a>)}</div>
    </section>

    {/* 07 github */}
    {contributions && <section className="github" id="github">
      <header className="block-head"><p className="section-tag mono">07 / ON GITHUB</p><h2 className="block-title">Shipping, <span>in public.</span></h2><a className="mono block-link" href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">@{GITHUB_USER.toUpperCase()} ↗</a></header>
      <GitHubPanel c={contributions} allTime={allTime} repos={repoStats} user={GITHUB_USER} />
    </section>}

    {/* 08 writing */}
    {writing.length > 0 && <section className="writing">
      <header className="block-head"><p className="section-tag mono">08 / WRITING</p><h2 className="block-title">Build logs, <span>written honestly.</span></h2><Link className="mono block-link" href="/notes">ALL WRITING ↗</Link></header>
      <ol className="writing-list">{writing.slice(0, 4).map(w => <li key={w.key} className="reveal"><a href={w.href} {...ext(w.href)}>
        <span className="mono">{w.date}</span><span className="mono">{w.source}{w.meta && ` · ${w.meta}`}</span><b>{w.title}</b><HugeiconsIcon icon={ArrowUpRight01Icon} size={22} />
      </a></li>)}</ol>
    </section>}

    {/* 09 beyond the code */}
    <section className="beyond">
      <header className="block-head"><p className="section-tag mono">09 / BEYOND THE CODE</p><h2 className="block-title">People, <span>and a trumpet.</span></h2></header>
      <div className="beyond-grid">
        <div className="beyond-lead reveal">
          <p className="mono">LEADERSHIP & MENTORING</p>
          <p className="beyond-intro">More and more of my work is the human side of technology: getting people aligned, sharing what I know, and making decisions that affect a whole project.</p>
          <ul>{profile.leadership.map(l => <li key={l}>{l}</li>)}</ul>
        </div>
        <div className="beyond-off reveal">
          <p className="mono">OFF THE CLOCK</p>
          {profile.offTheClock.map(o => <div key={o.title}><b>{o.title}</b><p>{o.copy}</p></div>)}
          <p className="annot annot--off scribble">currently chasing the high notes.</p>
        </div>
      </div>
      <p className="explore mono">MORE ON THIS SITE: <Link href="/lab">THE LAB ↗</Link><Link href="/trace">HOW THIS PAGE REACHED YOU ↗</Link><Link href="/about">ABOUT ↗</Link></p>
    </section>

    {/* closing */}
    <footer><p className="mono">AVAILABLE FOR THE RIGHT PROBLEM</p><h2>LET&apos;S BUILD<br /><span>SOMETHING.</span></h2>
      <div className="footer-contact">
        <a href={`mailto:${profile.contact.email}`} className="contact-link">{profile.contact.email.toUpperCase()} <HugeiconsIcon icon={ArrowUpRight01Icon} size={28} /></a>
        <p>{profile.contact.pitch}</p>
        <ul className="footer-links mono"><li><Link href="/contact">CONTACT PAGE ↗</Link></li>{profile.contact.links.map(l => <li key={l.label}><a href={l.href} target="_blank" rel="noreferrer">{l.label} ↗</a></li>)}</ul>
      </div>
      <div className="footer-meta mono"><span>ELTON JOHN MORDEN<br />ENGINEER · FOUNDER · PRODUCT BUILDER</span><span>DESIGNED + ENGINEERED<br />WITH INTENT © 2026</span><span className="scribble">thanks for scrolling.</span></div></footer>
  </HomeHero>;
}
