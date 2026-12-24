/**
 * Fixed website content that rarely changes. Edit here; it does not come from the database.
 * (Products, projects, services, industries, ideas and articles DO come from the database
 *  and are edited in the Command Center.)
 */

/** Sample screens for the "Living Showroom" in the hero. Clearly labelled as sample data on the page. */
export const SHOWROOM_DEMO = [
  {
    label: 'SACCO', kicker: 'SACCO Management System', title: 'Members and loans today', chart: 'Savings this week (ETB)',
    kpis: [['Members', '1,240'], ['Loans out', '318'], ['Due this week', '42']],
    bars: [40, 55, 48, 70, 62, 85, 78],
    rows: [['Share registration', 'Approved'], ['Microloan #2214', 'Paid on time'], ['Passbook update', 'Synced']],
  },
  {
    label: 'Hospital', kicker: 'TENA-LESEW HMS', title: 'Clinic queue right now', chart: 'Patients per hour',
    kpis: [['Patients today', '86'], ['Waiting', '9'], ['Lab results', '23']],
    bars: [30, 65, 90, 72, 50, 58, 40],
    rows: [['OPD · Room 2', 'In consultation'], ['Laboratory', 'Results ready'], ['Pharmacy', 'Dispensed']],
  },
  {
    label: 'POS', kicker: 'POS & Business System', title: 'Shop sales today', chart: 'Sales by hour (ETB)',
    kpis: [['Sales (ETB)', '48,600'], ['Receipts', '137'], ['Low stock', '6']],
    bars: [20, 35, 60, 88, 70, 95, 66],
    rows: [['Counter 1 · Cash', 'ETB 2,450'], ['Counter 2 · Telebirr', 'ETB 1,180'], ['Stock alert', 'Reorder 3 items']],
  },
];

export const MARQUEE = ['Banks', 'SACCOs', 'Microfinance', 'Hospitals', 'Clinics', 'Schools', 'Government', 'NGOs', 'Retail', 'Factories', 'Hotels', 'Tourism'];

/** Home page numbers. Only use figures the company can prove. */
export const STATS = { years: 10, healthFacilities: 5, industries: 6 };

export const STEPS = [
  ['Understand', 'Free first consultation and site survey. We learn how your work really runs today.'],
  ['Design', 'Screens you approve before we build, with the Ethiopian calendar, Amharic and English.'],
  ['Build', 'Delivered in short steps you can test, with Telebirr and CBE Birr where you need them.'],
  ['Deliver and support', 'Staff training, then support by contract, remote and on-site, for years.'],
];

export const AI_CAPS = [
  ['ai', 'AI chatbots and virtual assistants', 'Answer customers 24/7 in Amharic and English, then hand over to your staff.'],
  ['chart', 'Intelligent business reporting', 'Reports and dashboards that explain what changed and why.'],
  ['gear', 'Business process automation', 'Remove repeated manual steps from approvals, data entry and follow-up.'],
  ['bulb', 'Emerging technology research', 'We test new ideas in our Innovation Lab before they reach clients.'],
];

/** Only list technologies the team actually uses. */
export const TECH = [
  ['Frontend', ['React', 'Vite', 'TypeScript', 'Tailwind CSS']],
  ['Backend', ['Node.js', 'Express', 'Laravel', 'PHP', 'ERPNext']],
  ['Databases', ['PostgreSQL', 'MySQL', 'Drizzle ORM']],
  ['Mobile', ['Flutter', 'React Native', 'Android']],
  ['Cloud and servers', ['Linux VPS', 'Nginx', 'PM2', 'cPanel']],
  ['AI and machine learning', ['Ollama', 'Local LLMs', 'AI APIs']],
  ['Networking', ['LAN and Wi-Fi', 'CCTV', 'Servers']],
  ['Cybersecurity', ['SSL', 'Access control', 'Backups', 'Audit logs']],
] as const;

export const INSIGHT_CATEGORIES = [
  'Software and Innovation',
  'Artificial Intelligence',
  'Digital Transformation',
  'Cybersecurity',
  'IT Infrastructure and Networking',
  'Cloud and Hosting',
  'FinTech and Digital Banking',
  'Healthcare Technology',
  'Business Technology',
  'Technology Guides and Tutorials',
];

export const WHYS = [
  ['Built for Ethiopia', 'Ethiopian calendar, Amharic and English, Telebirr and CBE Birr built in as standard.'],
  ['Proven and deployed', 'Real systems in daily use in hospitals, clinics, SACCOs and schools.'],
  ['End to end', 'Design, build, deploy, train and support: one partner for every step.'],
  ['Affordable and scalable', 'Priced for Ethiopian organizations and built to grow with you.'],
  ['Close to you', 'An office in Hawassa, with remote and on-site support.'],
  ['Honest delivery', 'Like the messenger in our name, we deliver what we agreed, on time.'],
];

export const VALUES = [
  ['ታማኝነት', 'Honesty'], ['ንጽህና', 'Purity of work'], ['ፍጥነት', 'Speed of delivery'], ['የማለዳ ስራ', 'Early diligence'],
];

/** Four-step working process for the Services page. */
export const SERVICE_PROCESS: [name: string, body: string][] = [
  ['Discover',   'Understand the organization\'s real workflow, systems and goals through free consultation and site survey.'],
  ['Plan',       'Design the right solution — screens, architecture and timeline — before writing a single line of code.'],
  ['Implement',  'Develop, test, deploy and configure with your team, delivering in short, reviewable steps.'],
  ['Support',    'Train staff, then maintain, improve and support the system on contract — remote and on-site, for years.'],
];

/** Six trust points for the Services "Why ENGELSTECH" section. */
export const SERVICE_TRUST: [title: string, body: string][] = [
  ['Local technical support in Hawassa',    'On-site and remote assistance from an Ethiopian team that understands your environment.'],
  ['Business-focused technology',           'Systems designed for how Ethiopian organizations actually work — not generic global templates.'],
  ['Software and infrastructure expertise', 'From custom applications to networks, cloud and security: one team, full capability.'],
  ['Amharic and English support',           'All systems, training and documentation available in both languages as standard.'],
  ['Flexible support arrangements',         'Monthly and annual contracts, ad-hoc support and remote assistance to fit your budget.'],
  ['One technology partner',                'Manage software, hardware, networks and training through a single accountable partner.'],
];

/** IT support package tiers — categories only; no invented prices or SLA commitments. */
export const PKG_TIERS = [
  { tier: 'Basic',    icon: 'shield' as const, highlight: false,
    description: 'Remote IT support for smaller organizations — troubleshooting, routine maintenance and technical advice.' },
  { tier: 'Standard', icon: 'gear'   as const, highlight: true,
    description: 'Remote and on-site support with preventive maintenance, priority response and regular system health checks.' },
  { tier: 'Advanced', icon: 'chart'  as const, highlight: false,
    description: 'Comprehensive IT management — full remote and on-site coverage, proactive monitoring and dedicated support.' },
];

/** Full 8-value grid for the About page. */
export const CORE_VALUES: [am: string, en: string, detail: string][] = [
  ['ታማኝነት', 'Honesty',               'We deliver what we agreed — unchanged, on time, in full.'],
  ['ንጽህና',   'Purity of work',        'Clean code, clear agreements, honest results.'],
  ['ፍጥነት',   'Speed of delivery',     'We start early and work without wasting your time.'],
  ['',         'Customer first',       'Your organization\'s goals come before ours in every decision.'],
  ['የማለዳ ስራ', 'Early diligence',     'We prepare and act before problems arrive.'],
  ['',         'Professionalism',      'Licensed, experienced and accountable at every step.'],
  ['አገልግሎት', 'Faithful service',      'Support and care that continues long after delivery.'],
  ['',         'Continuous improvement', 'We build, learn and improve with every system we deliver.'],
];

export const LEADERSHIP = [
  ['Bezawit Yirgu', 'Co-Founder and General Manager'],
  ['Temesgen Fikadu', 'Co-Founder and Technical Advisor'],
  ['Gemechis Aman', 'Technical Director'],
  ['Hayder Aman', 'Executive Technical Officer'],
];
