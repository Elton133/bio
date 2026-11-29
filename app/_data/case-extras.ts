// Extra case-study content, keyed by project slug.
// featureCopy follows the order of `features` in site.ts.
// writing: words that link a Substack build log to this project when they appear in its title.

export type CaseExtras = { highlights: { value: string; label: string }[]; featureCopy: string[]; writing?: string[] };

export const caseExtras: Record<string, CaseExtras> = {
  token: {
    highlights: [
      { value: "~38K", label: "Parameters in the transformer running in your browser" },
      { value: "2", label: "Layers, one attention head each, 32-number vectors" },
      { value: "124M", label: "GPT-2's published parameter count, reproduced by the size calculator" },
    ],
    featureCopy: [
      "The model generates text live, and every token it produces can be opened up.",
      "Step from tokens to vectors to attention and feed-forward in both layers, then to scores, probabilities and the pick.",
      "The model's real attention weights are drawn as arcs between tokens, not an illustration.",
      "Text is split into tokens by a byte-pair-encoding tokenizer written from scratch.",
      "Change temperature and top-p and watch the probability distribution, and its entropy, change.",
      "Training uses hand-written backpropagation and Adam, with gradients checked numerically in tests.",
      "Parameter, FLOP and KV-cache arithmetic that matches GPT-2's published 124M parameters.",
      "Every part is marked as either a general explanation or a toy model, so nothing is overclaimed.",
    ],
    writing: ["token", "transformer", "attention"],
  },
  smokescreens: {
    highlights: [
      { value: "5", label: "Research brains, from geopolitics to how money and credit work" },
      { value: "Cited", label: "Every point tied to a numbered source you can open and check" },
      { value: "Local", label: "The AI runs on your own machine, and your research stays there" },
    ],
    featureCopy: [
      "Geopolitics, learning a subject, changemakers and revolutions, how the system works, and mind and learning.",
      "It won't state anything it can't point to.",
      "Every answer carries numbered citations that open the original source.",
      "Sources that only mention the subject in passing are set aside before they cloud the answer.",
      "What's established is kept separate from what someone claims and from what's interpretation.",
      "Each answer includes a timeline, competing views and an honest list of what the evidence can't show.",
      "The AI runs on your own computer, so nothing you research leaves it.",
      "Sources are saved to your own archive, so later answers get faster.",
    ],
  },
  packet: {
    highlights: [
      { value: "4", label: "Evidence types, tracked on every field: observed, derived, explained, simulated" },
      { value: "0", label: "High-level HTTP clients. Each layer is done explicitly, in order" },
      { value: "V1→V3", label: "Web trace first, real packet capture later, in the same Rust binary" },
    ],
    featureCopy: [
      "A real request is made one layer at a time, with each phase timed and recorded separately.",
      "Each value says how it is known, and the engine cannot emit anything it did not observe or derive.",
      "A literal waterfall of real timings, plus a journey view, both driven by one playback clock.",
      "Shows where each protocol sits in both models, with notes where OSI stops fitting reality.",
      "The full certificate chain, verification result and negotiated TLS details.",
      "HTTP to TLS record to TCP segment to IP packet, filled in with values that were actually observed.",
      "A walkthrough of this specific trace, told with its real numbers.",
      "Resolve once, vet every address, connect only to the vetted IP, with per-phase limits.",
    ],
    writing: ["packet", "network", "dns"],
  },
  beagine: {
    highlights: [
      { value: "6", label: "Person multidisciplinary startup team, led as founder" },
      { value: "4", label: "Connected experiences: customer, specialist, vendor and operations" },
      { value: "Live", label: "Customer and specialist apps at advanced implementation" },
    ],
    featureCopy: [
      "Customers find verified skilled workers near them instead of relying on referrals and WhatsApp contacts.",
      "Jobs can be requested now or scheduled for later, with the details a specialist needs up front.",
      "Both sides follow a job as it moves from request to dispatch to completion.",
      "Messaging and payment live inside the job, so the conversation and the money stay attached to the work.",
      "Every job closes with a rating, a receipt and a route to support if something went wrong.",
      "Specialists control when they are available, so dispatch only reaches people who can take the job.",
      "Each job moves through explicit states, keeping customer, specialist and operations views in sync.",
      "Operations tooling verifies specialists and steps in when real-world jobs go off script.",
    ],
    writing: ["beagine", "marketplace"],
  },
  sgms: {
    highlights: [
      { value: "5", label: "Months of iterative delivery with peer testing rounds" },
      { value: "RBAC", label: "Authentication and role-based access for students and staff" },
      { value: "Live", label: "Real-time status updates, deployed on Vercel" },
    ],
    featureCopy: [
      "Students submit a grievance through a structured form instead of an email thread or office visit.",
      "Every grievance has a visible status, so students know where it stands without chasing anyone.",
      "Students, staff and administrators each see only what their role allows.",
      "Grievances reach the department responsible for resolving them.",
      "Each status change is recorded, giving a clear timeline from submission to resolution.",
      "Students are notified as their case moves and can attach supporting documents.",
      "Actions are logged so the resolution process stays accountable.",
      "Administrators manage users, departments and the workflow from one place.",
    ],
    writing: ["grievance", "sgms"],
  },
  speakup: {
    highlights: [
      { value: "0→1", label: "Original concept, product direction and intended experience" },
      { value: "2", label: "Modes of expression: long-form and short-form" },
    ],
    featureCopy: [
      "A space for conversation shaped by faith, outside the walls of a single church.",
      "People ask real questions and get thoughtful responses rather than quick reactions.",
      "Discussion gathers around communities instead of scattering across group chats.",
      "Room for ideas about culture and society, not only church life.",
      "Space for longer, considered writing.",
      "Lighter ways to join in for people who don't want to write an essay.",
    ],
    writing: ["speakup"],
  },
  sabary: {
    highlights: [
      { value: "CMS", label: "Content moved into Strapi, editable without a frontend deploy" },
      { value: "Paystack", label: "Payments integrated into the booking experience" },
      { value: "Prod", label: "Production client project" },
    ],
    featureCopy: [
      "A polished travel site that works as well on a phone as on a laptop.",
      "Tours, pages and offerings come from Strapi, so the client updates content without a developer.",
      "Each tour carries its itinerary details and traveller reviews.",
      "Prices are managed as content and change without code changes.",
      "Paystack handles payments for local customers.",
      "Administrators manage offerings and content through the CMS.",
      "Google Tag Manager gives the client visibility into how visitors use the site.",
      "Existing content was imported into the new CMS during the migration.",
    ],
    writing: ["sabary", "strapi"],
  },
  "utility-finder": {
    highlights: [
      { value: "~5 km", label: "Search radius, using geographic distance calculations" },
      { value: "RN", label: "Built while moving into React Native engineering" },
    ],
    featureCopy: [
      "Shows pharmacies close to the user's current location.",
      "Searches for a specific medication instead of calling pharmacies one by one.",
      "Contact details and location for each pharmacy.",
      "Finds nearby ECG prepaid electricity vendors as well.",
      "Results are ordered by what is actually close.",
      "Distances are calculated from coordinates to keep results within about five kilometres.",
      "Moves between service categories from one interface.",
    ],
    writing: ["utility finder", "pharmacy"],
  },
};
