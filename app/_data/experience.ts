// Experience on the home page, newest first. Keep in step with timeline.ts.
export type Experience = { when: string; kind: "EMPLOYMENT" | "FOUNDER" | "INTERNSHIP" | "EDUCATION"; org: string; role: string; summary: string; points?: string[]; href?: string; now?: boolean };

export const experience: Experience[] = [
  { when: "2026 — PRESENT", kind: "EMPLOYMENT", org: "Global Icons", role: "Software Engineer / AI Backend Engineering", now: true,
    summary: "Production software in an established engineering team, increasingly across backend, cloud and AI-enabled systems.",
    points: ["Products for Transport for Ghana, including Tap n' Go, GoRide and GoDriver", "Contributed the caching system for Ghana's National Service Scheme (NSS)", "Moveet: rides, deliveries and food in one app"] },
  { when: "2026 — PRESENT", kind: "FOUNDER", org: "Beagine", role: "Founder & Software Engineer", now: true, href: "/work/beagine",
    summary: "A real-time service marketplace and dispatch platform for skilled workers in Ghana, built with a six-person team.",
    points: ["Customer, specialist, vendor and operations experiences around one shared job state", "Location-based discovery, booking, live job tracking, payments and ratings", "React Native, Expo, TypeScript, Node.js, Supabase, Socket.IO"] },
  { when: "OCT 2025", kind: "EMPLOYMENT", org: "Touch Stack Technologies", role: "Frontend Developer",
    summary: "Developed and maintained client-facing web products, CMS-backed applications, backend integrations and production deployment infrastructure." },
  { when: "AUG 2025", kind: "INTERNSHIP", org: "Stanbic Bank Ghana", role: "Intern",
    summary: "Exposure to structured corporate processes, customer-facing operations and how large organisations serve people." },
  { when: "DEC 2024 — MAR 2025", kind: "INTERNSHIP", org: "Partechnologies & Consult", role: "Frontend Engineer Intern",
    summary: "Led frontend development of a deal-sourcing platform with React, Zustand and Socket.io, and documented its architecture and technical decisions." },
  { when: "2022 — 2026", kind: "EDUCATION", org: "Regional Maritime University", role: "BSc Information Technology",
    summary: "Finished top of the class, with SGMS, a full-stack grievance management system, as the final-year project.", href: "/work/sgms",
    points: ["Best Graduating Student, Information Technology (2026)", "AWS Certified Cloud Practitioner, via AWS re/Start with AmaliTech (2025)"] },
];
