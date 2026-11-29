import type { SystemMap, SystemNode } from "../_data/systems";

const H = 70; // node height in viewBox units

// Elbow path between two node centres: horizontal-first for wide gaps, vertical-first for tall ones.
function route(a: SystemNode, b: SystemNode) {
  const dx = Math.abs(b.x - a.x), dy = Math.abs(b.y - a.y);
  if (dy === 0) { const mx = (a.x + b.x) / 2; return { d: `M${a.x} ${a.y}H${b.x}`, lx: mx, ly: a.y - 12, anchor: "middle" as const }; }
  if (dx >= dy) { const mx = (a.x + b.x) / 2; return { d: `M${a.x} ${a.y}H${mx}V${b.y}H${b.x}`, lx: mx + 10, ly: (a.y + b.y) / 2 + 4, anchor: "start" as const }; }
  const my = (a.y + b.y) / 2;
  return { d: `M${a.x} ${a.y}V${my}H${b.x}V${b.y}`, lx: (a.x + b.x) / 2 + 8, ly: my - 8, anchor: "start" as const };
}

/** Blueprint-style system map. `compact` drops sub-labels and edge labels for small card previews. */
export function SystemDiagram({ map, slug, title, compact = false }: { map: SystemMap; slug: string; title: string; compact?: boolean }) {
  const byId = Object.fromEntries(map.nodes.map(n => [n.id, n]));
  const edges = map.edges.map((e, i) => ({ ...e, i, ...route(byId[e.from], byId[e.to]) }));
  return (
    <svg className={`system${compact ? " system--compact" : ""}`} viewBox="0 0 1000 560" role="img" aria-label={`${title} system map: ${map.caption}`}>
      <defs>
        <pattern id={`grid-${slug}${compact ? "c" : ""}`} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" className="system-grid" /></pattern>
      </defs>
      <rect width="1000" height="560" fill={`url(#grid-${slug}${compact ? "c" : ""})`} />
      {edges.map(e => <path key={`p${e.i}`} id={`sys-${slug}-e${e.i}${compact ? "c" : ""}`} d={e.d} className="system-edge" />)}
      {!compact && edges.filter(e => e.label).map(e => <text key={`l${e.i}`} x={e.lx} y={e.ly} textAnchor={e.anchor} className="system-edge-label">{e.label}</text>)}
      {edges.map(e => <circle key={`c${e.i}`} r={compact ? 6 : 4.5} className="system-packet">
        <animateMotion dur={`${2.6 + (e.i % 3) * .7}s`} begin={`${(e.i * .45).toFixed(2)}s`} repeatCount="indefinite"><mpath href={`#sys-${slug}-e${e.i}${compact ? "c" : ""}`} /></animateMotion>
      </circle>)}
      {map.nodes.map(n => {
        const w = n.w ?? 200;
        return <g key={n.id} className={`system-node${n.core ? " is-core" : ""}`} transform={`translate(${n.x - w / 2} ${n.y - H / 2})`}>
          <rect width={w} height={H} rx="10" />
          {!compact && <><path d="M0 12V0H12" className="system-tick" /><path d={`M${w - 12} ${H}H${w}V${H - 12}`} className="system-tick" /></>}
          <text x={w / 2} y={compact || !n.sub ? H / 2 + 8 : H / 2 - 2} textAnchor="middle" className="system-label">{n.label}</text>
          {!compact && n.sub && <text x={w / 2} y={H / 2 + 20} textAnchor="middle" className="system-sub">{n.sub}</text>}
        </g>;
      })}
    </svg>
  );
}
