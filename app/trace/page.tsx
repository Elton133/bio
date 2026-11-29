import type { Metadata } from "next";
import { headers } from "next/headers";
import { PageIntro } from "../_components/PageIntro";
import { TraceView } from "./TraceView";

export const metadata: Metadata = { title: "Trace", description: "How this page reached you: DNS, TCP, TLS and the server wait, measured live by your own browser." };

// Vercel region codes → cities. x-vercel-id looks like "cdg1::iad1::abc123" (edge::function::id).
const REGIONS: Record<string, string> = { arn1: "Stockholm", bom1: "Mumbai", cdg1: "Paris", cle1: "Cleveland", cpt1: "Cape Town", dub1: "Dublin", dxb1: "Dubai", fra1: "Frankfurt", gru1: "São Paulo", hkg1: "Hong Kong", hnd1: "Tokyo", iad1: "Washington, D.C.", icn1: "Seoul", kix1: "Osaka", lhr1: "London", pdx1: "Portland", sfo1: "San Francisco", sin1: "Singapore", syd1: "Sydney" };
const city = (code?: string) => (code ? REGIONS[code] ?? code.toUpperCase() : null);

export default async function Trace() {
  const id = (await headers()).get("x-vercel-id")?.split("::") ?? [];
  const vantage = { edge: city(id.length > 1 ? id[0] : undefined), fn: city(id.length > 2 ? id[1] : undefined) };
  return <main className="route-page trace-page">
    <PageIntro index="04" kicker="LIVE TRACE" title={<>HOW THIS PAGE<br /><span>REACHED YOU.</span></>} note="measured just now, by your own browser." />
    <TraceView vantage={vantage} />
  </main>;
}
