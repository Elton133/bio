import type {Metadata} from "next";import {PageIntro} from "../_components/PageIntro";import {notes} from "../_data/site";import {linkedinPosts} from "../_data/linkedin";import {getSubstackPosts,SUBSTACK_URL} from "../_lib/feeds";import {NotesIndex,type NoteEntry} from "./NotesIndex";
export const revalidate=3600;
export const metadata:Metadata={title:"Notes",description:"Build logs and notes on product engineering, real-time systems and working across the stack."};
export default async function Notes() {
  const substack = await getSubstackPosts();
  const entries: NoteEntry[] = [
    ...notes.map(n => ({ key: n.slug, title: n.title.charAt(0) + n.title.slice(1).toLowerCase().replace(/\bbeagine\b/g, "Beagine"), date: n.date, summary: n.lead, meta: `${n.read} READ`, topic: n.topic, kind: "NOTE" as const, href: `/notes/${n.slug}`, external: false })),
    ...substack.map(p => ({ key: p.url, title: p.title, date: p.date, summary: p.summary, meta: "SUBSTACK", topic: "BUILD LOG", kind: "BUILD LOG" as const, href: p.url, external: true })),
    ...linkedinPosts.map(p => ({ key: p.url, title: p.title, date: p.date, summary: p.summary ?? "", meta: "LINKEDIN", topic: "POST", kind: "POST" as const, href: p.url, external: true })),
  ].sort((a, b) => b.date.localeCompare(a.date));
  const first = entries.length ? entries[entries.length - 1].date : null;
  return <main className="route-page notes-page notes-v2">
    <PageIntro index="05" kicker="ENGINEER'S NOTEBOOK" title={<>THINKING<br /><span>OUT LOUD.</span></>} note="subject to revision, like most good systems." />
    <section className="nt-intro">
      <header className="cs-head"><p className="mono">01 / WRITING</p><h2>What each build <span>taught me.</span></h2></header>
      <div className="nt-intro-grid">
        <p className="nt-lede">Two kinds of writing live here: longer notes on building Beagine and growing across the stack, and short, honest build logs on Substack about real engineering problems, from database design to caching embeddings.</p>
        <dl className="nt-stats">
          <div><dt className="mono">ENTRIES</dt><dd>{String(entries.length).padStart(2, "0")}</dd></div>
          <div><dt className="mono">BUILD LOGS</dt><dd>{String(substack.length).padStart(2, "0")}</dd></div>
          {first && <div><dt className="mono">WRITING SINCE</dt><dd>{first.slice(0, 7).replace(".", " / ")}</dd></div>}
        </dl>
        <a className="nt-subscribe" href={SUBSTACK_URL} target="_blank" rel="noreferrer"><span className="mono">NEW BUILD LOGS IN YOUR INBOX</span><b>Subscribe on Substack ↗</b></a>
      </div>
    </section>
    <NotesIndex entries={entries} />
  </main>;
}
