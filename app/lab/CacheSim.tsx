"use client";
import { useEffect, useRef, useState } from "react";

// A toy read-through cache: requests ask for keys (a few are hot, most are not),
// hits come back from the cache, misses go to the database and get cached for TTL seconds.

const W = 800, H = 340;
const X = { client: 90, cache: 400, db: 710 };
const HIT_MS = 900, MISS_MS = 2000; // how long a dot takes on screen, not the simulated latency

type Dot = { id: number; hit: boolean; lane: number; t0: number; x: number };
type Req = { id: number; key: string; hit: boolean; ms: number; at: number };
type View = { dots: Dot[]; recent: Req[]; dbHits: number[]; cached: number };

const rand = (a: number, b: number) => a + Math.random() * (b - a);

function dotX(hit: boolean, p: number) {
  const seg = (a: number, b: number, t: number) => a + (b - a) * t;
  if (hit) return p < .5 ? seg(X.client, X.cache, p * 2) : seg(X.cache, X.client, (p - .5) * 2);
  if (p < .25) return seg(X.client, X.cache, p * 4);
  if (p < .5) return seg(X.cache, X.db, (p - .25) * 4);
  if (p < .75) return seg(X.db, X.cache, (p - .5) * 4);
  return seg(X.cache, X.client, (p - .75) * 4);
}

export function CacheSim() {
  const [on, setOn] = useState(true);
  const [ttl, setTtl] = useState(10);
  const [rate, setRate] = useState(6);
  const [keys, setKeys] = useState(60);
  const cfg = useRef({ on, ttl, rate, keys });
  const sim = useRef({ cache: new Map<string, number>(), dots: [] as Dot[], recent: [] as Req[], dbHits: [] as number[], seq: 0, carry: 0 });
  const [view, setView] = useState<View>({ dots: [], recent: [], dbHits: [], cached: 0 });

  useEffect(() => { cfg.current = { on, ttl, rate, keys }; if (!on) sim.current.cache.clear(); }, [on, ttl, rate, keys]);

  useEffect(() => {
    let raf = 0, last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, .05); last = now;
      const s = sim.current, c = cfg.current;
      s.carry += c.rate * dt;
      while (s.carry >= 1) {
        s.carry -= 1;
        // skewed popularity: a handful of keys get most of the traffic
        const key = `/api/profile/${String(Math.floor(c.keys * Math.pow(Math.random(), 2.4))).padStart(4, "0")}`;
        const exp = s.cache.get(key);
        const hit = c.on && exp !== undefined && exp > now;
        const ms = hit ? rand(3, 12) : rand(140, 380);
        if (!hit) { s.dbHits.push(now); if (c.on) s.cache.set(key, now + c.ttl * 1000); }
        const id = ++s.seq;
        s.recent = [{ id, key, hit, ms, at: now }, ...s.recent].slice(0, 80);
        s.dots.push({ id, hit, lane: rand(70, H - 70), t0: now, x: X.client });
      }
      for (const d of s.dots) d.x = dotX(d.hit, Math.min((now - d.t0) / (d.hit ? HIT_MS : MISS_MS), 1));
      s.dots = s.dots.filter(d => now - d.t0 < (d.hit ? HIT_MS : MISS_MS));
      s.dbHits = s.dbHits.filter(t => now - t < 3000);
      if (Math.random() < .05) for (const [k, e] of s.cache) if (e <= now) s.cache.delete(k);
      setView({ dots: s.dots.map(d => ({ ...d })), recent: s.recent, dbHits: s.dbHits, cached: s.cache.size });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const win = view.recent.slice(0, 40);
  const hitRate = win.length ? win.filter(r => r.hit).length / win.length : 0;
  const avg = win.length ? win.reduce((a, r) => a + r.ms, 0) / win.length : 0;
  const dbRate = view.dbHits.length / 3;
  const spark = [...view.recent].reverse();
  const points = spark.map((r, i) => `${(i / Math.max(spark.length - 1, 1)) * 300},${60 - Math.min(r.ms, 400) / 400 * 56}`).join(" ");

  return <div className="sim">
    <div className="sim-stage">
      <svg viewBox={`0 0 ${W} ${H}`} className="cache-map" role="img" aria-label="Requests flowing from clients through a cache to a database">
        <defs><pattern id="cgrid" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#ffffff08" /></pattern></defs>
        <rect width={W} height={H} fill="url(#cgrid)" />
        <line x1={X.client} y1={H / 2} x2={X.db} y2={H / 2} className="cm-wire" />
        {[["CLIENTS", X.client, `${rate} REQ/S`], ["CACHE", X.cache, on ? `${view.cached} KEYS · TTL ${ttl}S` : "OFF"], ["DATABASE", X.db, `${dbRate.toFixed(1)} QUERIES/S`]].map(([label, x, sub]) =>
          <g key={label as string} className={`cm-node${label === "CACHE" && !on ? " is-off" : ""}${label === "DATABASE" && dbRate > 4 ? " is-hot" : ""}`} transform={`translate(${(x as number) - 70} 20)`}>
            <rect width="140" height={H - 40} rx="14" />
            <text x="70" y="30" textAnchor="middle" className="cm-label">{label}</text>
            <text x="70" y={H - 56} textAnchor="middle" className="cm-sub">{sub}</text>
          </g>)}
        {view.dots.map(d => <circle key={d.id} cx={d.x} cy={d.lane} r="5" className={d.hit ? "cm-dot is-hit" : "cm-dot is-miss"} />)}
      </svg>
      <div className="sim-controls sim-controls--sliders">
        <button className={on ? "on" : ""} aria-pressed={on} onClick={() => setOn(!on)}>{on ? "● CACHE ON" : "○ CACHE OFF"}</button>
        <label><span className="mono">TRAFFIC · {rate} REQ/S</span><input type="range" min="1" max="15" value={rate} onChange={e => setRate(+e.target.value)} /></label>
        <label><span className="mono">TTL · {ttl}S</span><input type="range" min="1" max="30" value={ttl} disabled={!on} onChange={e => setTtl(+e.target.value)} /></label>
        <label><span className="mono">UNIQUE KEYS · {keys}</span><input type="range" min="5" max="400" step="5" value={keys} onChange={e => setKeys(+e.target.value)} /></label>
      </div>
    </div>
    <aside className="sim-side">
      <div className="sim-stats">
        <div><b>{Math.round(hitRate * 100)}%</b><span className="mono">HIT RATE</span></div>
        <div><b>{avg ? `${Math.round(avg)}ms` : "—"}</b><span className="mono">AVG LATENCY</span></div>
        <div><b>{dbRate.toFixed(1)}</b><span className="mono">DB QUERIES/S</span></div>
        <div><b>{view.cached}</b><span className="mono">CACHED KEYS</span></div>
      </div>
      <div className="sim-spark"><span className="mono">LATENCY, LAST {spark.length} REQUESTS</span><svg viewBox="0 0 300 62" preserveAspectRatio="none"><polyline points={points} /></svg></div>
      <ol className="sim-log mono">{view.recent.slice(0, 7).map(r => <li key={r.id} className={r.hit ? "is-done" : "is-warn"}><span>{r.hit ? "HIT " : "MISS"}</span>GET {r.key} · {Math.round(r.ms)}ms</li>)}</ol>
      <div className="sim-legend mono"><span><i className="lg-av" />CACHE HIT</span><span><i className="lg-miss" />MISS → DATABASE</span></div>
    </aside>
  </div>;
}
