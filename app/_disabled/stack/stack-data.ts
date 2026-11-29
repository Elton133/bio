// Builds the stack matrix from real data: each project's `tech` list in site.ts, plus roles below.
import { projects } from "../../_data/site";

export const LAYERS = ["INTERFACES", "STATE & DATA FLOW", "BACKEND & REAL-TIME", "DATA & CONTENT", "CLOUD & DELIVERY", "AI", "TOOLING & INTEGRATIONS"] as const;
export type Layer = (typeof LAYERS)[number];

const LAYER_OF: Record<string, Layer> = {
  "React": "INTERFACES", "Next.js": "INTERFACES", "React Native": "INTERFACES", "Expo": "INTERFACES", "Expo Router": "INTERFACES", "TypeScript": "INTERFACES", "Tailwind CSS": "INTERFACES", "NativeWind": "INTERFACES", "Motion": "INTERFACES", "KaTeX": "INTERFACES",
  "Zustand": "STATE & DATA FLOW", "TanStack Query": "STATE & DATA FLOW", "React Hook Form": "STATE & DATA FLOW", "Zod": "STATE & DATA FLOW", "MMKV": "STATE & DATA FLOW",
  "Node.js": "BACKEND & REAL-TIME", "REST APIs": "BACKEND & REAL-TIME", "Socket.IO": "BACKEND & REAL-TIME", "Rust": "BACKEND & REAL-TIME", "Tokio": "BACKEND & REAL-TIME", "rustls": "BACKEND & REAL-TIME", "hickory-proto": "BACKEND & REAL-TIME", "httparse": "BACKEND & REAL-TIME", "ts-rs": "BACKEND & REAL-TIME",
  "Supabase": "DATA & CONTENT", "PostgreSQL": "DATA & CONTENT", "Strapi": "DATA & CONTENT", "Firebase": "DATA & CONTENT", "DynamoDB": "DATA & CONTENT", "Cloudinary": "DATA & CONTENT",
  "Vercel": "CLOUD & DELIVERY", "Railway": "CLOUD & DELIVERY", "EAS": "CLOUD & DELIVERY", "AWS": "CLOUD & DELIVERY",
  "Voyage AI": "AI",
  "Sentry": "TOOLING & INTEGRATIONS", "Vitest": "TOOLING & INTEGRATIONS", "tsx": "TOOLING & INTEGRATIONS", "Google Tag Manager": "TOOLING & INTEGRATIONS", "Paystack": "TOOLING & INTEGRATIONS", "Location Services": "TOOLING & INTEGRATIONS",
};

const ROLES = [
  { id: "global-icons", name: "Global Icons", short: "GLOBAL ICONS", year: 2026, kind: "ROLE" as const, tech: ["AWS", "DynamoDB", "Voyage AI"] },
  { id: "partechnologies", name: "Partechnologies", short: "PARTECH", year: 2024, kind: "ROLE" as const, tech: ["React", "Zustand", "Socket.IO"] },
];

const normalise = (t: string) => t.replace(/\s+v?\d+(\.\d+)*$/i, "").trim();

export type StackSource = { id: string; name: string; short: string; year: number; kind: "PROJECT" | "ROLE"; href?: string; accent?: string };
export type StackTool = { name: string; layer: Layer | "OTHER"; uses: string[]; first: number };

export function buildStack() {
  const sources: StackSource[] = [
    ...projects.filter(p => p.tech.length).map(p => ({ id: p.slug, name: p.name, short: p.name.length > 10 ? p.name.split(" ")[0] : p.name, year: Number(p.year), kind: "PROJECT" as const, href: `/work/${p.slug}`, accent: p.accent })),
    ...ROLES.map(r => ({ id: r.id, name: r.name, short: r.short, year: r.year, kind: r.kind })),
  ];
  const techOf: Record<string, string[]> = Object.fromEntries([
    ...projects.map(p => [p.slug, p.tech.map(normalise)]),
    ...ROLES.map(r => [r.id, r.tech]),
  ]);
  const tools = new Map<string, StackTool>();
  for (const s of sources) for (const t of techOf[s.id] ?? []) {
    const tool = tools.get(t) ?? { name: t, layer: LAYER_OF[t] ?? "OTHER", uses: [], first: s.year };
    if (!tool.uses.includes(s.id)) tool.uses.push(s.id);
    tool.first = Math.min(tool.first, s.year);
    tools.set(t, tool);
  }
  return { sources, tools: [...tools.values()] };
}
