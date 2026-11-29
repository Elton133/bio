"use client";
import Link from "next/link";
import { useState } from "react";
import { DispatchSim } from "./DispatchSim";
import { CacheSim } from "./CacheSim";

const labs = [
  {
    id: "dispatch", no: "01", name: "Dispatch", from: "FROM BEAGINE", href: "/work/beagine",
    title: "Match the job to the nearest person who can actually take it.",
    copy: "Beagine coordinates real-world jobs the way ride-hailing coordinates trips. When a request comes in, the system looks for available specialists nearby, widens the search if nobody is close, then follows the job from matched to en route to completed, with every change pushed to both sides in real time.",
    tryThis: ["Click a few spots in quick succession and watch specialists get taken", "Request a job in an empty corner to see the search widen", "Switch on late night: most specialists go offline, and some jobs fail to match"],
    Sim: DispatchSim,
  },
  {
    id: "cache", no: "02", name: "Caching", from: "FROM MY WORK AT GLOBAL ICONS", href: "/#experience",
    title: "Answer from memory when you can. Ask the database only when you must.",
    copy: "Caching has come up again and again in my work, from a caching system for NSS to caching AI embeddings generated with Voyage AI. The trade-off is always the same: speed and lower load against how fresh the data is. This is a read-through cache with a time-to-live (TTL) on every entry.",
    tryThis: ["Turn the cache off and push traffic up: every request hits the database", "Drop the TTL to 1s and watch the hit rate fall", "Spread traffic over 400 keys: popular data still caches well, rare data doesn't"],
    Sim: CacheSim,
  },
];

export function LabTabs() {
  const [active, setActive] = useState(0);
  const lab = labs[active];
  return <section className="lab-v2">
    <div className="lab-tabs" role="tablist" aria-label="Simulations">{labs.map((l, i) => <button key={l.id} role="tab" aria-selected={active === i} className={active === i ? "active" : ""} onClick={() => setActive(i)}><span className="mono">{l.no}</span>{l.name}</button>)}<span className="lab-tabs-more mono">MORE SIMULATIONS SOON</span></div>
    <div className="lab-brief">
      <p className="mono"><span>{lab.no} / {lab.name.toUpperCase()}</span><Link href={lab.href}>{lab.from} ↗</Link></p>
      <h2>{lab.title}</h2>
      <div className="lab-brief-grid">
        <p>{lab.copy}</p>
        <div><p className="mono">TRY THIS</p><ul>{lab.tryThis.map(t => <li key={t}>{t}</li>)}</ul></div>
      </div>
    </div>
    <lab.Sim key={lab.id} />
    <p className="lab-note mono">SIMPLIFIED MODELS FOR EXPLORATION. NUMBERS ARE SIMULATED, NOT PRODUCTION DATA.</p>
  </section>;
}
