"use client";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { HugeiconsIcon } from "@hugeicons/react";
import { ArrowDown01Icon } from "@hugeicons/core-free-icons";

const roles = ["SOFTWARE ENGINEER", "PRODUCT BUILDER", "FOUNDER", "MOBILE ENGINEER"];

// The home <main>: renders the hero and runs the page's scroll animations; sections below come in as children.
export function HomeHero({ children }: { children: React.ReactNode }) {
  const [role, setRole] = useState(0);
  const root = useRef<HTMLElement>(null);
  useEffect(() => {
    const timer = setInterval(() => setRole(v => (v + 1) % roles.length), 2200);
    gsap.registerPlugin(ScrollTrigger);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return () => clearInterval(timer);
    const ctx = gsap.context(() => {
      gsap.from(".hero-title span", { yPercent: 110, rotate: 3, duration: 1.25, stagger: .09, ease: "power4.out", delay: .1 });
      gsap.to(".hero-title span:first-child", { xPercent: -14, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
      gsap.to(".hero-title span:last-child", { xPercent: 12, scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom top", scrub: 1 } });
      gsap.fromTo(".manifesto h2", { scale: .82 }, { scale: 1, scrollTrigger: { trigger: ".manifesto", start: "top bottom", end: "center center", scrub: 1 } });
      gsap.utils.toArray<HTMLElement>(".reveal").forEach(el => gsap.from(el, { y: 40, opacity: 0, duration: .9, ease: "power3.out", scrollTrigger: { trigger: el, start: "top 88%" } }));
    }, root);
    return () => { clearInterval(timer); ctx.revert(); };
  }, []);

  return <main ref={root} className="home">
    <section className="hero"><div className="hero-meta mono"><span>ACCRA, GHANA</span><span>05°33&apos;N / 00°11&apos;W</span></div><h1 className="hero-title"><span>ELTON</span><span>JOHN</span><span>MORDEN</span></h1><div className="identity"><span className="identity-label mono">CURRENT MODE /</span><AnimatePresence mode="wait"><motion.span key={role} initial={{ y: 18, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -18, opacity: 0 }}>{roles[role]}</motion.span></AnimatePresence></div><p className="scribble hero-note">systems over screens.<br /><em>but good screens matter too.</em></p><div className="scroll-cue mono"><HugeiconsIcon icon={ArrowDown01Icon} size={18} /> SCROLL TO INSPECT</div></section>
    {children}
  </main>;
}
