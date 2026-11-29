// External content pulled in at build time and refreshed hourly.
// If a source is unreachable the site renders without it instead of failing.

const HOUR = 3600;
export const SUBSTACK_URL = "https://eltonmorden.substack.com";
export const GITHUB_USER = "Elton133";
// Tag a repo with this topic on GitHub to feature it on /work.
export const GITHUB_TOPIC = "portfolio";
// Never shown, even if tagged: projects whose code is kept private on purpose, plus throwaway repos.
const GITHUB_EXCLUDE = ["speakup", "v0-grievance-management-system", "bookish-octo-funicular"];

export type ExternalPost = { title: string; url: string; date: string; summary: string; source: "SUBSTACK" | "LINKEDIN" };
export type Repo = { name: string; title: string; description: string; url: string; homepage: string | null; language: string | null; stars: number; updated: string };

const decode = (s: string) => s
  .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
  .replace(/&#(\d+);/g, (_, n) => String.fromCharCode(Number(n)))
  .replace(/&amp;/g, "&").replace(/&quot;/g, "\"").replace(/&#39;|&apos;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">")
  .trim();
const tag = (xml: string, name: string) => decode(xml.match(new RegExp(`<${name}>([\\s\\S]*?)</${name}>`))?.[1] ?? "");

// YYYY.MM.DD, matching the dates used for on-site notes
export const dotDate = (d: Date) => `${d.getUTCFullYear()}.${String(d.getUTCMonth() + 1).padStart(2, "0")}.${String(d.getUTCDate()).padStart(2, "0")}`;

export async function getSubstackPosts(): Promise<ExternalPost[]> {
  try {
    const res = await fetch(`${SUBSTACK_URL}/feed`, { next: { revalidate: HOUR } });
    if (!res.ok) return [];
    const xml = await res.text();
    return [...xml.matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([, item]) => ({
      title: tag(item, "title"),
      url: tag(item, "link"),
      date: dotDate(new Date(tag(item, "pubDate"))),
      summary: tag(item, "description"),
      source: "SUBSTACK" as const,
    })).filter(p => p.title && p.url);
  } catch {
    return [];
  }
}

type GitHubRepo = { name: string; description: string | null; html_url: string; homepage: string | null; language: string | null; stargazers_count: number; pushed_at: string; fork: boolean; archived: boolean; topics?: string[] };

const prettify = (name: string) => name.replace(/[-_]+/g, " ").replace(/\b\w/g, c => c.toUpperCase());

export async function getFeaturedRepos(limit = 9): Promise<{ repos: Repo[]; curated: boolean }> {
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: HOUR },
    });
    if (!res.ok) return { repos: [], curated: false };
    const all = (await res.json()) as GitHubRepo[];
    const own = all.filter(r => !r.fork && !r.archived && r.name !== GITHUB_USER && !GITHUB_EXCLUDE.includes(r.name));
    const tagged = own.filter(r => r.topics?.includes(GITHUB_TOPIC));
    // Until repos are tagged, fall back to recent projects that have a live demo.
    const picked = tagged.length ? tagged : own.filter(r => r.homepage && !/test/i.test(r.name));
    return {
      curated: tagged.length > 0,
      repos: picked.slice(0, limit).map(r => ({
        name: r.name,
        title: prettify(r.name),
        description: r.description ?? "",
        url: r.html_url,
        homepage: r.homepage || null,
        language: r.language,
        stars: r.stargazers_count,
        updated: r.pushed_at.slice(0, 4),
      })),
    };
  } catch {
    return { repos: [], curated: false };
  }
}

export type GitHubStats = { publicRepos: number; since: string; followers: number };

export async function getGitHubStats(): Promise<GitHubStats | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: HOUR },
    });
    if (!res.ok) return null;
    const u = (await res.json()) as { public_repos: number; created_at: string; followers: number };
    return { publicRepos: u.public_repos, since: u.created_at.slice(0, 4), followers: u.followers };
  } catch {
    return null;
  }
}

export type GitHubActivity = { repo: string; url: string; kind: string; date: string };
const activityKinds: Record<string, string> = { PushEvent: "PUSHED TO", PullRequestEvent: "PULL REQUEST ON", CreateEvent: "CREATED" };

// Most recent public push, pull request or new repo/branch.
export async function getLatestActivity(): Promise<GitHubActivity | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/events/public?per_page=30`, {
      headers: { Accept: "application/vnd.github+json" },
      next: { revalidate: HOUR },
    });
    if (!res.ok) return null;
    const events = (await res.json()) as { type: string; repo: { name: string }; created_at: string }[];
    // Activity on other organisations' repos is left out on purpose.
    const hidden = ["Picarview"];
    const e = events.find(x => x.type in activityKinds && !hidden.includes(x.repo.name.split("/")[0]));
    if (!e) return null;
    const [owner, name] = e.repo.name.split("/");
    return { repo: owner === GITHUB_USER ? name : e.repo.name, url: `https://github.com/${e.repo.name}`, kind: activityKinds[e.type], date: dotDate(new Date(e.created_at)) };
  } catch {
    return null;
  }
}

// ---------- GitHub contributions + repo stats ----------
export type ContributionDay = { date: string; count: number; level: 0 | 1 | 2 | 3 | 4 };
export type Contributions = {
  days: ContributionDay[];               // oldest first, ~1 year
  total: number;
  currentStreak: number;
  longestStreak: number;
  best: ContributionDay | null;
  activeDays: number;
  weekdays: number[];                    // totals Mon..Sun
};

// GitHub has no unauthenticated API for the calendar, but serves it as a public HTML fragment.
export async function getContributions(): Promise<Contributions | null> {
  try {
    const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions`, { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: HOUR } });
    if (!res.ok) return null;
    const html = await res.text();
    const counts = new Map<string, number>();
    for (const [, id, text] of html.matchAll(/<tool-tip[^>]*for="([^"]+)"[^>]*>([^<]*)</g)) {
      const n = text.match(/^(\d[\d,]*) contribution/);
      counts.set(id, n ? Number(n[1].replace(/,/g, "")) : 0);
    }
    const days: ContributionDay[] = [];
    for (const [tag] of html.matchAll(/<td[^>]*data-date="[^"]+"[^>]*>/g)) {
      const date = tag.match(/data-date="([^"]+)"/)?.[1];
      const id = tag.match(/id="([^"]+)"/)?.[1];
      const level = Number(tag.match(/data-level="(\d)"/)?.[1] ?? 0) as ContributionDay["level"];
      if (date && id) days.push({ date, count: counts.get(id) ?? 0, level });
    }
    if (!days.length) return null;
    days.sort((a, b) => a.date.localeCompare(b.date));
    let longest = 0, run = 0;
    for (const d of days) { run = d.count > 0 ? run + 1 : 0; longest = Math.max(longest, run); }
    // current streak counts back from today; a quiet today doesn't break it yet
    let current = 0;
    for (let i = days.length - 1; i >= 0; i--) {
      if (days[i].count > 0) current++;
      else if (i === days.length - 1) continue;
      else break;
    }
    const weekdays = [0, 0, 0, 0, 0, 0, 0];
    for (const d of days) weekdays[(new Date(`${d.date}T00:00:00Z`).getUTCDay() + 6) % 7] += d.count;
    const best = days.reduce<ContributionDay | null>((m, d) => (!m || d.count > m.count ? d : m), null);
    return { days, total: days.reduce((a, d) => a + d.count, 0), currentStreak: current, longestStreak: longest, best, activeDays: days.filter(d => d.count > 0).length, weekdays };
  } catch {
    return null;
  }
}

export type RepoStats = { languages: { name: string; count: number }[]; stars: number; ownRepos: number };

export async function getRepoStats(): Promise<RepoStats | null> {
  try {
    const res = await fetch(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner`, { headers: { Accept: "application/vnd.github+json" }, next: { revalidate: HOUR } });
    if (!res.ok) return null;
    const repos = (await res.json()) as { fork: boolean; language: string | null; stargazers_count: number }[];
    const own = repos.filter(r => !r.fork);
    const tally = new Map<string, number>();
    for (const r of own) if (r.language) tally.set(r.language, (tally.get(r.language) ?? 0) + 1);
    const languages = [...tally].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
    return { languages, stars: own.reduce((a, r) => a + r.stargazers_count, 0), ownRepos: own.length };
  } catch {
    return null;
  }
}

// All-time total: GitHub serves one calendar per year, so add up every year since the account was created.
export async function getAllTimeContributions(): Promise<{ total: number; since: number; byYear: { year: number; total: number }[] } | null> {
  try {
    const user = await fetch(`https://api.github.com/users/${GITHUB_USER}`, { headers: { Accept: "application/vnd.github+json" }, next: { revalidate: HOUR } });
    if (!user.ok) return null;
    const since = Number(((await user.json()) as { created_at: string }).created_at.slice(0, 4));
    const now = new Date().getUTCFullYear();
    const years = Array.from({ length: now - since + 1 }, (_, i) => since + i);
    const byYear = await Promise.all(years.map(async year => {
      const res = await fetch(`https://github.com/users/${GITHUB_USER}/contributions?from=${year}-01-01&to=${year}-12-31`, { headers: { "User-Agent": "Mozilla/5.0" }, next: { revalidate: HOUR } });
      if (!res.ok) throw new Error(`calendar ${year}: ${res.status}`);
      const html = await res.text();
      let total = 0;
      for (const [, n] of html.matchAll(/<tool-tip[^>]*>(\d[\d,]*) contribution/g)) total += Number(n.replace(/,/g, ""));
      return { year, total };
    }));
    return { total: byYear.reduce((a, y) => a + y.total, 0), since, byYear };
  } catch {
    return null;
  }
}
