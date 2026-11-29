// System maps and engineering detail for case studies, keyed by project slug.
// Diagram coordinates live in a 1000×560 box; x/y is the centre of each node.
// Everything here is drawn from the project's own summary, features and stack in site.ts / case-extras.ts.

export type SystemNode = { id: string; label: string; sub?: string; x: number; y: number; w?: number; core?: boolean };
export type SystemEdge = { from: string; to: string; label?: string };
export type SystemMap = { nodes: SystemNode[]; edges: SystemEdge[]; caption: string; note?: string };
export type ProjectSystem = {
  map?: SystemMap;
  problemNote?: string;
  constraints?: { title: string; copy: string }[];
  decisions?: { title: string; copy: string }[];
};

export const systems: Record<string, ProjectSystem> = {
  token: {
    problemNote: "watch the numbers, not a diagram.",
    constraints: [
      { title: "It has to run in the browser", copy: "Every step is computed live on the visitor's machine, so the model is small: two layers, 32-number vectors and about 38K parameters." },
      { title: "Honest about what it is", copy: "A toy model can teach the real mechanics, but it must never pass for a production model. Every part is labelled Explained or Toy model." },
      { title: "It learns from its own page", copy: "The model is trained only on the explainer's text, so what it generates is recognisably continued from what you're reading." },
    ],
    map: {
      caption: "One generation step, looped: text becomes tokens and vectors, flows through two transformer layers, and becomes a probability for every possible next token. One is picked, appended, and the loop runs again.",
      note: "then it does it all again.",
      nodes: [
        { id: "prompt", label: "Text so far", sub: "PROMPT + OUTPUT", x: 120, y: 130, w: 180 },
        { id: "tokens", label: "Tokenizer", sub: "BYTE-PAIR ENCODING", x: 360, y: 130 },
        { id: "vectors", label: "Embeddings", sub: "32-NUMBER VECTORS", x: 610, y: 130 },
        { id: "core", label: "Transformer", sub: "2 LAYERS · ATTENTION · FFN", x: 860, y: 280, w: 230, core: true },
        { id: "probs", label: "Probabilities", sub: "SCORES → SOFTMAX", x: 610, y: 430 },
        { id: "pick", label: "Sampling", sub: "TEMPERATURE · TOP-P", x: 360, y: 430 },
        { id: "out", label: "Next token", sub: "STREAMED OUT", x: 120, y: 430, w: 180 },
      ],
      edges: [
        { from: "prompt", to: "tokens" },
        { from: "tokens", to: "vectors" },
        { from: "vectors", to: "core" },
        { from: "core", to: "probs" },
        { from: "probs", to: "pick" },
        { from: "pick", to: "out" },
        { from: "out", to: "prompt", label: "APPEND · REPEAT" },
      ],
    },
    decisions: [
      { title: "Write the maths by hand", copy: "No machine-learning library. The tokenizer, attention, sampling, training and backpropagation are all written from scratch, so every number on screen can be traced to code." },
      { title: "Prove the gradients", copy: "Hand-written backpropagation is easy to get subtly wrong, so the tests check every gradient numerically against the model." },
      { title: "Show real weights, not illustrations", copy: "The attention arcs are the model's actual attention weights for the token being generated." },
      { title: "Get scale from arithmetic, not claims", copy: "Real-world size is shown through parameter, FLOP and KV-cache arithmetic that reproduces GPT-2's published 124M parameters, instead of guessing about production models." },
    ],
  },
  smokescreens: {
    problemNote: "evidence first. always.",
    constraints: [
      { title: "Only say what it can point to", copy: "An answer is only as good as its sources. If a point can't be traced to something real, it doesn't go in." },
      { title: "A mention isn't evidence", copy: "Plenty of sources name a subject without saying anything useful about it. Those get screened out before they shape the answer." },
      { title: "Research is personal", copy: "What someone is trying to understand is their business. The AI runs on their own machine and the archive stays there." },
      { title: "Fair to the reader", copy: "Claims are labelled by who made them, disagreements are shown rather than smoothed over, and pictures are never treated as proof." },
    ],
    map: {
      caption: "From question to cited answer, entirely on your own machine. Every source it keeps makes the next answer faster.",
      note: "nothing leaves your computer.",
      nodes: [
        { id: "q", label: "Your question", sub: "PLAIN LANGUAGE", x: 130, y: 140, w: 190 },
        { id: "brain", label: "Research brain", sub: "5 SPECIALISMS", x: 380, y: 140 },
        { id: "find", label: "Find sources", sub: "BOOKS · PAPERS · RECORDS", x: 640, y: 140, w: 220 },
        { id: "screen", label: "Relevance screen", sub: "PASSING MENTIONS OUT", x: 860, y: 290, w: 220, core: true },
        { id: "archive", label: "Your archive", sub: "LOCAL · GROWS", x: 640, y: 430 },
        { id: "answer", label: "Cited answer", sub: "EVERY POINT SOURCED", x: 380, y: 430 },
      ],
      edges: [
        { from: "q", to: "brain" },
        { from: "brain", to: "find" },
        { from: "find", to: "screen" },
        { from: "screen", to: "archive" },
        { from: "archive", to: "answer" },
        { from: "answer", to: "q", label: "FOLLOW-UPS" },
      ],
    },
    decisions: [
      { title: "Evidence before eloquence", copy: "Answers are written only from what was found. A fluent paragraph with nothing behind it is worse than no answer." },
      { title: "Screen before summarising", copy: "Off-topic sources are removed first, so they never get the chance to colour the result." },
      { title: "Keep fact, claim and interpretation apart", copy: "Readers see which is which, along with competing views and the limits of the evidence, and decide for themselves." },
      { title: "Private by design", copy: "Running the AI on the user's own machine was a starting principle, not a setting." },
    ],
  },
  packet: {
    problemNote: "show the request, not the textbook.",
    constraints: [
      { title: "The browser can't see the network", copy: "No DNS API, no raw sockets, no TLS details, and CORS on most headers. So the trace has to run on a server, outside the browser." },
      { title: "Where you observe from matters", copy: "A trace from a datacenter isn't your request. Every trace carries its vantage point, and the UI never says \"your request\" without qualifying it." },
      { title: "Userland can't see packets", copy: "Sequence numbers, retransmissions and handshake packets live in the kernel. Anything not observed is labelled as explained, never filled in." },
      { title: "A URL fetcher is an SSRF risk", copy: "A server that fetches whatever you type can be aimed at private networks and cloud metadata, so every resolved address is vetted before connecting." },
    ],
    map: {
      caption: "The Next.js app is only the interface. A local Rust engine performs each layer of the request itself and returns a typed trace that the UI replays.",
      note: "one engine, every layer by hand.",
      nodes: [
        { id: "ui", label: "Workspace", sub: "NEXT.JS · PLAYBACK", x: 140, y: 140 },
        { id: "content", label: "Explanations", sub: "OVERLAYS, NEVER DATA", x: 140, y: 420 },
        { id: "api", label: "API route", sub: "PROXY TO PACKETD", x: 480, y: 140 },
        { id: "core", label: "packetd", sub: "RUST TRACE ENGINE", x: 480, y: 330, w: 230, core: true },
        { id: "dns", label: "DNS", sub: "OWN CLIENT · UDP", x: 820, y: 90, w: 190 },
        { id: "tcp", label: "TCP", sub: "TOKIO", x: 820, y: 210, w: 190 },
        { id: "tls", label: "TLS", sub: "RUSTLS", x: 820, y: 330, w: 190 },
        { id: "http", label: "HTTP/1.1", sub: "WRITTEN BY HAND", x: 820, y: 450, w: 190 },
      ],
      edges: [
        { from: "ui", to: "api", label: "POST /TRACE" },
        { from: "api", to: "core" },
        { from: "core", to: "dns" },
        { from: "core", to: "tcp" },
        { from: "core", to: "tls" },
        { from: "core", to: "http" },
        { from: "content", to: "ui" },
      ],
    },
    decisions: [
      { title: "One Rust engine from V1", copy: "The trace engine is written once in Rust. It powers the web trace now and gains packet capture later, instead of a Node engine that would be rewritten." },
      { title: "Connect to the IP you resolved", copy: "Resolve once, check every address, then connect to that exact IP. The trace stays honest about who it talked to, and DNS-rebinding attacks are closed off." },
      { title: "Evidence is structural, not a label", copy: "The engine can only emit observed and derived values; explanations are attached by the UI; the simulator can only emit simulated ones. A test fails if those lines are ever crossed." },
      { title: "Rust types are the source of truth", copy: "TypeScript types for the UI are generated from the Rust model, so there is no second copy to drift." },
      { title: "Command line before any pixels", copy: "The engine prints its trace in a terminal first and is checked against curl, dig and openssl. If the data is wrong, the visuals don't matter." },
    ],
  },
  beagine: {
    problemNote: "referrals & whatsapp don't scale.",
    constraints: [
      { title: "Trust starts offline", copy: "People hire the plumber a friend recommended. The product has to earn the trust a referral gives for free: verification, ratings, receipts and a route to support." },
      { title: "Availability changes by the hour", copy: "A specialist free this morning may be on a job by noon. Dispatch has to reach people who can actually take the work, not everyone on a list." },
      { title: "Real jobs go off script", copy: "Parts run out, addresses are wrong, jobs overrun. Operations needs its own tools to step in, instead of the apps pretending everything is automatic." },
    ],
    map: {
      caption: "Four apps, one job. Every surface reads and writes the same job state, and changes reach the other side in real time.",
      note: "one job, four points of view.",
      nodes: [
        { id: "customer", label: "Customer app", sub: "REQUEST · TRACK · PAY", x: 140, y: 110 },
        { id: "specialist", label: "Specialist app", sub: "ACCEPT · EXECUTE", x: 140, y: 330 },
        { id: "vendor", label: "Vendor app", sub: "SUPPLY SIDE", x: 860, y: 110 },
        { id: "ops", label: "Operations", sub: "VERIFY · RESOLVE", x: 860, y: 330 },
        { id: "core", label: "Job state & API", sub: "NODE.JS · SUPABASE", x: 500, y: 220, w: 250, core: true },
        { id: "media", label: "Media", sub: "CLOUDINARY", x: 290, y: 480, w: 170 },
        { id: "push", label: "Notifications", sub: "FIREBASE", x: 500, y: 480, w: 170 },
        { id: "obs", label: "Monitoring", sub: "SENTRY", x: 710, y: 480, w: 170 },
      ],
      edges: [
        { from: "customer", to: "core", label: "SOCKET.IO" },
        { from: "specialist", to: "core", label: "SOCKET.IO" },
        { from: "vendor", to: "core" },
        { from: "ops", to: "core" },
        { from: "core", to: "media" },
        { from: "core", to: "push" },
        { from: "core", to: "obs" },
      ],
    },
    decisions: [
      { title: "One job lifecycle, explicit states", copy: "Each job moves through defined states from request to completion. Customer, specialist and operations views all read the same state, so nobody is looking at a different version of the job." },
      { title: "Real-time where waiting hurts", copy: "Job tracking and dispatch run over Socket.IO, so a customer sees a specialist accept and move without refreshing the screen." },
      { title: "Operations is a product, not a back door", copy: "Verification and intervention get their own surface. Real-world services fail in ways software can't predict, and someone needs proper tools when they do." },
      { title: "One mobile stack across the apps", copy: "Customer and specialist apps share React Native, Expo and TypeScript, with Zustand, TanStack Query and Zod, so patterns and fixes carry across surfaces." },
    ],
  },
  sgms: {
    problemNote: "complaints shouldn't vanish.",
    constraints: [
      { title: "Every case needs a trail", copy: "A grievance is only resolved if everyone can see what happened to it. Status history and audit logs matter more than any single screen." },
      { title: "Different people, different access", copy: "Students, department staff and administrators each need to see and do different things, and some cases are sensitive." },
    ],
    map: {
      caption: "A traceable path: every grievance is routed, its status recorded and every action logged.",
      note: "nothing gets lost in an inbox.",
      nodes: [
        { id: "student", label: "Student portal", sub: "SUBMIT · TRACK", x: 140, y: 120 },
        { id: "notify", label: "Notifications", sub: "STATUS · ATTACHMENTS", x: 140, y: 360 },
        { id: "core", label: "Grievance workflow", sub: "NEXT.JS · SUPABASE · RBAC", x: 500, y: 240, w: 270, core: true },
        { id: "dept", label: "Department staff", sub: "RESOLVE", x: 860, y: 120 },
        { id: "admin", label: "Administrators", sub: "USERS · ROUTING", x: 860, y: 360 },
        { id: "db", label: "PostgreSQL", sub: "HISTORY · AUDIT LOG", x: 500, y: 480, w: 230 },
      ],
      edges: [
        { from: "student", to: "core" },
        { from: "core", to: "notify" },
        { from: "core", to: "dept", label: "ROUTED" },
        { from: "admin", to: "core" },
        { from: "core", to: "db" },
      ],
    },
    decisions: [
      { title: "Role-based access from day one", copy: "Authentication and RBAC decide what each student, staff member and administrator can see, so sensitive cases stay with the people responsible." },
      { title: "History as a first-class record", copy: "Status changes and actions are stored as history, giving a clear timeline from submission to resolution." },
    ],
  },
  sabary: {
    problemNote: "content changes weekly. deploys shouldn't.",
    map: {
      caption: "Content lives in the CMS, the site reads it, and the client changes tours and prices without touching code.",
      note: "the client edits; nothing redeploys.",
      nodes: [
        { id: "team", label: "Content team", sub: "TOURS · PRICES", x: 130, y: 140, w: 190 },
        { id: "cms", label: "Strapi CMS", sub: "RAILWAY · POSTGRESQL", x: 390, y: 140, w: 220, core: true },
        { id: "media", label: "Media", sub: "CLOUDINARY", x: 390, y: 420, w: 190 },
        { id: "site", label: "Next.js site", sub: "VERCEL", x: 650, y: 280, w: 200, core: true },
        { id: "traveller", label: "Traveller", sub: "BROWSE · BOOK", x: 880, y: 140, w: 180 },
        { id: "pay", label: "Payments", sub: "PAYSTACK", x: 880, y: 420, w: 180 },
      ],
      edges: [
        { from: "team", to: "cms" },
        { from: "cms", to: "site", label: "CONTENT API" },
        { from: "media", to: "site" },
        { from: "site", to: "traveller" },
        { from: "site", to: "pay" },
      ],
    },
    decisions: [
      { title: "Move content out of the codebase", copy: "Tours, pages and pricing moved into Strapi, so the frontend renders whatever the client publishes." },
      { title: "Infrastructure that can grow with the product", copy: "PostgreSQL on Railway behind the CMS and Next.js on Vercel, evolved as the product developed rather than fixed up front." },
    ],
  },
};
