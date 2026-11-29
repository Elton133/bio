import { PageIntro } from "../_components/PageIntro";
import { LabTabs } from "./LabTabs";

export default function Lab() {
  return <main className="route-page lab-page">
    <PageIntro index="02" kicker="SYSTEMS LAB" title={<>SYSTEMS YOU<br /><span>CAN POKE AT.</span></>} note="the ideas behind my work, running live." />
    <LabTabs />
  </main>;
}
