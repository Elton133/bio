// Who Elton is, in one place. The home page reads everything that isn't a project or a role from here.

export type Status = "ACTIVE" | "EARLY STAGE" | "EXPLORING";

export const profile = {
  name: "Elton John Morden",
  tagline: "ENGINEER. FOUNDER. PRODUCT BUILDER.",
  positioning: { lead: "I build things,", accent: "and make them work in the real world." },
  intro: "I'm a Ghanaian software engineer and founder. I work across the whole journey of a product: finding the problem, understanding the people who have it, engineering the system, and figuring out what it takes to keep it alive once it ships.",
  dimensions: [
    { label: "ENGINEERING", copy: "Production web and mobile apps, and the systems behind them." },
    { label: "FOUNDING", copy: "Building Beagine from the ground up, and helping start Skill Academy." },
    { label: "PRODUCT", copy: "Turning loose ideas and business needs into things people can use." },
    { label: "LEADERSHIP", copy: "Coordinating teams, mentoring developers, owning the outcome." },
  ],
  nowBuilding: { label: "Beagine", href: "/work/beagine" },
  facts: [
    { label: "BASED", value: "Accra, Ghana" },
    { label: "ENGINEERING AT", value: "Global Icons" },
    { label: "FOUNDER & CEO", value: "Beagine" },
    { label: "STUDIED", value: "BSc IT, Regional Maritime University" },
    { label: "AWARD", value: "Best Graduating Student, IT" },
    { label: "CERTIFIED", value: "AWS Cloud Practitioner, 2025–2028" },
  ],
  ventures: [
    { name: "Beagine", role: "Founder / CEO & Technology Lead", status: "ACTIVE" as Status, href: "/work/beagine", site: "https://beagine.com",
      copy: "A managed service marketplace for Ghana. Customers find nearby skilled workers, book, talk and pay in one place; specialists, vendors and operations each get their own tools. Not a directory of artisans: infrastructure for getting real-world jobs done.",
      owns: ["Product direction", "Technology & engineering", "Team & investment"] },
    { name: "Skill Academy", role: "Part of the team", status: "EARLY STAGE" as Status,
      copy: "Helping people learn practical skills through real work and get into industries they would otherwise struggle to enter.",
      owns: [] as string[] },
  ],
  explorations: [
    { name: "SpeakUp", copy: "A faith-informed conversation platform.", status: "EARLY STAGE" as Status, href: "/work/speakup" },
    { name: "Digital identity wallet", copy: "Ghana Card, NHIS and driver's licence in one wallet, shared selectively by QR.", status: "EXPLORING" as Status },
    { name: "AI internal tools", copy: "Agents that help with operations, testing, administration and development.", status: "EXPLORING" as Status },
  ],
  capabilities: [
    { area: "FRONTEND", items: ["React", "Next.js", "TypeScript", "JavaScript", "Tailwind CSS"] },
    { area: "MOBILE", items: ["React Native", "Expo", "Expo EAS"] },
    { area: "BACKEND", items: ["Java", "Spring Boot", "REST APIs", "Socket.IO", "Node.js"] },
    { area: "DATA", items: ["PostgreSQL", "Supabase", "MongoDB", "SQLite", "DynamoDB"] },
    { area: "CLOUD & DELIVERY", items: ["AWS", "Vercel", "Docker basics", "Git", "Linux"] },
    { area: "AI / ML FUNDAMENTALS", items: ["Transformers from scratch", "BPE tokenization", "Attention", "Backpropagation & Adam", "Embeddings"] },
    { area: "SYSTEMS & NETWORKING", items: ["DNS", "TCP", "TLS", "HTTP/1.1 & HTTP/2", "Rust (in progress)"] },
    { area: "CONTENT", items: ["Strapi"] },
    { area: "AI-ASSISTED", items: ["Claude", "Codex", "Cursor", "Ollama", "Voyage AI"] },
  ],
  principles: [
    { title: "Build it, then talk about it.", copy: "Ideas are cheap until they become a product, a system or an organisation someone can actually use.", source: "VALUE" },
    { title: "Solve the problem in front of you.", copy: "Technology should answer a real need, not exist because it was interesting to build.", source: "VALUE" },
    { title: "Own what happens after launch.", copy: "Maintenance, reliability and operations are part of the job. Shipping is the start of ownership, not the end.", source: "VALUE" },
    { title: "Bring people with you.", copy: "Products are built by teams. Creating opportunities and growing people is part of building anything that lasts.", source: "VALUE" },
  ],
  leadership: [
    "Coordinating developers and assigning responsibilities across teams",
    "Mentoring people in AI-assisted development",
    "Working with founders and stakeholders to sharpen product ideas",
    "Assessing technical feasibility for a legal-sector startup",
    "Taking part in business and partnership discussions",
  ],
  offTheClock: [
    { title: "Trumpet", copy: "I read music and keep working on tone, articulation, range and speed." },
    { title: "Design", copy: "Typography, colour, hierarchy and how identity shapes what people believe about a product." },
    { title: "Learning", copy: "Systems, business and personal growth. Less scrolling, more reading." },
  ],
  featured: ["beagine", "token", "packet"],
  contact: {
    pitch: "A product that needs building, a system that needs untangling, or an idea that needs an engineer who also thinks about the business. Bring the problem.",
    email: "eltonmorden029@gmail.com",
    links: [
      { label: "GITHUB", href: "https://github.com/Elton133" },
      { label: "SUBSTACK", href: "https://eltonmorden.substack.com" },
      { label: "INSTAGRAM", href: "https://instagram.com/_.el_ton" },
    ],
  },
};

export const about = {
  bio: [
    "I'm a Ghanaian software engineer, founder and product builder, interested in where technology, business and real problems meet.",
    "I studied Information Technology at Regional Maritime University, where I graduated as Best Graduating Student in IT, and I'm an AWS Certified Cloud Practitioner. My strongest ground is frontend and application development, React, Next.js, React Native and TypeScript, but I don't want to be defined by a framework. I want to understand the systems behind the screens, which is why my work keeps moving into backend, cloud and AI-enabled engineering at Global Icons.",
    "Outside my day job I'm building Beagine, a managed service marketplace that coordinates real-world jobs in Ghana the way ride-hailing coordinates transport. That has taught me as much about team structure, governance, partnerships and building before revenue as it has about software.",
    "What ties it together is simple: I like building things and making them work in the real world. Code is how I do most of that, but not all of it.",
  ],
  journey: [
    { step: "Find the problem", copy: "Notice where people are working around something broken." },
    { step: "Understand the people", copy: "Learn who has the problem and why it exists." },
    { step: "Design the answer", copy: "Shape a solution people will actually use." },
    { step: "Engineer the system", copy: "Build what sits underneath, not just the screens." },
    { step: "Build the product", copy: "Package it into something that ships." },
    { step: "Bring people in", copy: "Put together the team that can execute it." },
    { step: "Keep it alive", copy: "Understand the money, operations and upkeep after launch." },
  ],
  questions: [
    "Who actually has this problem?",
    "Why does the problem exist in the first place?",
    "Who is willing to pay for it to go away?",
    "What does it take to deliver the service, not just the software?",
    "How should the business operate day to day?",
    "Do the economics work?",
    "How does it scale, and which partnerships make it faster?",
  ],
  heading: [
    "Become a stronger software and systems engineer",
    "Go deeper into infrastructure, architecture and emerging technology",
    "Build technology products that are commercially viable",
    "Grow Beagine into a functioning, scalable service platform",
    "Become a stronger business leader",
    "Contribute to Ghana's technology and entrepreneurial ecosystem",
  ],
  interests: ["Product development", "Entrepreneurship", "Systems engineering", "Real-time systems", "Cloud & AI agents", "Blockchain", "Design & typography", "Music", "Reading"],
};

export const orgs = [
  { name: "Global Icons", logo: "/orgs/global-icons.svg", caption: "Where I work" },
  { name: "Transport for Ghana", logo: "/orgs/transport-for-ghana.png", wide: true, caption: "Transit payments & ride-hailing" },
  { name: "Tap n' Go", logo: "/orgs/tapngo.png", caption: "Tap-to-pay public transport" },
  { name: "Moveet", logo: "/orgs/moveet.png", caption: "Rides, deliveries & food" },
  { name: "NSS", logo: "/orgs/nss.jpg", caption: "Built its caching system" },
];
