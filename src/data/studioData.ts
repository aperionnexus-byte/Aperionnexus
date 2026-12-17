export interface ArchitectureNode {
  id: string;
  label: string;
  detail: string;
  connectedBlocks: number[];
}

export interface BuildingBlock {
  index: string;
  title: string;
  status: 'active' | 'ready';
  summary: string;
}

export interface ProcessStage {
  id: string;
  index: string;
  name: string;
  heading: string;
  description: string;
  steps: {
    id: string;
    label: string;
    status: 'edited' | 'queued' | 'verified';
  }[];
  deliverableTitle: string;
  deliverableSummary: string;
  toastMessage: string;
}

export interface CaseStudyMetric {
  value: string;
  label: string;
  detail: string;
}

export interface CaseStudyLayer {
  layer: string;
  spec: string;
}

export interface CaseStudy {
  id: string;
  title: string;
  industry: string;
  year: string;
  image: string;
  imageAlt: string;
  imagePosition?: string;
  liveUrl?: string;
  summary: string;
  metric: string;
  challenge: string;
  architecture: string;
  deliverables: string[];
  architectureMetrics: CaseStudyMetric[];
  architectureLayers: CaseStudyLayer[];
  clientBackground: {
    location: string;
    established: string;
    engagement: string;
    overview: string;
  };
  testimonial?: {
    quote: string;
    author: string;
    role: string;
  };
}

export type ServiceCategory =
  | 'Design & Brand'
  | 'Engineering'
  | 'AI & Data'
  | 'Enterprise & Security'
  | 'Growth';

export interface ServiceOffering {
  number: string;
  title: string;
  category: ServiceCategory;
  summary: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ClientReview {
  id: string;
  quote: string;
  author: string;
  role: string;
  company: string;
  metric: string;
  metricLabel: string;
}

export const HERO_MONITOR_IMAGE_PRIMARY =
  '/assets/aistudio/Executive_Workspace_at_Dusk_e93a58f8.png';

export const HERO_MONITOR_IMAGE_FALLBACK =
  '/src/assets/images/studio_manhattan_4k_1796746859363.jpg';

export const FOUNDER_PORTRAIT_IMAGE =
  '/src/assets/images/founder_studio_portrait_1796741971499.jpg';

export const STUDIO_COPY = {
  brand: 'Aperion Nexus',
  email: 'hello@aperionnexus.com',
  location: 'APERIONNEXUS.COM · EST. 2024',
  tagline: 'Creativity Meets Digital Architecture',
  heroLine: 'We build brands, websites & digital systems that drive business growth.',
  heroOffering: 'Web · Apps · Growth',
  socialLinks: [
    { label: 'Website — aperionnexus.com', href: 'https://aperionnexus.com/' },
    { label: 'LinkedIn — Aperion Nexus', href: 'https://linkedin.com' },
  ],
};

export const MANIFESTO_STATEMENTS = [
  'We build brands, websites, and scalable digital systems engineered specifically to drive measurable business growth.',
  'Generic reskinned templates erode trust and stall conversions. Every platform we ship is custom-architected from the ground up.',
  'From headless Shopify storefronts and mobile applications to Core Web Vitals speed engineering, creativity meets digital architecture.',
  'Strategy-first methodology, sub-second performance, and transparent execution from discovery through ongoing growth.',
];

export const CLIENT_INPUTS: ArchitectureNode[] = [
  {
    id: 'in-1',
    label: 'Brand Vision',
    detail: 'Clarifying market positioning, visual identity, and audience trust signals.',
    connectedBlocks: [0, 2],
  },
  {
    id: 'in-2',
    label: 'Legacy Website',
    detail: 'Auditing Core Web Vitals, conversion leaks, and bloated template code.',
    connectedBlocks: [0, 1],
  },
  {
    id: 'in-3',
    label: 'Storefront Catalog',
    detail: 'Structuring product feeds for fast headless Shopify and e-commerce builds.',
    connectedBlocks: [1, 3],
  },
  {
    id: 'in-4',
    label: 'Mobile Roadmap',
    detail: 'Mapping native and cross-platform mobile workflows for high retention.',
    connectedBlocks: [2, 3],
  },
  {
    id: 'in-5',
    label: 'Ad & Funnel Data',
    detail: 'Connecting Meta Ads, attribution, and analytics to landing experiences.',
    connectedBlocks: [4, 5],
  },
  {
    id: 'in-6',
    label: 'SEO Benchmarks',
    detail: 'Structuring semantic markup, speed budgets, and technical search authority.',
    connectedBlocks: [1, 4],
  },
  {
    id: 'in-7',
    label: 'Booking Flows',
    detail: 'Streamlining patient, customer, and lead scheduling into frictionless UX.',
    connectedBlocks: [2, 3],
  },
  {
    id: 'in-8',
    label: 'Revenue Targets',
    detail: 'Aligning every design and engineering milestone to commercial KPIs.',
    connectedBlocks: [0, 5],
  },
];

export const BUILDING_BLOCKS: BuildingBlock[] = [
  {
    index: '01',
    title: 'Brand Strategy & UI/UX',
    status: 'active',
    summary: 'Original visual identity, typography systems, and zero-template interfaces.',
  },
  {
    index: '02',
    title: 'Custom Web Architecture',
    status: 'ready',
    summary: 'Sub-second web platforms engineered for 99+ Core Web Vitals scores.',
  },
  {
    index: '03',
    title: 'Headless E-Commerce',
    status: 'ready',
    summary: 'Bespoke headless Shopify storefronts designed for luxury & high-volume brands.',
  },
  {
    index: '04',
    title: 'Mobile Applications',
    status: 'ready',
    summary: 'Scalable cross-platform and native mobile apps built for daily engagement.',
  },
  {
    index: '05',
    title: 'SEO & Conversion Engine',
    status: 'ready',
    summary: 'Technical search architecture and conversion rate optimization baked in.',
  },
  {
    index: '06',
    title: 'Performance Marketing',
    status: 'ready',
    summary: 'Data-backed Meta Ads, campaign telemetry, and measurable acquisition scale.',
  },
];

export const OUTCOMES: ArchitectureNode[] = [
  {
    id: 'out-1',
    label: 'Sub-Second Load Speed',
    detail: 'Core Web Vitals optimized across mobile and desktop viewports.',
    connectedBlocks: [1, 2],
  },
  {
    id: 'out-2',
    label: 'Zero-Template Craft',
    detail: 'Distinctive digital identity engineered solely for your category.',
    connectedBlocks: [0, 2],
  },
  {
    id: 'out-3',
    label: 'Higher Conversion Rate',
    detail: 'Frictionless checkout, consultation booking, and lead capture flows.',
    connectedBlocks: [2, 4],
  },
  {
    id: 'out-4',
    label: 'Organic Search Growth',
    detail: 'Clean semantic architecture engineered to compound search visibility.',
    connectedBlocks: [1, 4],
  },
  {
    id: 'out-5',
    label: 'Native-Grade Mobile UX',
    detail: 'Responsive web and mobile apps built for effortless thumb navigation.',
    connectedBlocks: [3],
  },
  {
    id: 'out-6',
    label: 'Real-Time Ad Telemetry',
    detail: 'Fast campaign tracking and attribution for profitable paid growth.',
    connectedBlocks: [5],
  },
  {
    id: 'out-7',
    label: 'Full Code Ownership',
    detail: 'Clean, maintainable repositories with zero agency lock-in.',
    connectedBlocks: [1, 3],
  },
  {
    id: 'out-8',
    label: 'Compounding Revenue',
    detail: 'Digital platforms that keep converting long after launch day.',
    connectedBlocks: [4, 5],
  },
];

export const PROCESS_STAGES: ProcessStage[] = [
  {
    id: 'stage-1',
    index: '01',
    name: 'Discovery & Research',
    heading: 'Discovery & Market Research',
    description:
      'We immerse ourselves in your business model, customer psychology, and competitive landscape to identify high-leverage digital opportunities.',
    steps: [
      { id: 's1-1', label: 'Audience, funnel & competitor audit', status: 'edited' },
      { id: 's1-2', label: 'Technical performance & SEO baseline', status: 'queued' },
    ],
    deliverableTitle: 'Discovery & Growth Brief',
    deliverableSummary:
      'Clear commercial objectives, conversion bottleneck audit, and category differentiation map.',
    toastMessage: 'Aperion Nexus updated Audience & funnel audit',
  },
  {
    id: 'stage-2',
    index: '02',
    name: 'Strategy & Planning',
    heading: 'Strategy & Digital Architecture',
    description:
      'We blueprint your brand direction, information hierarchy, content strategy, and technical stack before a single pixel is finalized.',
    steps: [
      { id: 's2-1', label: 'Site architecture & brand direction blueprint', status: 'verified' },
      { id: 's2-2', label: 'Headless stack & conversion wireframe plan', status: 'edited' },
    ],
    deliverableTitle: 'Architecture & Strategy Blueprint',
    deliverableSummary:
      'Interactive wireframes, sitemap, content hierarchy, and milestone delivery schedule.',
    toastMessage: 'Your team approved Brand direction blueprint',
  },
  {
    id: 'stage-3',
    index: '03',
    name: 'Design & Development',
    heading: 'Custom Design & Engineering',
    description:
      'Craft-led UI/UX design meets clean custom engineering—zero reskinned templates, engineered for Core Web Vitals speed and accessibility.',
    steps: [
      { id: 's3-1', label: 'Bespoke UI/UX system & responsive frontend', status: 'edited' },
      { id: 's3-2', label: 'Core Web Vitals & cross-device QA pass', status: 'queued' },
    ],
    deliverableTitle: 'Production Digital Platform',
    deliverableSummary:
      'Sub-second custom website, storefront, or mobile application ready for live traffic.',
    toastMessage: 'AI agent verified Core Web Vitals pass (99/100)',
  },
  {
    id: 'stage-4',
    index: '04',
    name: 'Launch & Growth',
    heading: 'Launch, SEO & Performance Growth',
    description:
      'Launch is day one. We deploy with full analytics, drive organic SEO authority, optimize Meta Ads campaigns, and compound conversions.',
    steps: [
      { id: 's4-1', label: 'Production cutover & attribution tracking', status: 'verified' },
      { id: 's4-2', label: 'Ongoing SEO, CRO & performance campaigns', status: 'edited' },
    ],
    deliverableTitle: 'Live Growth & Telemetry Engine',
    deliverableSummary:
      'Zero-downtime deployment paired with continuous conversion optimization and campaign scaling.',
    toastMessage: 'Aperion Nexus deployed Live SEO & CRO telemetry',
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'jains-computer',
    title: 'Jains Computer',
    industry: 'EdTech · Most Recent',
    year: '2026',
    image: '/src/assets/images/work_jainscomputer.png',
    imageAlt: 'Jains Computer job-oriented IT & AI training institute flagship web platform in Jaipur',
    imagePosition: 'object-top',
    liveUrl: 'https://jainscomputer.com/',
    summary:
      'Most recent flagship launch for Jaipur’s premier job-oriented computer training institute, featuring an interactive 3D student showcase, structured career tracks across AI, design, and full-stack programming, and instant consultation booking.',
    metric: 'Latest 2026 · 15K+ students · 4.9★ rated',
    challenge:
      'Prospective students struggled to compare 15+ career tracks, placement outcomes, and batch schedules on a cluttered legacy brochure site before dropping off on mobile.',
    architecture:
      'Engineered a high-speed Next.js App Router platform with an interactive 3D fanned studio carousel, structured course taxonomy, hiring partner marquee, and instant WhatsApp & callback routing.',
    deliverables: ['Next.js App Router', 'Interactive 3D Carousel', 'Course Finder', 'Lead Capture Engine'],
    architectureMetrics: [
      { value: '15K+', label: 'Students Trained', detail: 'Unified campus & online cohort showcase' },
      { value: '100+', label: 'Hiring Partners', detail: 'Placement ecosystem & career roadmap' },
      { value: '99/100', label: 'Core Web Vitals', detail: 'AVIF/WebP media & instant route loads' },
    ],
    architectureLayers: [
      { layer: 'Frontend Runtime', spec: 'Next.js App Router with static-cached course & blog routes' },
      { layer: 'Interactive Showcase', spec: '3D perspective cover carousel & marquee hiring-partner strip' },
      { layer: 'Curriculum Engine', spec: 'Dynamic course cards covering AI, Marketing, AutoCAD & Dev' },
      { layer: 'Conversion Routing', spec: 'Direct free consultation drawer & WhatsApp counseling triggers' },
    ],
    clientBackground: {
      location: 'Jhotwara, Jaipur, India',
      established: '15+ Career Programs',
      engagement: 'Flagship EdTech Platform & Brand Architecture',
      overview:
        'Founded by Sanmati Jain and led by Director Aadish Jain in Jaipur, Jains Computer bridges classroom mentorship with job-ready technical education—from AI image generation and digital marketing to Tally GST, AutoCAD, and software engineering. Aperion Nexus crafted their 2026 digital flagship to turn course discovery into direct student admissions.',
    },
  },
  {
    id: 'myfashionista',
    title: 'Myfashionista',
    industry: "Women's Couture",
    year: '2026',
    image: '/src/assets/images/work_myfashionista.png',
    imageAlt: 'Myfashionista editorial women’s fashion and couture e-commerce showcase',
    imagePosition: 'object-top',
    liveUrl: 'https://myfashionistaa.netlify.app/',
    summary:
      'A high-converting, performance-tuned e-commerce flagship built exclusively for women’s fashion, ethnic couture, and contemporary apparel with instant filtering and single-tap mobile checkout.',
    metric: '+160% mobile orders · Sub-second UX',
    challenge:
      'Monolithic e-commerce templates slowed catalog filtering and introduced multi-step mobile checkout friction that caused high-intent fashion shoppers to drop off.',
    architecture:
      'Replaced legacy template overhead with a bespoke high-speed storefront featuring instant interactive collection filters and a streamlined slide-out mobile drawer checkout.',
    deliverables: ['Headless E-Commerce', 'Instant Filtering', 'Mobile Drawer Checkout'],
    architectureMetrics: [
      { value: '+160%', label: 'Mobile Orders', detail: 'Driven by single-tap drawer checkout' },
      { value: '<0.5s', label: 'Filter Latency', detail: 'Instant zero-reload facet sorting' },
      { value: '99/100', label: 'Core Web Vitals', detail: 'Zero monolithic theme overhead' },
    ],
    architectureLayers: [
      { layer: 'Catalog Engine', spec: 'Instant client-side size, color & silhouette filtering' },
      { layer: 'Mobile Checkout', spec: 'Slide-out single-tap bag & accelerated payment drawer' },
      { layer: 'Editorial Layout', spec: 'Lookbook-first responsive grid tuned for thumb navigation' },
      { layer: 'Edge Delivery', spec: 'CDN-distributed static assets & preloaded hero frames' },
    ],
    clientBackground: {
      location: 'India · D2C Apparel',
      established: 'Contemporary & Ethnic Couture',
      engagement: 'Mobile-First E-Commerce Flagship',
      overview:
        'Founded by Vishal Singh, Myfashionista serves style-conscious shoppers seeking curated women’s apparel and ethnic couture—with over 80% of traffic arriving on mobile devices from social discovery. Aperion Nexus engineered a bespoke editorial storefront designed to eliminate browse-to-bag friction and scale mobile order volume.',
    },
    testimonial: {
      quote:
        'Aperion Nexus built a high-converting women’s fashion storefront for Myfashionista, driving sub-second page speeds and boosting mobile order volume by 160%.',
      author: 'Vishal Singh',
      role: 'Founder & CEO, Myfashionista',
    },
  },
  {
    id: 'house-of-karnnikaraa',
    title: 'House of Karnnikaraa',
    industry: 'Heritage Jewellery',
    year: '2025',
    image: '/src/assets/images/work_karnnikaraa.png',
    imageAlt: 'House of Karnnikaraa handcrafted fine jewellery displayed on natural travertine stone',
    imagePosition: 'object-center',
    liveUrl: 'https://houseofkarnnikaraa.com/',
    summary:
      'Complete digital overhaul for Jaipur’s heritage silver and fine jewellery house, transforming a sluggish legacy storefront into a sub-second conversion engine with seamless inventory sync.',
    metric: '300% speed boost · +42% conversions',
    challenge:
      'Legacy storefront themes, render-blocking scripts, and heavy uncompressed product media throttled mobile browsing and stalled checkout conversions.',
    architecture:
      'Engineered a high-scale headless storefront powered by Next.js, Shopify API, Tailwind CSS, and GraphQL with Core Web Vitals optimization and 99.9% uptime.',
    deliverables: ['Next.js', 'Shopify API', 'GraphQL Sync', 'Core Web Vitals'],
    architectureMetrics: [
      { value: '300%', label: 'Speed Boost', detail: '0.4s mobile LCP post-rebuild' },
      { value: '+42%', label: 'Conversion Lift', detail: 'First-month checkout velocity' },
      { value: '99.9%', label: 'System Uptime', detail: 'Real-time GraphQL inventory sync' },
    ],
    architectureLayers: [
      { layer: 'Frontend Runtime', spec: 'Next.js App Router with edge-cached collection pages' },
      { layer: 'Commerce Layer', spec: 'Shopify Storefront GraphQL API & automated SKU sync' },
      { layer: 'Media Pipeline', spec: 'Responsive AVIF/WebP macro jewellery asset delivery' },
      { layer: 'Performance Budget', spec: 'Zero render-blocking apps; sub-second interaction latency' },
    ],
    clientBackground: {
      location: 'Jaipur, India',
      established: 'Founded 2017',
      engagement: 'Headless Storefront Rebuild & CRO',
      overview:
        'Founded by Ayush Khandelwal in Jaipur, House of Karnnikaraa crafts heirloom sterling silver and fine jewellery rooted in Rajasthani metalwork. As demand scaled across India and international collectors, their monolithic template storefront could no longer carry macro photography or high-volume launches without stalling.',
    },
    testimonial: {
      quote:
        'The team at Aperion Nexus rebuilt our heritage silver storefront, boosting speed by 300% and increasing conversions by 42% in the very first month.',
      author: 'Ayush Khandelwal',
      role: 'Founder & Managing Director, House of Karnnikaraa',
    },
  },
  {
    id: 'saphrene',
    title: 'Saphrene',
    industry: 'Botanicals & Tea',
    year: '2025',
    image: '/src/assets/images/work_saphrene.png',
    imageAlt: 'Saphrene Organic Botanicals whole-flower herbal tea pouches including Blue Pea Bliss, Chamomile Calm, and Hibiscus Glow',
    imagePosition: 'object-center',
    liveUrl: 'https://saphrene.com',
    summary:
      'A luxury e-commerce experience crafted for Saphrene Organic Botanicals to evoke the sensory ritual of biodynamic whole-flower wellness teas with 0.4s page loads and fluid checkout flows.',
    metric: '+142% revenue · 0.4s load speed',
    challenge:
      'Translating the tactile, ceremonial feel of artisanal botanical blends into an online storefront without sacrificing sub-second mobile performance or repeat purchase velocity.',
    architecture:
      'Architected a custom React 19 + Vite PWA experience with dynamic scroll choreography, edge-cached imagery, and frictionless repeat-order checkout flows.',
    deliverables: ['React 19 & Vite', 'Custom Motion UI', 'PWA Storefront', 'CRO Checkout'],
    architectureMetrics: [
      { value: '+142%', label: 'Revenue Growth', detail: 'Post-launch storefront lift' },
      { value: '0.4s', label: 'Page Load Speed', detail: 'Sub-second mobile & desktop LCP' },
      { value: '68%', label: 'Repeat Conversion', detail: 'Streamlined ritual reorder flow' },
    ],
    architectureLayers: [
      { layer: 'Frontend Runtime', spec: 'React 19 + Vite SPA/PWA with granular code splitting' },
      { layer: 'Motion & Craft', spec: 'GPU-composited scroll choreography & sensory product views' },
      { layer: 'Checkout Flow', spec: 'Persistent cart drawer with rapid bundle & refill selection' },
      { layer: 'Retention Stack', spec: 'Installable PWA caching with instant repeat visits' },
    ],
    clientBackground: {
      location: 'India · Global D2C',
      established: 'Botanical Wellness House',
      engagement: 'Flagship E-Commerce & Brand Experience',
      overview:
        'Led by Creative Director & Founder Khushi Khandelwal, Saphrene Organic Botanicals curates handpicked, caffeine-free whole-flower infusions—including Blue Pea Bliss, Chamomile Calm, and Hibiscus Glow. They partnered with Aperion Nexus to translate their calm, tactile packaging and tea ritual into a lightning-fast flagship built for repeat customers.',
    },
    testimonial: {
      quote:
        'Our botanical brand Saphrene needed a highly immersive e-commerce experience with sub-second page loads. Execution was standard-setting and boosted our repeat sales by 68%.',
      author: 'Khushi Khandelwal',
      role: 'Creative Director & Founder, Saphrene',
    },
  },
  {
    id: 'ratnamala',
    title: 'Ratnamala Fine Jewellery',
    industry: 'Luxury Jewellery',
    year: '2025',
    image: '/src/assets/images/work_ratnamala.png',
    imageAlt: 'Ratnamala handcrafted gold, diamond, and gemstone fine jewellery digital catalog',
    imagePosition: 'object-center',
    liveUrl: 'https://ratna-mala.com',
    summary:
      'An exquisite digital flagship celebrating handcrafted gold, diamond, and uncut gemstone jewellery—engineered with 100% Core Web Vitals and private bespoke inquiry workflows.',
    metric: '5× brand lift · +110% lead inquiries',
    challenge:
      'Showcasing intricate high-resolution gold and diamond craftsmanship without slow page loads or generic e-commerce templates that dilute luxury positioning.',
    architecture:
      'Built a custom React 19 + Cloudinary media pipeline delivering museum-grade macro imagery at sub-second speed with concierge private-viewing inquiry flows.',
    deliverables: ['React 19', 'Cloudinary Media API', 'Digital Lookbook', 'Concierge Lead Flow'],
    architectureMetrics: [
      { value: '5×', label: 'Brand Elevation', detail: 'High-ticket collector positioning' },
      { value: '+110%', label: 'Lead Inquiries', detail: 'Private viewing & bespoke requests' },
      { value: '100%', label: 'Core Web Vitals', detail: 'Lossless luxury macro delivery' },
    ],
    architectureLayers: [
      { layer: 'Editorial Frontend', spec: 'React 19 + Tailwind bespoke editorial lookbook architecture' },
      { layer: 'Asset Delivery', spec: 'Cloudinary automated responsive scaling & progressive zoom' },
      { layer: 'Concierge CRM', spec: 'Direct bespoke consultation routing per jewellery piece' },
      { layer: 'SEO Foundation', spec: 'Structured luxury catalog schema & canonical indexing' },
    ],
    clientBackground: {
      location: 'Jaipur, India',
      established: 'Fine Gold & Diamond Atelier',
      engagement: 'Digital Flagship & Bespoke Catalog',
      overview:
        'Led by Founder & CEO Jitesh Dangayach, Ratnamala crafts heirloom gold, ruby, and diamond jewellery for discerning collectors. Aperion Nexus architected a refined digital flagship reflecting the atelier’s craftsmanship while lifting high-ticket inquiries by 110%.',
    },
    testimonial: {
      quote:
        'Aperion Nexus created a breathtaking digital flagship for Ratnamala, reflecting the true luxury of our handcrafted jewellery with 100% Core Web Vitals.',
      author: 'Jitesh Dangayach',
      role: 'Founder & CEO, Ratnamala Fine Jewellery',
    },
  },
  {
    id: 'clicksmeta',
    title: 'Clicksmeta Platform',
    industry: 'AdTech & SaaS',
    year: '2025',
    image: '/src/assets/images/work_clicksmeta.png',
    imageAlt: 'Clicksmeta performance marketing, Meta Ads optimization, and affiliate analytics dashboard',
    imagePosition: 'object-center',
    liveUrl: 'https://clickksmetta.netlify.app/',
    summary:
      'An enterprise affiliate campaign tracking and Meta Ads optimization platform engineered for real-time conversion attribution, server-side CAPI telemetry, and 4.5× ROAS scaling.',
    metric: '4.5× ROAS · 0.2s analytics',
    challenge:
      'Performance marketers faced delayed third-party pixel reporting and fragmented affiliate dashboards that obscured real-time Meta Ads spend efficiency.',
    architecture:
      'Engineered a high-concurrency React 19 telemetry interface connected to Meta Graph API and Server-Side Conversions API (CAPI) microservices with 99.9% attribution accuracy.',
    deliverables: ['React 19 Dashboard', 'Meta Graph API', 'Server-Side CAPI', 'REST Telemetry'],
    architectureMetrics: [
      { value: '4.5×', label: 'Campaign ROAS', detail: 'Real-time budget reallocation' },
      { value: '0.2s', label: 'Analytics Speed', detail: 'Sub-second multi-campaign query' },
      { value: '99.9%', label: 'Attribution', detail: 'Server-side CAPI deduplication' },
    ],
    architectureLayers: [
      { layer: 'Telemetry UI', spec: 'React 19 real-time campaign & funnel analytics workspace' },
      { layer: 'Attribution Core', spec: 'Meta Graph API & Server-Side CAPI event deduplication' },
      { layer: 'Data Pipeline', spec: 'High-concurrency REST endpoints with low-latency caching' },
      { layer: 'Scale Controls', spec: 'Automated ROAS thresholds & affiliate payout tracking' },
    ],
    clientBackground: {
      location: 'India · Global AdTech',
      established: 'Performance & Affiliate SaaS',
      engagement: 'SaaS Dashboard & Attribution Engine',
      overview:
        'Founded by Aman Kumar Singh, Clicksmeta equips affiliate teams and media buyers with clear, real-time attribution across Meta Ads funnels. Aperion Nexus built their sub-second campaign tracking dashboard to eliminate reporting lag and scale profitable ad spend.',
    },
    testimonial: {
      quote:
        'Clicksmeta needed a lightning-fast campaign tracking interface with sub-second analytics reporting. Aperion Nexus engineered an enterprise Meta Ads and affiliate optimization dashboard.',
      author: 'Aman Kumar Singh',
      role: 'Founder & CEO, Clicksmeta Platform',
    },
  },
];

export const SERVICES: ServiceOffering[] = [
  {
    number: '01',
    title: 'Branding',
    category: 'Design & Brand',
    summary:
      'Visual identity systems, positioning, typography, and brand guidelines built for category authority.',
  },
  {
    number: '02',
    title: 'Web Development',
    category: 'Engineering',
    summary:
      'Custom high-performance websites and scalable web platforms engineered for sub-second load speeds.',
  },
  {
    number: '03',
    title: 'UI/UX Design',
    category: 'Design & Brand',
    summary:
      'Research-driven interfaces, interactive prototypes, and zero-template design systems tuned to convert.',
  },
  {
    number: '04',
    title: 'Mobile App Development',
    category: 'Engineering',
    summary:
      'Native and cross-platform iOS and Android applications built for fluid performance and retention.',
  },
  {
    number: '05',
    title: 'Custom Software Development',
    category: 'Engineering',
    summary:
      'Bespoke internal platforms, APIs, and mission-critical software tailored to exact operational workflows.',
  },
  {
    number: '06',
    title: 'SaaS Development',
    category: 'Engineering',
    summary:
      'Multi-tenant cloud products with resilient architecture, subscription workflows, and crisp analytics.',
  },
  {
    number: '07',
    title: 'AI',
    category: 'AI & Data',
    summary:
      'Custom generative AI integrations, intelligent copilots, and production-grade LLM product features.',
  },
  {
    number: '08',
    title: 'Automation',
    category: 'AI & Data',
    summary:
      'End-to-end operational and workflow automation eliminating manual bottlenecks across business systems.',
  },
  {
    number: '09',
    title: 'SEO Services',
    category: 'Growth',
    summary:
      'Technical search architecture, Core Web Vitals optimization, and authority growth for organic traffic.',
  },
  {
    number: '10',
    title: 'MVP Development',
    category: 'Engineering',
    summary:
      'Rapid, launch-ready minimum viable products architected cleanly so they scale smoothly post-validation.',
  },
  {
    number: '11',
    title: 'Cybersecurity Services',
    category: 'Enterprise & Security',
    summary:
      'Application hardening, security audits, and proactive threat protection across cloud and web stacks.',
  },
  {
    number: '12',
    title: 'Machine Learning Solutions',
    category: 'AI & Data',
    summary:
      'Predictive models, intelligent data pipelines, and applied machine learning tuned for measurable ROI.',
  },
  {
    number: '13',
    title: 'Security Patch Updates',
    category: 'Enterprise & Security',
    summary:
      'Ongoing vulnerability monitoring, dependency remediation, and zero-downtime security maintenance.',
  },
  {
    number: '14',
    title: 'ERP & CRM Integration',
    category: 'Enterprise & Security',
    summary:
      'Unified real-time pipelines connecting enterprise ERP, CRM, inventory, and customer operations.',
  },
  {
    number: '15',
    title: 'ServiceNow',
    category: 'Enterprise & Security',
    summary:
      'Custom ServiceNow implementations, ITSM workflow automation, and tailored enterprise service portals.',
  },
  {
    number: '16',
    title: 'IT Consulting',
    category: 'Enterprise & Security',
    summary:
      'Technical architecture reviews, cloud modernization roadmaps, and senior advisory for scaling teams.',
  },
  {
    number: '17',
    title: 'E-Commerce Solutions',
    category: 'Engineering',
    summary:
      'High-converting headless Shopify and custom storefronts built for frictionless mobile checkout.',
  },
  {
    number: '18',
    title: 'Digital Marketing',
    category: 'Growth',
    summary:
      'Performance acquisition, Meta Ads management, and conversion rate optimization built for ROAS scale.',
  },
  {
    number: '19',
    title: 'Content Strategy',
    category: 'Growth',
    summary:
      'Editorial positioning, conversion messaging, and structured content engines that build lasting trust.',
  },
  {
    number: '20',
    title: 'AI Training',
    category: 'AI & Data',
    summary:
      'Practical executive and team AI enablement, custom workflow training, and safe deployment playbooks.',
  },
];

export const CLIENT_REVIEWS: ClientReview[] = [
  {
    id: 'rev-karnnikaraa',
    quote:
      'The team at Aperion Nexus rebuilt our heritage silver storefront, boosting speed by 300% and increasing conversions by 42% in the very first month.',
    author: 'Ayush Khandelwal',
    role: 'Founder & Managing Director',
    company: 'House of Karnnikaraa',
    metric: '+42%',
    metricLabel: 'First-month conversion lift',
  },
  {
    id: 'rev-saphrene',
    quote:
      'Our botanical brand Saphrene needed a highly immersive e-commerce experience with sub-second page loads. Execution was standard-setting and boosted our repeat sales by 68%.',
    author: 'Khushi Khandelwal',
    role: 'Creative Director & Founder',
    company: 'Saphrene Organic Botanicals',
    metric: '68%',
    metricLabel: 'Repeat sales growth',
  },
  {
    id: 'rev-myfashionista',
    quote:
      'Aperion Nexus built a high-converting women’s fashion storefront for Myfashionista, driving sub-second page speeds and boosting mobile order volume by 160%.',
    author: 'Vishal Singh',
    role: 'Founder & CEO',
    company: 'Myfashionista',
    metric: '+160%',
    metricLabel: 'Mobile order volume',
  },
  {
    id: 'rev-ratnamala',
    quote:
      'Aperion Nexus created a breathtaking digital flagship for Ratnamala, reflecting the true luxury of our handcrafted jewellery with 100% Core Web Vitals.',
    author: 'Jitesh Dangayach',
    role: 'Founder & CEO',
    company: 'Ratnamala Fine Jewellery',
    metric: '5×',
    metricLabel: 'Brand perception & inquiry lift',
  },
  {
    id: 'rev-clicksmeta',
    quote:
      'Clicksmeta needed a lightning-fast campaign tracking interface with sub-second analytics reporting. Aperion Nexus engineered an enterprise Meta Ads and affiliate optimization dashboard.',
    author: 'Aman Kumar Singh',
    role: 'Founder & CEO',
    company: 'Clicksmeta Platform',
    metric: '4.5×',
    metricLabel: 'Campaign ROAS scale',
  },
];

export const INITIAL_FAQS: FaqItem[] = [
  {
    id: 'faq-1',
    question: 'Do you use pre-built templates or custom code?',
    answer:
      'Never templates. Every Aperion Nexus website, headless storefront, and mobile app is custom-designed and engineered from scratch for sub-second speed and brand authority.',
  },
  {
    id: 'faq-2',
    question: 'What industries does Aperion Nexus work with?',
    answer:
      'We partner with e-commerce brands, SaaS startups, luxury jewellery houses, healthcare clinics, real estate agencies, educational institutes, and growth-focused local businesses.',
  },
  {
    id: 'faq-3',
    question: 'Can you handle both design, development, and growth marketing?',
    answer:
      'Yes. We unite brand strategy, UI/UX design, custom web and mobile development, technical SEO, CRO, and Meta Ads performance marketing under one cohesive roof.',
  },
  {
    id: 'faq-4',
    question: 'How do we start a project or book a consultation?',
    answer:
      'Share what you are building in the contact form below or reach out via aperionnexus.com. We offer a free discovery consultation to map your architecture and growth plan.',
  },
];
