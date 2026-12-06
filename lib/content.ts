/* ============================================================
   BLACKCODE — shared content.
   Edit this file: brand, founders, services, and case studies.
   ============================================================ */
export const BC = {
  brand: "BLACKCODE",
  short: "BC",
  tagline: "We write the code others are afraid of.",
  subline: "A two-person software studio building web platforms, mobile apps and internal systems that ship fast and scale quietly.",
  email: "hello@blackcode.dev",
  location: "Cairo · Riyadh · Remote",
  stats: [
    { value: 40, suffix: "+", label: "Projects shipped" },
    { value: 6, suffix: "", label: "Years building" },
    { value: 12, suffix: "", label: "Industries served" },
    { value: 99, suffix: "%", label: "On-time delivery" }
  ],
  founders: [
    { name: "Founder One", role: "Co-founder · Full-stack & Architecture", bio: "Designs the systems underneath: APIs, databases, infrastructure and the parts nobody sees until they break.", skills: ["Laravel", "Node.js", "PostgreSQL", "DevOps"] },
    { name: "Founder Two", role: "Co-founder · Frontend & Mobile", bio: "Turns ideas into interfaces people actually enjoy: web apps, mobile apps and motion that feels alive.", skills: ["React", "Next.js", "React Native", "Motion"] }
  ],
  services: [
    { title: "Web Platforms", desc: "Dashboards, SaaS products and company portals built to scale.", icon: "web" },
    { title: "Mobile Apps", desc: "Cross-platform iOS & Android apps with native-grade feel.", icon: "mobile" },
    { title: "Systems & ERP", desc: "HR, attendance, projects, inventory — internal tools that run companies.", icon: "system" },
    { title: "UI / UX & Motion", desc: "Interfaces and animation that make products memorable.", icon: "design" },
    { title: "APIs & Integrations", desc: "Payments, maps, AI and third-party services wired cleanly.", icon: "api" },
    { title: "Cloud & DevOps", desc: "Deployments, CI/CD and monitoring so things stay up.", icon: "cloud" }
  ],
  /* Each project gets its own case-study page: /work/<slug>
     Fields: kind = "web" | "mobile" decides the mock-up drawn for it.
     links.live / links.store are optional. */
  projects: [
    {
      slug: "orbit-hr", title: "Orbit HR", category: "Enterprise System", kind: "web", year: 2026, color: "#7c5cff",
      tags: ["Laravel", "Vue", "MySQL"], desc: "Attendance, leave, sprints and daily reports for a 200-person company.",
      client: "Mid-size services company", role: "Product, design & full build", duration: "14 weeks", platforms: "Web · Mobile web",
      challenge: "The company ran attendance on spreadsheets, projects in chat groups and reports by email. Managers had no single view of who was working on what, and every month-end was a manual reconciliation.",
      solution: "We built one workspace for the whole company: check-in and remote presence, leave requests with approvals, projects split into sprints, and an end-of-day report that writes itself from the tasks people actually touched.",
      features: [
        { title: "Presence board", desc: "Live view of who is in, remote or on leave, by department." },
        { title: "Sprint planning", desc: "Backlogs, sprints and a review flow between dev and design." },
        { title: "Daily reports", desc: "Auto-drafted from tracked tasks, edited in seconds." },
        { title: "Role-based access", desc: "Every screen respects who you are and what you may see." }
      ],
      results: [ { value: 200, suffix: "+", label: "Daily users" }, { value: 70, suffix: "%", label: "Less admin time" }, { value: 14, suffix: "w", label: "Idea to launch" } ],
      quote: { text: "We stopped chasing people for updates. The system does it for us.", name: "Operations Director" },
      links: { live: "#" }
    },
    {
      slug: "throwline", title: "Throwline", category: "Mobile App", kind: "mobile", year: 2025, color: "#ff4d6d",
      tags: ["React Native", "Expo", "Node"], desc: "Social app for sharing memories with friends, with real-time feeds.",
      client: "Consumer startup", role: "Mobile app, API & design system", duration: "12 weeks", platforms: "iOS · Android",
      challenge: "The founders wanted a private, friends-only place to share old memories, without the noise of public social networks, and it had to feel instant on slow connections.",
      solution: "An Expo app with optimistic UI, offline-first caching and a real-time feed. Media is compressed on device and uploaded in the background, so posting never blocks the user.",
      features: [
        { title: "Memory feed", desc: "Real-time timeline that loads instantly from cache." },
        { title: "Circles", desc: "Share with small groups instead of everyone." },
        { title: "On-this-day", desc: "Resurfaces memories from past years." },
        { title: "Background uploads", desc: "Photos and video upload without waiting." }
      ],
      results: [ { value: 4.8, suffix: "★", label: "Store rating" }, { value: 30, suffix: "k", label: "Memories shared" }, { value: 60, suffix: "fps", label: "Feed scrolling" } ],
      quote: { text: "It feels native, fast and personal — exactly what we imagined.", name: "Co-founder" },
      links: { store: "#" }
    },
    {
      slug: "bayan-learn", title: "Bayan Learn", category: "Web Platform", kind: "web", year: 2025, color: "#00d4a6",
      tags: ["Next.js", "Tailwind", "Stripe"], desc: "E-learning platform with courses, payments and live sessions.",
      client: "Education company", role: "Platform design & engineering", duration: "16 weeks", platforms: "Web",
      challenge: "Courses were sold through messages and bank transfers, with videos shared as links. There was no way to track progress, certify students or scale beyond a few hundred learners.",
      solution: "A full learning platform: course builder for instructors, checkout with online payments, progress tracking, quizzes, certificates and scheduled live sessions.",
      features: [
        { title: "Course builder", desc: "Instructors build lessons, quizzes and resources themselves." },
        { title: "Payments", desc: "One-off and bundle checkout with invoices." },
        { title: "Live sessions", desc: "Scheduled classes with reminders and recordings." },
        { title: "Certificates", desc: "Generated automatically on course completion." }
      ],
      results: [ { value: 5, suffix: "k+", label: "Students" }, { value: 3, suffix: "x", label: "Revenue growth" }, { value: 98, suffix: "%", label: "Uptime" } ],
      quote: { text: "We went from selling over chat to running a real school online.", name: "Founder" },
      links: { live: "#" }
    },
    {
      slug: "waypoint-maps", title: "Waypoint Maps", category: "Mobile App", kind: "mobile", year: 2025, color: "#ffb020",
      tags: ["Expo Router", "Maps", "TypeScript"], desc: "Location-first app with custom map layers and live tracking.",
      client: "Logistics team", role: "Mobile architecture & build", duration: "10 weeks", platforms: "iOS · Android",
      challenge: "Field teams needed to see points of interest, routes and each other's positions on one map, with custom layers that standard map apps don't support.",
      solution: "A file-based routed Expo app with a custom map layer system, clustering for thousands of markers and battery-aware live location sharing.",
      features: [
        { title: "Custom layers", desc: "Toggle zones, routes and markers per team." },
        { title: "Live tracking", desc: "Battery-aware location sharing in real time." },
        { title: "Clustering", desc: "Thousands of points, still smooth." },
        { title: "Offline tiles", desc: "Keeps working where signal drops." }
      ],
      results: [ { value: 10, suffix: "k", label: "Markers rendered" }, { value: 40, suffix: "%", label: "Faster dispatch" }, { value: 10, suffix: "w", label: "To production" } ],
      quote: { text: "Our dispatchers finally see the whole field on one screen.", name: "Head of Operations" },
      links: { store: "#" }
    },
    {
      slug: "ledger-pro", title: "Ledger Pro", category: "SaaS", kind: "web", year: 2024, color: "#3da9fc",
      tags: ["React", "Laravel", "Redis"], desc: "Invoicing and accounting suite for small businesses.",
      client: "SaaS founder", role: "MVP to v2, full stack", duration: "20 weeks", platforms: "Web",
      challenge: "Small businesses were juggling invoices in Word and expenses in notebooks. The founder needed an MVP fast, then a product that could handle thousands of accounts.",
      solution: "A multi-tenant SaaS with invoicing, expenses, recurring billing and clear reports, backed by queues and caching so it stays fast as accounts grow.",
      features: [
        { title: "Smart invoices", desc: "Templates, taxes and reminders built in." },
        { title: "Expenses", desc: "Snap a receipt, categorise in one tap." },
        { title: "Reports", desc: "Profit, cash flow and VAT at a glance." },
        { title: "Multi-tenant", desc: "Each business fully isolated and secure." }
      ],
      results: [ { value: 1200, suffix: "+", label: "Businesses" }, { value: 50, suffix: "k", label: "Invoices sent" }, { value: 200, suffix: "ms", label: "Avg. response" } ],
      quote: { text: "They built the MVP fast and then made it scale without a rewrite.", name: "Founder" },
      links: { live: "#" }
    },
    {
      slug: "souq-express", title: "Souq Express", category: "E-commerce", kind: "web", year: 2024, color: "#ef4565",
      tags: ["Next.js", "Shopify API"], desc: "Multi-vendor marketplace with delivery tracking.",
      client: "Retail group", role: "Storefront & vendor tools", duration: "12 weeks", platforms: "Web · Mobile web",
      challenge: "Dozens of small vendors wanted one marketplace, each managing their own catalogue, while customers expected one cart and one delivery experience.",
      solution: "A fast headless storefront with vendor dashboards, split orders and live delivery tracking, all synced with the commerce backend.",
      features: [
        { title: "Vendor dashboards", desc: "Each seller manages stock, prices and orders." },
        { title: "One cart", desc: "Buy from many vendors in one checkout." },
        { title: "Delivery tracking", desc: "Live status from pickup to doorstep." },
        { title: "Speed", desc: "Static pages with instant search." }
      ],
      results: [ { value: 60, suffix: "+", label: "Vendors" }, { value: 2.1, suffix: "s", label: "Page load" }, { value: 35, suffix: "%", label: "More conversions" } ],
      quote: { text: "Our vendors run their own shops now. We just watch it grow.", name: "E-commerce Manager" },
      links: { live: "#" }
    },
    {
      slug: "pulse-clinic", title: "Pulse Clinic", category: "Healthcare", kind: "mobile", year: 2024, color: "#2cb67d",
      tags: ["Flutter", "Firebase"], desc: "Clinic booking, patient records and doctor dashboards.",
      client: "Clinic network", role: "Patient app & doctor dashboard", duration: "14 weeks", platforms: "iOS · Android · Web",
      challenge: "Bookings were made by phone, records lived on paper, and doctors had no view of their day until patients arrived.",
      solution: "A patient app for booking and reminders, a doctor dashboard with schedules and records, and secure sync between both.",
      features: [
        { title: "Online booking", desc: "Pick doctor, time and branch in seconds." },
        { title: "Patient records", desc: "History, prescriptions and files in one place." },
        { title: "Reminders", desc: "Fewer no-shows with smart notifications." },
        { title: "Doctor dashboard", desc: "The whole day at a glance." }
      ],
      results: [ { value: 45, suffix: "%", label: "Fewer no-shows" }, { value: 8, suffix: "k", label: "Bookings / month" }, { value: 3, suffix: "", label: "Branches" } ],
      quote: { text: "Patients book themselves now, and our phones finally stopped ringing.", name: "Clinic Manager" },
      links: { store: "#" }
    },
    {
      slug: "atlas-crm", title: "Atlas CRM", category: "Enterprise System", kind: "web", year: 2023, color: "#e9c46a",
      tags: ["Laravel", "Livewire"], desc: "Client portal and CRM with tasks, files and approvals.",
      client: "Creative agency", role: "CRM & client portal", duration: "12 weeks", platforms: "Web",
      challenge: "Client feedback arrived by email, WhatsApp and calls. Files got lost, approvals were unclear and nobody knew which version was final.",
      solution: "A CRM with a client-facing portal: every project has its updates, files and approval requests in one thread the client can see.",
      features: [
        { title: "Client portal", desc: "Clients see progress, files and requests." },
        { title: "Approvals", desc: "Clear approve / request-changes flow." },
        { title: "Tasks & files", desc: "Everything attached to the right project." },
        { title: "Activity history", desc: "Who did what, and when." }
      ],
      results: [ { value: 80, suffix: "+", label: "Active clients" }, { value: 60, suffix: "%", label: "Faster approvals" }, { value: 0, suffix: "", label: "Lost files since" } ],
      quote: { text: "Our clients love the portal. It made us look twice our size.", name: "Agency Owner" },
      links: { live: "#" }
    }
  ],
  process: [
    { step: "01", title: "Discover", desc: "We dig into the problem, the users and what success looks like." },
    { step: "02", title: "Design", desc: "Flows, wireframes and a visual system you can click through." },
    { step: "03", title: "Build", desc: "Weekly sprints, live previews and no black boxes." },
    { step: "04", title: "Launch & Scale", desc: "Deploy, monitor, iterate. We stay after go-live." }
  ],
  stack: ["React", "Next.js", "Vue", "Laravel", "Node.js", "React Native", "Expo", "Flutter", "TypeScript", "PostgreSQL", "MySQL", "Redis", "Docker", "AWS", "Railway", "Figma", "GSAP", "Three.js"],
  testimonials: [
    { quote: "They shipped in six weeks what our last agency couldn't in six months.", name: "Client Name", company: "Company A" },
    { quote: "Two people, the output of a full team. Rare.", name: "Client Name", company: "Company B" }
  ],
  socials: [
    { name: "GitHub", url: "#" },
    { name: "LinkedIn", url: "#" },
    { name: "Behance", url: "#" },
    { name: "X", url: "#" }
  ]
};

export type Project = (typeof BC.projects)[number];

export function getProject(slug: string) {
  return BC.projects.find((p) => p.slug === slug) ?? null;
}
