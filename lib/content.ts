/* ============================================================
   BLACKCODE — shared content.
   Live content comes from the API (backend/) and is edited in the dashboard (dashboard/).
   This copy is the fallback when the API is not set or not reachable.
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
     links.live / links.store are optional.
     shots: optional real screenshots in /public — [0] is the cover and home thumbnail, [1..3] the three screens.
     cover: optional list of shots for the main plate (e.g. three phones); then shots[0..2] are the three screens. */
  projects: [
    {
      slug: "molnz", title: "Molnz", category: "Super App", kind: "web", year: 2026, color: "#e3262b",
      tags: ["Laravel", "Vue 3", "Flutter", "Modular monolith"],
      desc: "One super app for food and retail ordering, live auctions, reservations and digital products, run from a single Arabic admin.",
      client: "Molnz", role: "Backend, admin dashboard & seller app", duration: "18 weeks", platforms: "Web admin · iOS · Android",
      challenge: "Molnz wanted several businesses under one brand: restaurant and retail ordering, live auctions, service bookings and digital products. Each had its own rules, money flows and people, yet customers, sellers and the operations team had to share one account, one wallet and one place to work.",
      solution: "We built a modular Laravel backend with thirteen business modules that share identity, orders, delivery and finance, an Arabic-first Vue dashboard where every platform has its own workspace, and a Flutter seller app. Live auction rooms run on a timer that resets with every bid, and every payment lands in a per-party ledger that settles cleanly.",
      features: [
        { title: "Live auction rooms", desc: "Scheduled rooms, a bid timer with an extension window, agent inspection and hand-over between agents." },
        { title: "Order desk", desc: "Manual and scheduled orders, live status counts, returns and delivery routing in one queue." },
        { title: "Finance ledger", desc: "An account per store, agent and courier, with statements, settlements and held deposits." },
        { title: "Seller app", desc: "Flutter app for products, branches, campaigns, chat, reports and payouts." }
      ],
      results: [ { value: 13, suffix: "", label: "Business modules" }, { value: 230, suffix: "+", label: "Database tables" }, { value: 340, suffix: "+", label: "Commits in 4 months" } ],
      shots: ["/work/molnz/dashboard.jpg", "/work/molnz/auctions.jpg", "/work/molnz/orders.jpg", "/work/molnz/finance.jpg"]
    },
    {
      slug: "evo", title: "EVO", category: "Social App", kind: "mobile", year: 2026, color: "#6d49e8",
      tags: ["React Native", "Expo", "NestJS", "PostgreSQL", "LiveKit"],
      desc: "An Arabic-first social network with posts, stories, chat and live audio rooms, built to feel as fluid as the apps people already use.",
      client: "EVO", role: "Mobile app, API & admin dashboard", duration: "9 weeks", platforms: "iOS · Android · Web admin",
      challenge: "Arabic speakers spend their evenings on social apps that treat right-to-left as an afterthought. EVO wanted a network built for them from the first pixel: a feed, stories, private chat and live audio rooms that feel as familiar as the big platforms, plus a Premium tier that pays for it.",
      solution: "We designed RTL as the default rather than a flip, with one component system across light and dark themes. Behind the Expo app sits a modular NestJS API on PostgreSQL and Redis: real-time chat over sockets, LiveKit audio rooms, push notifications, Apple and Google sign-in, and RevenueCat subscriptions, all moderated from a React admin dashboard.",
      features: [
        { title: "Feed & posts", desc: "For-you, following and latest timelines with replies, reposts, polls and hashtags." },
        { title: "Create anything", desc: "One button for a post, a story or a live audio room." },
        { title: "Yours to style", desc: "Light and dark themes, accent colours and text size, all RTL-native." },
        { title: "Live audio Spaces", desc: "Hosted rooms with speakers and listeners, powered by LiveKit." }
      ],
      results: [ { value: 61, suffix: "", label: "Data models" }, { value: 30, suffix: "+", label: "API modules" }, { value: 106, suffix: "", label: "Specified requirements" } ],
      cover: ["/work/evo/feed.jpg", "/work/evo/create.jpg", "/work/evo/welcome.jpg"],
      shots: ["/work/evo/feed.jpg", "/work/evo/create.jpg", "/work/evo/settings.jpg"]
    },
    {
      slug: "visionway", title: "VisionWay", category: "Mobility Platform", kind: "mobile", year: 2026, color: "#14b8a6",
      tags: ["Flutter", "NestJS", "PostgreSQL", "PostGIS", "React"],
      desc: "Intercity ride-sharing for Jordan: drivers publish road trips, passengers book seats on the same route, and operations run from one dashboard.",
      client: "VisionWay (Rahal)", role: "Mobile app, API & admin dashboard", duration: "8 months", platforms: "iOS · Android · Web admin",
      challenge: "Travelling between Jordanian cities meant waiting for a full minibus or paying for a whole taxi, while private cars made the same trip with empty seats. A platform had to match the two safely: verified drivers, seat-level bookings, cash payments that still leave a trail, and fair penalties when someone does not show up.",
      solution: "We built a Flutter app with separate passenger and driver journeys on a modular NestJS API over PostgreSQL and PostGIS for route search. Phone OTP sign-in, recurring trips, seat plans per vehicle, live tracking over sockets with a public share link, masked calls and in-trip chat all sit behind a React dashboard that approves drivers, settles wallets and sets fees per country.",
      features: [
        { title: "Trips on a map", desc: "Pick a destination, see the route and a distance-based price before you book." },
        { title: "Seat-level booking", desc: "Book one or more seats, auto-pick seats, mixed-gender rules respected." },
        { title: "Operations dashboard", desc: "Live KPIs, driver approvals, wallets and fees per country in one place." },
        { title: "Live tracking", desc: "Real-time driver location, with a public link family can follow." }
      ],
      results: [ { value: 32, suffix: "", label: "API modules" }, { value: 76, suffix: "", label: "Database migrations" }, { value: 167, suffix: "", label: "Commits in 8 months" } ],
      cover: ["/work/visionway/app-welcome.jpg", "/work/visionway/app-home.jpg", "/work/visionway/app-search.jpg"],
      shots: ["/work/visionway/app-route.jpg", "/work/visionway/bookings.jpg", "/work/visionway/dashboard.jpg"]
    },
    {
      slug: "realestate", title: "Al-Wasit", category: "Real Estate Marketplace", kind: "mobile", year: 2026, color: "#1e4e79",
      tags: ["React Native", "Expo", "NestJS", "PostgreSQL", "React"],
      desc: "A property marketplace for Al-Muthanna, Iraq: owners and brokers list homes, buyers post what they need, and every listing is reviewed before it goes live.",
      client: "Al-Muthanna Real Estate", role: "Mobile app, API & admin dashboard", duration: "5 months", platforms: "iOS · Android · Web admin",
      challenge: "In Samawah, homes changed hands through word of mouth and scattered social posts. Buyers could not compare prices by neighbourhood, brokers missed people looking for exactly what they had, and fake or stale listings made every number suspect.",
      solution: "We built an Arabic-first React Native app on a NestJS API over PostgreSQL. Owners and brokers publish listings with photos and video, buyers search by neighbourhood or post a request that fans out instantly to the brokers in their area, and an admin dashboard reviews every listing, approves brokers and handles reports.",
      features: [
        { title: "Requests that find brokers", desc: "Post what you need once; every broker in the area is notified at once." },
        { title: "Admin overview", desc: "Users, listings, requests and open reports at a glance, with charts by status." },
        { title: "Listing review queue", desc: "Nothing goes live unreviewed: approve, reject with a reason, or remove." },
        { title: "Search by neighbourhood", desc: "Filter by deal, type and area, with prices in Iraqi dinar." }
      ],
      results: [ { value: 84, suffix: "", label: "API endpoints" }, { value: 24, suffix: "", label: "App screens" }, { value: 72, suffix: "", label: "Automated test files" } ],
      cover: ["/work/realestate/app-home.jpg", "/work/realestate/app-detail.jpg", "/work/realestate/app-search.jpg"],
      shots: ["/work/realestate/app-request.jpg", "/work/realestate/dashboard.jpg", "/work/realestate/properties.jpg"]
    },
    {
      slug: "buildstore", title: "Build Store", category: "B2B Marketplace", kind: "mobile", year: 2026, color: "#f2701d",
      tags: ["React Native", "Expo", "Supabase", "PostgreSQL", "React"],
      desc: "A construction-materials marketplace for Kuwait: contractors compare supplier prices for the same item, order or request quotations, and pay on account.",
      client: "Build Store (Kuwait)", role: "Mobile app, database & admin dashboard", duration: "3 months", platforms: "iOS · Android · Web admin",
      challenge: "Contractors in Kuwait priced a single job by phoning a dozen suppliers for cement, pipes and fittings, then chased invoices across paper and WhatsApp. Suppliers had no way to publish prices once and reach companies that buy on credit with several people ordering for different sites.",
      solution: "We built an Arabic-first Expo app with separate buyer and seller journeys on Supabase: Postgres with row-level security for every company, server functions for checkout, wallets, returns and quotation awards, and realtime order updates. Each product lists every supplier's price cheapest-first, companies add team members per site, and a React dashboard runs accounts, the catalog, orders, returns and wallets.",
      features: [
        { title: "Browse by trade", desc: "Structural, plumbing, electrical, HVAC and more, down to the exact fitting." },
        { title: "Buyers and sellers", desc: "One app, two journeys: shop and compare, or publish prices and manage orders." },
        { title: "Company accounts", desc: "Commercial-register sign-up, team members per site, and credit terms." },
        { title: "Price comparison", desc: "Every supplier's price for the same item, cheapest first, in Kuwaiti dinar." }
      ],
      results: [ { value: 116, suffix: "", label: "App screens" }, { value: 322, suffix: "", label: "Database migrations" }, { value: 262, suffix: "", label: "Commits in 9 weeks" } ],
      cover: ["/work/buildstore/app-onboarding.jpg", "/work/buildstore/app-home.jpg", "/work/buildstore/app-menu.jpg"],
      shots: ["/work/buildstore/app-category.jpg", "/work/buildstore/app-role.jpg", "/work/buildstore/app-company.jpg"]
    },
    {
      slug: "harajcom", title: "Harajcom", category: "Classifieds & Coupons", kind: "web", year: 2026, color: "#1f9d55",
      tags: ["Laravel", "Next.js", "MySQL", "TypeScript"],
      desc: "A classifieds and coupons marketplace for the Gulf: free ads with price negotiation, time-limited coupon deals, a wallet with escrow, and a 44-section admin panel.",
      client: "Harajcom", role: "Product, API & web platform", duration: "9 weeks", platforms: "Web · Mobile web · Admin panel",
      challenge: "Gulf classifieds sites are crowded with stale ads, haggling that happens off-platform, and sellers no buyer can trust. The client wanted one place for second-hand ads and merchant coupons, with negotiation, payment and disputes kept inside the site, in Arabic and English, across several countries and currencies.",
      solution: "We built a Laravel API and a Next.js web app as one monorepo. Every ad can open a negotiation, coupons count down to expiry, and money moves through a ledgered wallet with holds that freeze funds while a dispute is open. Accounts earn points and medals, and the admin panel reviews ads, settles disputes, runs coupons, invoices, memberships and site content, with every decision written down as an ADR.",
      features: [
        { title: "Search that narrows fast", desc: "Category, country, city, budget and rating filters over live results." },
        { title: "Coupons with a clock", desc: "Merchant deals with original and discounted price and a live countdown." },
        { title: "Admin ad review", desc: "Every ad, its owner, price and status in one table, ready to act on." },
        { title: "Disputes with escrow", desc: "Open a dispute and the money is held until an admin settles it." }
      ],
      results: [ { value: 398, suffix: "", label: "API routes" }, { value: 384, suffix: "", label: "Automated test files" }, { value: 481, suffix: "", label: "Commits in 9 weeks" } ],
      shots: ["/work/harajcom/home.jpg", "/work/harajcom/search.jpg", "/work/harajcom/coupon.jpg", "/work/harajcom/admin-ads.jpg"]
    },
    {
      slug: "fawateer", title: "Aman Fawatiri", category: "Digital Invoices", kind: "mobile", year: 2026, color: "#16c2e6",
      tags: ["React Native", "Expo", "Laravel", "MySQL", "React"],
      desc: "One wallet for every receipt: merchants' point-of-sale systems push invoices in, and each one lands on the buyer's phone by mobile number.",
      client: "Aman Fawatiri", role: "Mobile app, API & admin dashboard", duration: "5 weeks", platforms: "iOS · Android · Admin web",
      challenge: "Paper receipts fade and e-mailed ones get lost, so warranties and returns depend on finding a slip nobody kept. Merchants already issue invoices from their own systems; what was missing was a way to hand each one to the buyer without changing how the merchant sells.",
      solution: "We built a signed ingestion API that any POS or ERP can push to: each invoice gets an internal number and follows its source through every later update, cancel or return. Buyers sign in with their mobile number and find every invoice already waiting, from every shop. The same app has a merchant mode for branches and staff, and an Arabic-first admin dashboard runs merchants, packages, subscriptions and the audit log.",
      features: [
        { title: "Sign in with your number", desc: "A one-time code, and every invoice sent to that number is yours." },
        { title: "Every invoice in one list", desc: "Search, filter by warranty, or group by shop." },
        { title: "Admin oversight", desc: "Every invoice from every merchant, branch and status in one table." },
        { title: "Invoices, as issued", desc: "Line items, payment method and a PDF copy to share." }
      ],
      results: [ { value: 179, suffix: "", label: "API routes" }, { value: 55, suffix: "", label: "App screens" }, { value: 215, suffix: "", label: "Commits in 5 weeks" } ],
      cover: ["/work/fawateer/app-onboarding.jpg", "/work/fawateer/app-home.jpg", "/work/fawateer/app-invoice.jpg"],
      shots: ["/work/fawateer/app-login.jpg", "/work/fawateer/app-invoices.jpg", "/work/fawateer/admin-invoices.jpg"]
    },
    {
      slug: "darzah", title: "Darzah", category: "Tailoring Commerce Platform", kind: "mobile", year: 2026, color: "#0d2d5e",
      tags: ["React Native", "Expo", "Node.js", "MongoDB", "Next.js"],
      desc: "A platform that gives every tailoring shop its own store: ready-made thobes, made-to-measure orders and fitting appointments, under the shop's own name on web and mobile.",
      client: "Darzah", role: "Platform, store app & merchant dashboard", duration: "6 weeks", platforms: "iOS · Android · Web store · Merchant dashboard",
      challenge: "Tailors sell two very different things: garments off the rail, and thobes cut to a customer's measurements from a fabric and a model they choose. Generic store builders handle the first and ignore the second, so most shops still take tailoring orders on paper and over WhatsApp.",
      solution: "We built Darzah as a platform rather than a shop: each tailor gets a store under its own name, an app and a web storefront on one Node.js and MongoDB backend. Customers buy ready-made pieces or walk through a tailoring flow: fabric, model, measurements, then a delivery or fitting slot. Merchants run orders, products, customers, appointments and reports from one dashboard.",
      features: [
        { title: "Choose the fabric", desc: "Cotton, wool and linen with colour, weight and price per metre." },
        { title: "Orders in one place", desc: "Purchases and tailoring orders with status, payment and delivery date." },
        { title: "Reports that add up", desc: "Sales, net profit and costs for any period, compared with the last." },
        { title: "Made to measure", desc: "Pick a thobe model, add measurements and book a fitting." }
      ],
      results: [ { value: 418, suffix: "", label: "App screens" }, { value: 285, suffix: "", label: "API test files" }, { value: 833, suffix: "", label: "Commits in 6 weeks" } ],
      cover: ["/work/darzah/app-tailoring.jpg", "/work/darzah/app-product.jpg", "/work/darzah/app-models.jpg"],
      shots: ["/work/darzah/app-fabrics.jpg", "/work/darzah/admin-orders.jpg", "/work/darzah/admin-reports.jpg"]
    },
    {
      slug: "asema", title: "Asima", category: "Social Marketplace", kind: "mobile", year: 2026, color: "#0f9488",
      tags: ["React Native", "Expo", "Laravel", "Vue"],
      desc: "A multi-vendor marketplace where celebrities curate the shelves: shoppers follow the people they trust, buy from their picks, and play daily games for rewards.",
      client: "Asima", role: "Mobile app, API & admin dashboard", duration: "3 months", platforms: "iOS · Android · Web · Admin panel",
      challenge: "Influencer recommendations sell, but the sale happens somewhere else and the influencer rarely sees it. The client wanted a marketplace where stores list their products, celebrities build their own shelves from them, and every order tracks back to the person who recommended it.",
      solution: "We built one Laravel platform with a Vue storefront, an Expo app and an admin panel. Vendors run their stores, celebrities get a page with their picks and social links, and commissions follow each order to the influencer who drove it. A lucky wheel, match predictions and free-gift offers bring shoppers back every day, and the admin panel manages orders, vendors, celebrities, payouts and campaigns.",
      features: [
        { title: "Play to win", desc: "A daily lucky wheel and match predictions that pay out in rewards." },
        { title: "Every order tracked", desc: "Status, vendor, buyer and total for each order, across all stores." },
        { title: "Celebrities on board", desc: "Admins approve influencers and manage their pages and payouts." },
        { title: "Shelves by people you trust", desc: "Each celebrity has a page of picks, sorted by category." }
      ],
      results: [ { value: 67, suffix: "", label: "App screens" }, { value: 127, suffix: "", label: "API routes" }, { value: 167, suffix: "", label: "Admin pages" } ],
      cover: ["/work/asema/app-onboarding.jpg", "/work/asema/app-home.jpg", "/work/asema/app-celebrity.jpg"],
      shots: ["/work/asema/app-rewards.jpg", "/work/asema/admin-orders.jpg", "/work/asema/admin-celebrities.jpg"]
    },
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

export type Content = typeof BC;
export type Project = Content["projects"][number];

/** Bumped whenever new content is swapped in, so the markup caches in home.js and case.js rebuild. */
export let contentVersion = 0;
let current: Content | null = null;

/** Swaps in content loaded from the API (see lib/api.ts). The bundled copy above stays as the fallback. */
export function setContent(content: Content) {
  if (content === current) return;
  current = content;
  Object.assign(BC, content);
  contentVersion++;
}

export function getProject(slug: string) {
  return BC.projects.find((p) => p.slug === slug) ?? null;
}
