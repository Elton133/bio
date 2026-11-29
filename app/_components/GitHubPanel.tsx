import type { Contributions, RepoStats } from "../_lib/feeds";

const CELL = 14, GAP = 4, STEP = CELL + GAP, LEFT = 34, TOP = 26;
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const WEEKDAYS = ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"];
const PLURAL = ["mondays", "tuesdays", "wednesdays", "thursdays", "fridays", "saturdays", "sundays"];
const fmt = (n: number) => n.toLocaleString("en-GB");
const longDate = (d: string) => new Date(`${d}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Contribution heatmap + stats, drawn in the site's own blueprint style. Server-rendered, no client JS. */
export function GitHubPanel({ c, repos, user, allTime }: { c: Contributions; repos: RepoStats | null; user: string; allTime: { total: number; since: number; byYear: { year: number; total: number }[] } | null }) {
  // GitHub columns start on Sunday; offset the first day so weeks line up.
  const offset = new Date(`${c.days[0].date}T00:00:00Z`).getUTCDay();
  const cells = c.days.map((d, i) => ({ ...d, col: Math.floor((i + offset) / 7), row: (i + offset) % 7 }));
  const cols = cells[cells.length - 1].col + 1;
  const width = LEFT + cols * STEP, height = TOP + 7 * STEP;
  // label the first column of each month, skipping a label that would crowd the previous one
  const months: typeof cells = [];
  for (let i = 0; i < cells.length; i++) {
    const d = cells[i];
    if (i > 0 && d.date.slice(5, 7) === cells[i - 1].date.slice(5, 7)) continue;
    const col = d.row === 0 || i === 0 ? d.col : d.col + 1;
    if (months.length && col - months[months.length - 1].col < 3) { if (months.length === 1 && months[0] === cells[0]) months.pop(); else continue; }
    months.push({ ...d, col });
  }
  const best = cells.find(d => d.date === c.best?.date);
  const bestRight = best ? best.col > cols / 2 : false;
  const maxWeekday = Math.max(...c.weekdays, 1);
  const busiestWeekday = c.weekdays.indexOf(Math.max(...c.weekdays));
  const langTotal = repos ? repos.languages.reduce((a, l) => a + l.count, 0) : 0;
  const langs = repos ? repos.languages.slice(0, 5) : [];
  const other = repos ? langTotal - langs.reduce((a, l) => a + l.count, 0) : 0;

  const stats = [
    ...(allTime ? [{ value: fmt(allTime.total), label: `contributions all time, since ${allTime.since}`, years: allTime.byYear }] : []),
    { value: fmt(c.total), label: "in the last 12 months" },
    { value: fmt(c.activeDays), label: "days with at least one commit" },
    { value: `${c.longestStreak}d`, label: "longest streak" },
    { value: `${c.currentStreak}d`, label: "current streak" },
    ...(repos ? [{ value: String(repos.ownRepos), label: "repositories of my own" }, { value: String(repos.stars), label: "stars across them" }] : []),
  ];

  return <div className="gh">
    <dl className={`gh-stats${allTime ? " has-all-time" : ""}`}>{stats.map(s => <div key={s.label}><dt className="mono">{s.label}</dt><dd>{s.value}</dd>{"years" in s && s.years && <p className="gh-years mono">{s.years.filter(y => y.total > 0).map(y => <span key={y.year}>{y.year} · {fmt(y.total)}</span>)}</p>}</div>)}</dl>

    <figure className="gh-map">
      <div className="gh-map-scroll">
        <svg viewBox={`0 0 ${width + 10} ${height + 6}`} role="img" aria-label={`${fmt(c.total)} GitHub contributions in the last 12 months, most on ${c.best ? longDate(c.best.date) : "—"}`}>
          {months.map(m => <text key={m.date} x={LEFT + m.col * STEP} y={14} className="gh-axis">{MONTHS[Number(m.date.slice(5, 7)) - 1]}</text>)}
          {[1, 3, 5].map(r => <text key={r} x={0} y={TOP + r * STEP + 11} className="gh-axis">{["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"][r]}</text>)}
          {cells.map(d => <rect key={d.date} x={LEFT + d.col * STEP} y={TOP + d.row * STEP} width={CELL} height={CELL} rx="3" className={`gh-cell l${d.level}`}>
            <title>{`${d.count} contribution${d.count === 1 ? "" : "s"} · ${longDate(d.date)}`}</title>
          </rect>)}
          {best && <circle cx={LEFT + best.col * STEP + CELL / 2} cy={TOP + best.row * STEP + CELL / 2} r={CELL} className="gh-ring" />}
        </svg>
        {best && c.best && <p className={`gh-annot scribble${bestRight ? " is-right" : ""}`} style={{ left: `${((LEFT + best.col * STEP + CELL / 2) / (width + 10)) * 100}%` }}>best day: {c.best.count} commits</p>}
      </div>
      <figcaption className="mono">
        <span>LAST 12 MONTHS · REFRESHED HOURLY</span>
        <span className="gh-legend">LESS {[0, 1, 2, 3, 4].map(l => <i key={l} className={`gh-cell l${l}`} />)} MORE</span>
      </figcaption>
    </figure>

    <div className="gh-row">
      {repos && <section className="gh-card gh-langs">
        <p className="mono">WHAT I WRITE IN · BY REPOSITORY</p>
        <div className="gh-bar">{langs.map((l, i) => <span key={l.name} className={`gh-seg s${i}`} style={{ flexGrow: l.count }} title={`${l.name}: ${l.count}`} />)}{other > 0 && <span className="gh-seg s-other" style={{ flexGrow: other }} />}</div>
        <ol>{langs.map((l, i) => <li key={l.name}><i className={`gh-seg s${i}`} /><b>{l.name}</b><span className="mono">{l.count} REPOS · {Math.round(l.count / langTotal * 100)}%</span></li>)}
          {other > 0 && <li><i className="gh-seg s-other" /><b>Everything else</b><span className="mono">{other} REPOS · {Math.round(other / langTotal * 100)}%</span></li>}</ol>
      </section>}
      <section className="gh-card gh-rhythm">
        <p className="mono">WHEN I SHIP · CONTRIBUTIONS BY WEEKDAY</p>
        <div className="gh-bars">{c.weekdays.map((v, i) => <div key={WEEKDAYS[i]} className={i === busiestWeekday ? "is-top" : undefined}>
          <span className="mono">{v}</span><i style={{ height: `${Math.max(4, v / maxWeekday * 100)}%` }} /><b className="mono">{WEEKDAYS[i]}</b>
        </div>)}</div>
        <p className="gh-note scribble">{PLURAL[busiestWeekday]} do the heavy lifting.</p>
      </section>
    </div>
    <a className="gh-link mono" href={`https://github.com/${user}`} target="_blank" rel="noreferrer">SEE IT ALL ON GITHUB · @{user.toUpperCase()} ↗</a>
  </div>;
}
