"use client";
import Link from "next/link";
import { useEffect, useState } from "react";

// Everything here is measured by the visitor's own browser through the Performance API.
// Nothing is estimated on the server and nothing is sent anywhere.

type PhaseKey = "redirect" | "dns" | "tcp" | "tls" | "wait" | "download" | "dom" | "load";
type Phase = { key: PhaseKey; label: string; start: number; end: number };
type Trace = { url: string; protocol: string; phases: Phase[]; total: number; transfer: number; decoded: number; reused: boolean; at: string };
type Res = { name: string; kind: string; start: number; duration: number; size: number; cached: boolean };
type Vantage = { edge: string | null; fn: string | null };

const LABEL: Record<PhaseKey, string> = { redirect: "Redirect", dns: "DNS lookup", tcp: "TCP connect", tls: "TLS handshake", wait: "Waiting for server", download: "Download", dom: "Building the page", load: "Loading the rest" };
const EXPLAIN: Record<PhaseKey, string> = {
  redirect: "The address pointed somewhere else first, so your browser had to follow it.",
  dns: "Your browser asked a DNS resolver which IP address this domain lives at.",
  tcp: "Your device and the server agreed to talk: SYN, SYN-ACK, ACK.",
  tls: "They agreed on encryption keys, so nobody in between can read the page.",
  wait: "The request travelled to the server, the page was rendered, and the first byte came back.",
  download: "The rest of the HTML arrived.",
  dom: "Your browser parsed the HTML and ran the scripts it needs to show the page.",
  load: "Images, fonts and other files finished loading.",
};
const kb = (b: number) => b < 1024 ? `${b} B` : `${(b / 1024).toFixed(b < 10240 ? 1 : 0)} KB`;
const ms = (n: number) => `${n < 10 ? n.toFixed(1) : Math.round(n)} ms`;

function toTrace(e: PerformanceResourceTiming, withPage: boolean): Trace {
  const nav = e as PerformanceNavigationTiming;
  const base = e.startTime;
  const span = (key: PhaseKey, a: number, b: number): Phase | null => (a > 0 && b > a ? { key, label: LABEL[key], start: a - base, end: b - base } : null);
  const phases = [
    span("redirect", e.redirectStart, e.redirectEnd),
    span("dns", e.domainLookupStart, e.domainLookupEnd),
    span("tcp", e.connectStart, e.secureConnectionStart > 0 ? e.secureConnectionStart : e.connectEnd),
    e.secureConnectionStart > 0 ? span("tls", e.secureConnectionStart, e.connectEnd) : null,
    span("wait", e.requestStart, e.responseStart),
    span("download", e.responseStart, e.responseEnd),
    withPage ? span("dom", e.responseEnd, nav.domContentLoadedEventEnd) : null,
    withPage ? span("load", nav.domContentLoadedEventEnd, nav.loadEventEnd) : null,
  ].filter((p): p is Phase => !!p);
  const reused = !phases.some(p => p.key === "dns" || p.key === "tcp" || p.key === "tls");
  return { url: e.name, protocol: e.nextHopProtocol || "unknown", phases, total: Math.max(...phases.map(p => p.end), 0), transfer: e.transferSize, decoded: e.decodedBodySize, reused, at: new Date().toLocaleTimeString("en-GB", { hour12: false }) };
}

function kindOf(r: PerformanceResourceTiming) {
  const path = r.name.split("?")[0];
  if (/\.(woff2?|ttf|otf)$/.test(path)) return "FONT";
  if (/\.css$/.test(path) || r.initiatorType === "link" && /css/.test(path)) return "CSS";
  if (/\.js$/.test(path) || r.initiatorType === "script") return "JS";
  if (/\.(png|jpe?g|webp|avif|gif|svg)$/.test(path) || r.initiatorType === "img" || path.includes("/_next/image")) return "IMAGE";
  if (/\.(mp3|mp4|webm|ogg)$/.test(path)) return "MEDIA";
  if (r.initiatorType === "fetch" || r.initiatorType === "xmlhttprequest") return "DATA";
  return "OTHER";
}

function Waterfall({ t, title, note }: { t: Trace; title: string; note: string }) {
  const total = t.total || 1;
  return <div className="tr-fall">
    <header><div><p className="mono">{title}</p><b>{ms(t.total)}</b></div><p className="mono tr-fall-meta">{t.protocol.toUpperCase()} · {t.transfer ? kb(t.transfer) : "FROM CACHE"} · {t.at}</p></header>
    <p className="tr-fall-note">{note}</p>
    <ol>{t.phases.map(p => <li key={p.key} className={`ph-${p.key}`}>
      <span className="tr-ph-label">{p.label}</span>
      <span className="tr-track"><i style={{ left: `${p.start / total * 100}%`, width: `${Math.max((p.end - p.start) / total * 100, .6)}%` }} /></span>
      <span className="mono tr-ph-ms">{ms(p.end - p.start)}</span>
      <span className="tr-ph-why">{EXPLAIN[p.key]}</span>
    </li>)}</ol>
    {t.reused && <p className="tr-reused mono">NO DNS, TCP OR TLS THIS TIME: YOUR BROWSER REUSED AN OPEN CONNECTION (KEEP-ALIVE), SO IT SKIPPED STRAIGHT TO THE REQUEST.</p>}
  </div>;
}

export function TraceView({ vantage }: { vantage: Vantage }) {
  const [page, setPage] = useState<Trace | null>(null);
  const [res, setRes] = useState<Res[]>([]);
  const [fresh, setFresh] = useState<Trace[]>([]);
  const [busy, setBusy] = useState(false);
  const [conn, setConn] = useState<{ type?: string; rtt?: number; downlink?: number } | null>(null);
  const [unsupported, setUnsupported] = useState(false);

  useEffect(() => {
    const read = () => {
      const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
      if (!nav) { setUnsupported(true); return; }
      setPage(toTrace(nav, true));
      setRes((performance.getEntriesByType("resource") as PerformanceResourceTiming[]).filter(r => !r.name.includes("?trace=")).map(r => ({
        name: decodeURIComponent(r.name.replace(location.origin, "")).split("?")[0], kind: kindOf(r), start: r.startTime, duration: r.duration, size: r.transferSize, cached: r.transferSize === 0 && r.decodedBodySize > 0,
      })));
      const c = (navigator as Navigator & { connection?: { effectiveType?: string; rtt?: number; downlink?: number } }).connection;
      if (c) setConn({ type: c.effectiveType, rtt: c.rtt, downlink: c.downlink });
    };
    // the navigation entry is only complete once the load event has finished
    if (document.readyState === "complete") { const t = setTimeout(read, 0); return () => clearTimeout(t); }
    const onLoad = () => setTimeout(read, 0);
    window.addEventListener("load", onLoad);
    return () => window.removeEventListener("load", onLoad);
  }, []);

  const traceAgain = async () => {
    setBusy(true);
    const url = `${location.origin}${location.pathname}?trace=${Date.now()}`;
    try {
      const res = await fetch(url, { cache: "no-store" });
      await res.arrayBuffer(); // the timing entry is only recorded once the whole body has been read
      let e: PerformanceResourceTiming | undefined;
      for (let i = 0; i < 20 && !e; i++) {
        e = performance.getEntriesByName(url).at(-1) as PerformanceResourceTiming | undefined;
        if (!e) await new Promise(r => setTimeout(r, 50));
      }
      if (e) setFresh(f => [toTrace(e, false), ...f].slice(0, 3));
    } finally { setBusy(false); }
  };

  const totals = res.reduce((a, r) => ({ ...a, [r.kind]: { n: (a[r.kind]?.n ?? 0) + 1, bytes: (a[r.kind]?.bytes ?? 0) + r.size } }), {} as Record<string, { n: number; bytes: number }>);
  const cached = res.filter(r => r.cached).length;
  const bytes = res.reduce((a, r) => a + r.size, 0) + (page?.transfer ?? 0);
  const slowest = [...res].sort((a, b) => b.duration - a.duration).slice(0, 10);
  const span = Math.max(...slowest.map(r => r.start + r.duration), 1);
  const where = vantage.fn ?? vantage.edge;

  if (unsupported) return <section className="tr"><p className="tr-empty">Your browser doesn&apos;t expose navigation timing, so there&apos;s nothing honest to show here.</p></section>;

  return <section className="tr">
    <div className="tr-journey">
      {[
        { label: "Your browser", sub: conn?.type ? `${conn.type.toUpperCase()} CONNECTION (BROWSER ESTIMATE)` : "THIS DEVICE" },
        { label: "DNS resolver", sub: page?.phases.find(p => p.key === "dns") ? ms(page.phases.find(p => p.key === "dns")!.end - page.phases.find(p => p.key === "dns")!.start) : "CACHED / REUSED" },
        { label: "The internet", sub: "PATH NOT VISIBLE FROM A BROWSER", dashed: true },
        { label: where ? `Vercel · ${where}` : "Next.js server", sub: where ? "WHERE YOUR REQUEST WAS HANDLED" : "LOCAL DEV SERVER" },
      ].map((n, i, a) => <div key={n.label} className="tr-node-wrap">
        <div className={`tr-node${n.dashed ? " is-dashed" : ""}`}><b>{n.label}</b><span className="mono">{n.sub}</span></div>
        {i < a.length - 1 && <div className="tr-wire"><i /></div>}
      </div>)}
    </div>

    <div className="tr-stats">
      <div><b>{page ? ms(page.total) : "…"}</b><span className="mono">FROM CLICK TO FULLY LOADED</span></div>
      <div><b>{page ? ms((page.phases.find(p => p.key === "wait")?.end ?? 0) - (page.phases.find(p => p.key === "wait")?.start ?? 0)) : "…"}</b><span className="mono">WAITING ON THE SERVER</span></div>
      <div><b>{res.length + 1}</b><span className="mono">FILES REQUESTED</span></div>
      <div><b>{kb(bytes)}</b><span className="mono">ACTUALLY DOWNLOADED · {cached} FROM CACHE</span></div>
    </div>

    {page && <Waterfall t={page} title="YOUR FIRST VISIT TO THIS SITE" note={`Measured when your browser first loaded ${new URL(page.url).pathname === "/" ? "the home page" : new URL(page.url).pathname}. Moving between pages after that happens inside the app, without a new page load.`} />}

    <div className="tr-again">
      <div><p className="mono">TRY IT</p><h3>Make a fresh request right now.</h3><p>This asks the server for this page again and times it. Run it twice and compare.</p></div>
      <button className="btn btn--solid" onClick={traceAgain} disabled={busy}>{busy ? "TRACING…" : "TRACE AGAIN ↻"}</button>
    </div>
    {fresh.map((f, i) => <Waterfall key={f.at + i} t={f} title={i === 0 ? "FRESH REQUEST · JUST NOW" : "EARLIER REQUEST"} note="A request made with fetch() while you were on this page." />)}

    <div className="tr-files">
      <div className="tr-kinds"><p className="mono">WHAT YOUR BROWSER FETCHED</p><ul>{Object.entries(totals).sort((a, b) => b[1].n - a[1].n).map(([k, v]) => <li key={k}><b>{v.n}</b><span className="mono">{k}</span><em className="mono">{v.bytes ? kb(v.bytes) : "CACHED"}</em></li>)}</ul></div>
      <div className="tr-slow"><p className="mono">THE SLOWEST TEN</p><ol>{slowest.map(r => <li key={r.name + r.start}>
        <span className="tr-res-name" title={r.name}>{r.name.split("/").pop() || r.name}</span>
        <span className="tr-track"><i className={`k-${r.kind.toLowerCase()}`} style={{ left: `${r.start / span * 100}%`, width: `${Math.max(r.duration / span * 100, .6)}%` }} /></span>
        <span className="mono tr-ph-ms">{ms(r.duration)}</span>
      </li>)}</ol></div>
    </div>

    <p className="tr-foot mono">MEASURED BY YOUR BROWSER (PERFORMANCE API). NOTHING IS SENT ANYWHERE. THE BIGGER VERSION OF THIS IDEA IS <Link href="/work/packet">PACKET ↗</Link></p>
  </section>;
}
