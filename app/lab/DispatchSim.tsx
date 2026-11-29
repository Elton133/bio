"use client";
import { useEffect, useRef, useState } from "react";

// A toy version of the dispatch problem behind Beagine: match each job to the nearest
// available specialist, widen the search when nobody is close, then walk the job through its states.

const W = 800, H = 480, KM = 100;            // viewBox size; 100 units = 1 km
const SPEED = 55;                             // specialist speed, units per second
const START_RADIUS = 160, GROW = 70, MAX_RADIUS = 520;
const WORK_MS = 2600;

type JobState = "SEARCHING" | "EN ROUTE" | "IN PROGRESS" | "COMPLETED" | "UNMATCHED";
type Specialist = { id: string; x: number; y: number; vx: number; vy: number; status: "AVAILABLE" | "ASSIGNED" | "OFF SHIFT"; job?: string };
type Job = { id: string; x: number; y: number; state: JobState; radius: number; created: number; matchedAt?: number; sp?: string; workStart?: number; nextTry: number; doneAt?: number };
type LogLine = { t: string; text: string; kind: "req" | "match" | "warn" | "done" };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const fmtKm = (d: number) => `${(d / KM).toFixed(1)} km`;
const clock = () => new Date().toLocaleTimeString("en-GB", { hour12: false });

function makeSpecialists(peak: boolean): Specialist[] {
  return Array.from({ length: 12 }, (_, i) => ({
    id: `SP-${String(i + 1).padStart(2, "0")}`, x: rand(40, W - 40), y: rand(40, H - 40), vx: rand(-8, 8), vy: rand(-8, 8),
    status: peak && i % 5 !== 0 ? "OFF SHIFT" : "AVAILABLE",
  }));
}

export function DispatchSim() {
  const sim = useRef({ sps: [] as Specialist[], jobs: [] as Job[], seq: 0, matchTimes: [] as number[], completed: 0 });
  const reset = (late: boolean) => { sim.current = { sps: makeSpecialists(late), jobs: [], seq: 0, matchTimes: [] as number[], completed: 0 }; setLog([]); };
  type View = { sps: Specialist[]; jobs: Job[]; matchTimes: number[]; completed: number };
  const [view, setView] = useState<View>({ sps: [], jobs: [], matchTimes: [], completed: 0 });
  const [log, setLog] = useState<LogLine[]>([]);
  const [peak, setPeak] = useState(false);
  const svg = useRef<SVGSVGElement>(null);

  const push = (text: string, kind: LogLine["kind"]) => setLog(l => [{ t: clock(), text, kind }, ...l].slice(0, 9));

  useEffect(() => {
    let raf = 0, last = performance.now();
    const step = (now: number) => {
      const dt = Math.min((now - last) / 1000, .05); last = now;
      const s = sim.current;
      // specialists are placed on the client only, so server and client markup match
      if (!s.sps.length) s.sps = makeSpecialists(false);
      for (const sp of s.sps) {
        if (sp.status === "ASSIGNED") continue;
        // idle drift around the map
        sp.x += sp.vx * dt; sp.y += sp.vy * dt;
        if (sp.x < 20 || sp.x > W - 20) sp.vx *= -1;
        if (sp.y < 20 || sp.y > H - 20) sp.vy *= -1;
        if (Math.random() < .01) { sp.vx = rand(-8, 8); sp.vy = rand(-8, 8); }
      }
      for (const job of s.jobs) {
        if (job.state === "SEARCHING" && now >= job.nextTry) {
          const free = s.sps.filter(sp => sp.status === "AVAILABLE").map(sp => ({ sp, d: Math.hypot(sp.x - job.x, sp.y - job.y) })).filter(c => c.d <= job.radius).sort((a, b) => a.d - b.d);
          if (free.length) {
            const { sp, d } = free[0];
            sp.status = "ASSIGNED"; sp.job = job.id;
            job.state = "EN ROUTE"; job.sp = sp.id; job.matchedAt = now;
            s.matchTimes.push(now - job.created);
            push(`job.matched  ${job.id} → ${sp.id} · ${fmtKm(d)} away`, "match");
          } else if (job.radius >= MAX_RADIUS) {
            job.state = "UNMATCHED"; job.doneAt = now;
            push(`job.unmatched ${job.id} · nobody available, ops notified`, "warn");
          } else {
            job.radius = Math.min(job.radius + GROW, MAX_RADIUS); job.nextTry = now + 700;
            push(`search.widen ${job.id} · radius ${fmtKm(job.radius)}`, "warn");
          }
        } else if (job.state === "EN ROUTE") {
          const sp = s.sps.find(x => x.id === job.sp)!;
          const dx = job.x - sp.x, dy = job.y - sp.y, d = Math.hypot(dx, dy);
          if (d < 3) { job.state = "IN PROGRESS"; job.workStart = now; push(`job.started  ${job.id} · ${sp.id} on site`, "req"); }
          else { const k = Math.min(1, SPEED * dt / d); sp.x += dx * k; sp.y += dy * k; }
        } else if (job.state === "IN PROGRESS" && now - job.workStart! > WORK_MS) {
          const sp = s.sps.find(x => x.id === job.sp)!;
          sp.status = "AVAILABLE"; sp.job = undefined;
          job.state = "COMPLETED"; job.doneAt = now; s.completed++;
          push(`job.completed ${job.id} · receipt sent, rating requested`, "done");
        }
      }
      // let finished jobs fade off the map
      s.jobs = s.jobs.filter(j => !j.doneAt || now - j.doneAt < 2500);
      // render from a copy, never from the mutable ref
      setView({ sps: s.sps.map(x => ({ ...x })), jobs: s.jobs.map(j => ({ ...j })), matchTimes: [...s.matchTimes], completed: s.completed });
      raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, []);

  const request = (e: React.PointerEvent<SVGSVGElement>) => {
    const r = svg.current!.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width * W, y = (e.clientY - r.top) / r.height * H;
    const s = sim.current, now = performance.now();
    const id = `J-${String(++s.seq).padStart(3, "0")}`;
    s.jobs.push({ id, x, y, state: "SEARCHING", radius: START_RADIUS, created: now, nextTry: now + 450 });
    push(`job.requested ${id} · searching ${fmtKm(START_RADIUS)}`, "req");
  };

  const s = view;
  const active = s.jobs.filter(j => j.state !== "COMPLETED" && j.state !== "UNMATCHED").length;
  const avgMatch = s.matchTimes.length ? s.matchTimes.reduce((a, b) => a + b, 0) / s.matchTimes.length / 1000 : 0;
  const available = s.sps.filter(x => x.status === "AVAILABLE").length;

  return <div className="sim">
    <div className="sim-stage">
      <svg ref={svg} viewBox={`0 0 ${W} ${H}`} className="dispatch-map" onPointerDown={request} role="img" aria-label="Dispatch map. Click to request a job.">
        <defs><pattern id="streets" width="80" height="80" patternUnits="userSpaceOnUse"><path d="M80 0H0V80" fill="none" stroke="#ffffff0c" /></pattern></defs>
        <rect width={W} height={H} fill="url(#streets)" />
        <path d="M0 300 C200 260 340 380 520 320 S760 220 800 250" className="dm-road" />
        <path d="M260 0 C300 140 220 300 300 480" className="dm-road" />
        {s.jobs.map(j => <g key={j.id} className={`dm-job is-${j.state.toLowerCase().replace(" ", "-")}`}>
          {j.state === "SEARCHING" && <circle cx={j.x} cy={j.y} r={j.radius} className="dm-radius" />}
          {j.sp && j.state === "EN ROUTE" && (() => { const sp = s.sps.find(x => x.id === j.sp)!; return <line x1={sp.x} y1={sp.y} x2={j.x} y2={j.y} className="dm-route" />; })()}
          <rect x={j.x - 9} y={j.y - 9} width="18" height="18" rx="4" transform={`rotate(45 ${j.x} ${j.y})`} />
          <text x={j.x + 16} y={j.y - 12} className="dm-label">{j.id} · {j.state}</text>
        </g>)}
        {s.sps.map(sp => <g key={sp.id} className={`dm-sp is-${sp.status.toLowerCase().replace(" ", "-")}`}>
          <circle cx={sp.x} cy={sp.y} r="7" />
          <text x={sp.x + 11} y={sp.y + 4} className="dm-sp-label">{sp.id}</text>
        </g>)}
      </svg>
      <p className="sim-hint mono">CLICK ANYWHERE ON THE MAP TO REQUEST A JOB</p>
    </div>
    <aside className="sim-side">
      <div className="sim-stats">
        <div><b>{available}</b><span className="mono">AVAILABLE</span></div>
        <div><b>{active}</b><span className="mono">ACTIVE JOBS</span></div>
        <div><b>{s.completed}</b><span className="mono">COMPLETED</span></div>
        <div><b>{avgMatch ? `${avgMatch.toFixed(1)}s` : "—"}</b><span className="mono">AVG MATCH</span></div>
      </div>
      <div className="sim-controls">
        <button className={peak ? "on" : ""} aria-pressed={peak} onClick={() => { setPeak(!peak); reset(!peak); }}>{peak ? "● " : "○ "}LATE NIGHT (FEW ONLINE)</button>
        <button onClick={() => reset(peak)}>RESET</button>
      </div>
      <ol className="sim-log mono" aria-live="polite">{log.length ? log.map((l, i) => <li key={i + l.t + l.text} className={`is-${l.kind}`}><span>{l.t}</span>{l.text}</li>) : <li className="is-empty">Event log is empty. Request a job.</li>}</ol>
      <div className="sim-legend mono"><span><i className="lg-av" />AVAILABLE</span><span><i className="lg-as" />ASSIGNED</span><span><i className="lg-off" />OFF SHIFT</span><span><i className="lg-job" />JOB</span></div>
    </aside>
  </div>;
}
