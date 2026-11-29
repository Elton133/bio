// Disabled: not routed (see README.md). Move this folder to app/stack to re-enable.
import { PageIntro } from "../../_components/PageIntro";
import { buildStack } from "./stack-data";
import { StackMatrix } from "./StackMatrix";

export default function Stack() {
  const { sources, tools } = buildStack();
  return <main className="route-page stack-page">
    <PageIntro index="04" kicker="THE WIRING" title={<>WHAT&apos;S WIRED<br /><span>TO WHAT.</span></>} note="every tool, traced to where it earned its place." />
    <StackMatrix sources={sources} tools={tools} />
  </main>;
}
