// Experience on the home page, newest first. Keep in step with timeline.ts.
export type Experience = { when: string; kind: "EMPLOYMENT" | "FOUNDER" | "INTERNSHIP" | "EDUCATION"; org: string; role: string; summary: string; points?: string[]; href?: string; now?: boolean };

export const experience: Experience[] = [
  { when: "2026 — PRESENT", kind: "EMPLOYMENT", org: "Global Icons", role: "Software Engineer / AI Backend Engineering", now: true,
    summary: "Client-facing products, internal systems and AI initiatives, increasingly across backend, cloud and AI-enabled work.",
    points: ["NIA profile verification", "AWS and DynamoDB work", "Embedding generation and caching with Voyage AI", "AI-assisted project management and administrative workflows", "Caching system for Ghana's National Service Scheme (NSS)", "Production engineering and application support"] },
  { when: "2026 — PRESENT", kind: "FOUNDER", org: "Beagine", role: "Founder / CEO & Technology Lead", now: true, href: "/work/beagine",
    summary: "A managed service marketplace and dispatch platform for skilled workers in Ghana. I lead product direction, technology and the team.",
    points: ["Customer and specialist mobile apps, vendor tools and an operations dashboard around one shared job", "Location-based discovery, booking, real-time communication, payments and verification", "Team structure, governance, partnerships and the realities of building before revenue"] },
  { when: "2025 — 2026", kind: "EMPLOYMENT", org: "Touch Stack Technologies", role: "Frontend Developer & Project Maintainer",
    summary: "Developed and maintained client products, handled technical issues and production deployments, and turned business requirements into working applications." },
  { when: "2025", kind: "INTERNSHIP", org: "Stanbic Bank Ghana", role: "Intern",
    summary: "Exposure to a corporate financial-services environment: structured processes, customer-facing operations and how large organisations serve people." },
  { when: "2024 — 2025", kind: "INTERNSHIP", org: "Partechnologies & Consult", role: "Frontend Engineer Intern",
    summary: "Led frontend development of a deal-sourcing platform with React, Zustand and Socket.io, and documented its architecture and technical decisions." },
  { when: "2022 — 2026", kind: "EDUCATION", org: "Regional Maritime University", role: "BSc Information Technology",
    summary: "Graduated as Best Graduating Student in Information Technology, with SGMS, a full-stack grievance management system, as the final-year project.", href: "/work/sgms",
    points: ["Best Graduating Student, Information Technology", "AWS Certified Cloud Practitioner, July 2025 (valid to 2028)"] },
];
