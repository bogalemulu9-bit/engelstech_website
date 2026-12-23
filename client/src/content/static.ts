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
  'Technology news', 'AI news', 'Software and innovation', 'IT tips', 'Digital transformation',
  'Business management', 'Leadership', 'Technology education', 'Cybersecurity awareness',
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
  ['ታማኝነት', 'Honesty'], ['ንጽህና', 'Integrity'], ['ፍጥነት', 'Speed'], ['የማለዳ ስራ', 'Early diligence'],
];

export const LEADERSHIP = [
  ['Bezawit Yirgu', 'Co-Founder and General Manager'],
  ['Temesgen Fikadu', 'Co-Founder and Technical Advisor'],
  ['Gemechis Aman', 'Technical Director'],
  ['Hayder Aman', 'Executive Technical Officer'],
];
