/**
 * Fills the database with EngelsTech's starting content.
 *   npm run db:seed
 * Safe to run again: existing items (same slug) are updated, not duplicated.
 *
 * HONESTY RULE: items whose status is not yet confirmed are seeded as PENDING_APPROVAL.
 * The General Manager confirms them in Command Center before they appear on the website.
 */
import bcrypt from 'bcryptjs';
import { count, eq } from 'drizzle-orm';
import { db, pool, schema } from './index.js';
import type { DeliveryStatus, PublishStatus } from './schema.js';

const P: PublishStatus = 'PUBLISHED';
const PENDING: PublishStatus = 'PENDING_APPROVAL';

const services = [
  { slug: 'custom-software', title: 'Custom software development', body: 'Business systems, ERPs and platforms designed around how your organization actually works, in Amharic and English.', icon: 'code', core: true },
  { slug: 'web-applications', title: 'Web applications', body: 'Company websites, portals and web systems that are fast on mobile data.', icon: 'web' },
  { slug: 'mobile-apps', title: 'Mobile apps', body: 'Android and iOS apps for your customers, members and staff.', icon: 'phone' },
  { slug: 'ai-solutions', title: 'AI solutions', body: 'Chatbots, smart reports and automation built on your own data.', icon: 'ai' },
  { slug: 'cloud-servers', title: 'Cloud and servers', body: 'VPS setup, hosting, backups and server administration.', icon: 'cloud' },
  { slug: 'database-design', title: 'Database design', body: 'Reliable PostgreSQL and MySQL databases, designed and maintained.', icon: 'db' },
  { slug: 'cybersecurity-networks', title: 'Cybersecurity and networks', body: 'Secure networks, Wi-Fi, CCTV, firewalls and staff awareness.', icon: 'shield' },
  { slug: 'integration-apis', title: 'Integration and APIs', body: 'Connect systems, payments, SMS and banks through clean APIs.', icon: 'plug' },
  { slug: 'it-consultancy-support', title: 'IT consultancy and support', body: 'Planning, training and monthly or yearly support contracts.', icon: 'bulb' },
];

const industries = [
  { slug: 'banking', name: 'Banking and finance', body: 'Reporting, monitoring tools and branch IT support.', icon: 'bank' },
  { slug: 'saccos', name: 'SACCOs and microfinance', body: 'Members, savings, loans and digital passbooks.', icon: 'coin' },
  { slug: 'healthcare', name: 'Healthcare', body: 'Hospital and clinic systems with lab, pharmacy and billing.', icon: 'heart' },
  { slug: 'education', name: 'Education', body: 'School management, fees, attendance and results.', icon: 'school' },
  { slug: 'government', name: 'Government', body: 'Websites, hosting and IT infrastructure.', icon: 'gov' },
  { slug: 'ngos', name: 'NGOs and development', body: 'Project, finance and reporting systems.', icon: 'globe' },
  { slug: 'retail', name: 'Retail and distribution', body: 'POS, stock and sales tracking.', icon: 'store' },
  { slug: 'manufacturing', name: 'Manufacturing', body: 'ERP for production, stock and accounting.', icon: 'factory' },
  { slug: 'hospitality', name: 'Hospitality and tourism', body: 'Hotel, café and booking systems.', icon: 'bed' },
];

type ProductSeed = {
  slug: string; name: string; category: string; status: DeliveryStatus; summary: string;
  features: string[]; platforms: string[]; featured?: boolean; publish?: PublishStatus;
};

const products: ProductSeed[] = [
  { slug: 'tena-lesew-hms', name: 'TENA-LESEW Hospital Management System', category: 'healthcare', status: 'LIVE', featured: true,
    summary: 'Patients, queues, lab, pharmacy and billing in one system. Running in one hospital and four clinics.',
    features: ['Patient registration and records', 'OPD queues and consultation', 'Laboratory results', 'Pharmacy and stock', 'Billing with cash and Telebirr', 'Reports for management'],
    platforms: ['Web', 'Desktop'] },
  { slug: 'sacco-management-system', name: 'SACCO Management System', category: 'finance', status: 'LIVE', featured: true,
    summary: 'Members, savings, microloans, share registration and a virtual passbook for every customer.',
    features: ['Member and share registration', 'Savings and deposits', 'Microloans and repayment schedules', 'Virtual passbook', 'Online registration links', 'Board and compliance reports'],
    platforms: ['Web', 'Mobile'] },
  { slug: 'school-management-system', name: 'School Management System', category: 'education', status: 'DELIVERED', featured: true, publish: PENDING,
    summary: 'Students, staff, attendance, grades and fees for Mount Olive School, Hawassa.',
    features: ['Student and staff records', 'Attendance', 'Grades and report cards', 'Fee collection', 'Parent communication'],
    platforms: ['Web'] },
  { slug: 'hotel-management-system', name: 'Hotel Management System', category: 'hospitality', status: 'IN_DEVELOPMENT', featured: true,
    summary: 'Reservations, rooms and billing with the Ethiopian calendar, Amharic/English and Telebirr.',
    features: ['Reservations and room status', 'Guest records', 'Billing and invoices', 'Ethiopian calendar', 'Amharic and English', 'Role-based access'],
    platforms: ['Web', 'Desktop'] },
  { slug: 'performance-management', name: 'Performance Management', category: 'business', status: 'LIVE', publish: PENDING,
    summary: 'Organization goals, staff performance and a real-time dashboard.',
    features: ['Goals and targets', 'Staff evaluation', 'Real-time dashboard'], platforms: ['Web'] },
  { slug: 'hr-payroll', name: 'HR and Payroll', category: 'business', status: 'IN_DEVELOPMENT', publish: PENDING,
    summary: 'Employees, attendance, leave and payroll in one place.',
    features: ['Employee records', 'Attendance and leave', 'Payroll'], platforms: ['Web'] },
  { slug: 'sales-inventory-pos', name: 'Sales and Inventory (POS)', category: 'business', status: 'DELIVERED', publish: PENDING,
    summary: 'Fast sales, stock control and owner reports for shops.',
    features: ['Point of sale', 'Stock control', 'Owner and admin reports'], platforms: ['Web', 'Desktop'] },
  { slug: 'financial-management', name: 'Financial and Business Management', category: 'business', status: 'IN_DEVELOPMENT', publish: PENDING,
    summary: 'Accounting, finance and internal audit for your company.',
    features: ['Accounting', 'Finance reports', 'Internal audit'], platforms: ['Web'] },
  { slug: 'digital-payments', name: 'Digital Payment Solutions', category: 'business', status: 'IN_DEVELOPMENT', publish: PENDING,
    summary: 'Telebirr and CBE Birr integration and transaction monitoring.',
    features: ['Payment gateway integration', 'Transaction monitoring'], platforms: ['Web', 'Android'] },
  { slug: 'custom-software', name: 'Custom Software', category: 'custom', status: 'LIVE',
    summary: 'A new system built around exactly how you work.',
    features: ['Requirements and design', 'Build and test', 'Training and support'], platforms: ['Web', 'Mobile', 'Desktop'] },
];

type ProjectSeed = {
  slug: string; title: string; category: string; client?: string; status: DeliveryStatus; summary: string;
  challenge?: string; solution?: string; platforms: string[]; featured?: boolean; publish?: PublishStatus; consent?: boolean;
};

// The 32 projects from the EngelsTech portfolio brief. Items marked PENDING must be confirmed.
const projects: ProjectSeed[] = [
  // Healthcare
  { slug: 'dawa-healthcare-platform', title: 'DAWA — Healthcare Web and Mobile Application', category: 'healthcare', client: 'DAWA', status: 'LIVE', summary: 'A connected healthcare platform delivered as a web application and mobile apps.', platforms: ['Web', 'Android', 'iOS'], publish: PENDING },
  { slug: 'dr-nigussie-dental', title: "Dr. Nigussie's Dental Specialty Clinic System", category: 'healthcare', client: "Dr. Nigussie's Dental Specialty Clinic", status: 'LIVE', summary: 'Clinic system for patients, appointments, treatment and billing.', platforms: ['Web'], publish: PENDING },
  { slug: 'charity-primary-clinic', title: 'Charity Primary Clinic System', category: 'healthcare', client: 'Charity Primary Clinic', status: 'LIVE', summary: 'Patient, queue, lab and billing system for a primary clinic.', platforms: ['Web'], publish: PENDING },
  { slug: 'selihom-primary-clinic', title: 'Selihom Primary Clinic System', category: 'healthcare', client: 'Selihom Primary Clinic', status: 'LIVE', summary: 'Patient, queue, lab and billing system for a primary clinic.', platforms: ['Web'], publish: PENDING },
  { slug: 'dr-henock-primary-clinic', title: 'Dr. Henock Primary Clinic System', category: 'healthcare', client: 'Dr. Henock Primary Clinic', status: 'LIVE', summary: 'Patient, queue, lab and billing system for a primary clinic.', platforms: ['Web'], publish: PENDING },
  // FinTech & SACCO
  { slug: 'wisdom-performance-management', title: 'Performance Management System — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', summary: 'Goals, staff performance and a real-time dashboard for the SACCO.', platforms: ['Web'], publish: PENDING },
  { slug: 'wisdom-microloan', title: 'Microloan Management System — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', summary: 'Loan applications, approvals, repayment schedules and follow-up.', platforms: ['Web'], publish: PENDING },
  { slug: 'share-registration-wisdom', title: 'Share Registration with Virtual Registration Links — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', featured: true, consent: true,
    summary: 'Register members and shares online through secure, shareable registration links.',
    challenge: 'Members needed to register and follow their accounts without visiting the office.',
    solution: 'Online share registration links, microloan management and a virtual passbook.', platforms: ['Web'] },
  { slug: 'wisdom-poor-to-poor', title: 'Poor-to-Poor Virtual SACCO Services — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'IN_DEVELOPMENT', summary: 'Virtual SACCO services that bring savings and credit closer to low-income members.', platforms: ['Web', 'Mobile'], publish: PENDING },
  { slug: 'wisdom-virtual-passbook', title: 'Virtual Passbook — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', summary: 'Customers see their credit, deposit and withdrawal records online.', platforms: ['Web', 'Mobile'], publish: PENDING },
  { slug: 'wisdom-school', title: 'Wisdom School — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'IN_DEVELOPMENT', summary: 'Learning platform for SACCO members and staff.', platforms: ['Web'], publish: PENDING },
  // Websites
  { slug: 'gebeta-sacco-website', title: 'Gebeta SACCO Website', category: 'websites', client: 'Gebeta SACCO', status: 'DELIVERED', summary: 'Official website for Gebeta SACCO.', platforms: ['Web'], publish: PENDING },
  { slug: 'tegbar-sacco-website', title: 'Tegbar SACCO Website', category: 'websites', client: 'Tegbar SACCO', status: 'DELIVERED', summary: 'Official website for Tegbar SACCO.', platforms: ['Web'], publish: PENDING },
  { slug: 'wisdom-sacco-website', title: 'Wisdom SACCO Website', category: 'websites', client: 'Wisdom SACCO', status: 'DELIVERED', summary: 'Official website for Wisdom SACCO.', platforms: ['Web'], publish: PENDING },
  { slug: 'realbright-website', title: 'RealBright Trading Website', category: 'websites', client: 'RealBright Trading', status: 'DELIVERED', summary: 'Company website for RealBright Trading.', platforms: ['Web'], publish: PENDING },
  { slug: 'hawassa-industrial-park-website', title: 'Hawassa Industrial Park — Website Hosting', category: 'websites', client: 'Hawassa Industrial Park', status: 'DELIVERED', featured: true, consent: true,
    summary: 'Hosting, deployment and yearly care for the official Hawassa Industrial Park website.',
    challenge: "The park's website, built by its own IT team, needed reliable hosting and care.",
    solution: 'VPS setup, deployment, security, yearly updates and troubleshooting.', platforms: ['Web'] },
  // POS & business
  { slug: 'realbright-trading-pos', title: 'RealBright Trading POS System', category: 'pos', client: 'RealBright Trading', status: 'DELIVERED', summary: 'Point of sale for fast retail sales, stock control and daily reporting.', platforms: ['Web', 'Desktop'], publish: PENDING },
  { slug: 'livetech-trading-pos', title: 'LiveTech Trading POS System', category: 'pos', client: 'LiveTech Trading', status: 'DELIVERED', summary: 'Point of sale with stock and sales reports.', platforms: ['Web', 'Desktop'], publish: PENDING },
  { slug: 'hair-beauty-salon-erp', title: 'Hair Beauty and Salon ERP', category: 'pos', status: 'DELIVERED', summary: 'Owners, managers, employees and clients in one salon system.', platforms: ['Web'], publish: PENDING },
  // Other digital solutions
  { slug: 'chereta-fintech', title: 'Chereta — FinTech Web, Android and iOS Application', category: 'digital', client: 'Chereta', status: 'IN_DEVELOPMENT', summary: 'Online auction platform with web, Telegram bot and mobile apps.', platforms: ['Web', 'Android', 'iOS'], publish: PENDING },
  { slug: 'hawassa-gebeya', title: 'Hawassa Gebeya — E-Commerce System', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'Helps local businesses sell products online.', platforms: ['Web', 'Mobile'], publish: PENDING },
  { slug: 'phone-message-reader', title: 'Phone Message Reader and Management Dashboard', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'Reads bank and wallet SMS and turns them into a financial dashboard.', platforms: ['Android', 'Web'], publish: PENDING },
  { slug: 'hawassa-parking', title: 'Hawassa Parking Management System', category: 'digital', status: 'CONCEPT', summary: 'Multi-site parking management for operators and drivers.', platforms: ['Web', 'Mobile'], publish: PENDING },
  { slug: 'dogo-offline-maps', title: 'Hawassa Offline Mapping System (DOGO)', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'Offline maps for Hawassa that work without internet.', platforms: ['Android'], publish: PENDING },
  { slug: 'hawassa-delivery', title: 'Hawassa Delivery Application', category: 'digital', status: 'CONCEPT', summary: 'Food, shop and parcel delivery with customer, rider and merchant apps.', platforms: ['Android', 'iOS', 'Web'], publish: PENDING },
  { slug: 'company-financial-management', title: 'Company Financial Management System', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'Accounting, finance and internal audit for companies.', platforms: ['Web'], publish: PENDING },
  { slug: 'building-management', title: 'Building Management System', category: 'digital', status: 'CONCEPT', summary: 'Rental buildings, tenants, rent and maintenance.', platforms: ['Web', 'Mobile'], publish: PENDING },
  { slug: 'church-erp', title: 'Church ERP System', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'Members, choir, events and finance for churches.', platforms: ['Web'], publish: PENDING },
  { slug: 'leadership-dashboard', title: 'Leadership and Executive Dashboard', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'One view for CEOs, directors, managers, supervisors and officers.', platforms: ['Web'], publish: PENDING },
  { slug: 'garage-erp', title: 'Garage ERP System', category: 'digital', status: 'IN_DEVELOPMENT', summary: 'Jobs, parts, mechanics and billing for garages.', platforms: ['Web'], publish: PENDING },
  { slug: 'cafe-erp', title: 'Café ERP System', category: 'digital', status: 'DELIVERED', summary: 'Orders, stock and sales for cafés.', platforms: ['Web'], publish: PENDING },
  // Education
  { slug: 'mount-olive-school-system', title: 'School Management System — Mount Olive School, Hawassa', category: 'education', client: 'Mount Olive School', status: 'DELIVERED', featured: true, consent: true, publish: PENDING,
    summary: 'An integrated school system for students, staff, attendance, grades and fees.',
    challenge: 'Students, staff, fees and grades needed to live in one system.',
    solution: 'A school management system delivered step by step, with yearly hosting.', platforms: ['Web'] },
];

const ideas: { slug: string; name: string; stage: string; problem: string; idea: string; publish: PublishStatus }[] = [
  { slug: 'drowning-alert', name: 'Drowning Alert System', stage: 'Concept', problem: 'People drowning in rivers and lakes are found too late.', idea: 'Locate them fast and alert nearby rescuers in time.', publish: P },
  { slug: 'pay-and-connect', name: 'Pay & Connect', stage: 'Concept', problem: 'Payments between people and businesses are slow to confirm.', idea: 'One simple way to pay, connect and get confirmed.', publish: P },
  { slug: 'temariwu-astemari', name: 'Temariwu Astemari', stage: 'Concept', problem: 'Students struggle to find good learning resources.', idea: 'Connect students with lessons, tutors and opportunities.', publish: P },
  { slug: 'npl-cheque-searcher', name: 'NPL and Blocked Cheque Searcher', stage: 'Concept', problem: 'Banks find it hard to track non-performing loans and blocked cheques.', idea: 'A search tool that helps banks find and manage them quickly.', publish: 'DRAFT' },
  { slug: 'verified-relationship', name: 'Verified Relationship', stage: 'Concept', problem: 'It is hard to trust who people say they are.', idea: 'Verify professional and personal relationships for more trust.', publish: 'DRAFT' },
];

const articles = [
  { slug: 'ai-chatbots-ethiopian-businesses', title: 'AI chatbots for Ethiopian businesses: where to start', category: 'AI news', excerpt: 'What an AI assistant can and cannot do for your customers, and how to start safely.' },
  { slug: 'sacco-ready-to-go-digital', title: 'Five signs your SACCO is ready to go digital', category: 'Digital transformation', excerpt: 'Simple signs that paper and spreadsheets are holding your SACCO back.' },
  { slug: 'phishing-checklist-office', title: 'A phishing checklist every office should share', category: 'Cybersecurity awareness', excerpt: 'Short checks your staff can use before clicking a link or opening a file.' },
];

const s = schema;

for (const [i, row] of services.entries()) {
  const data = { ...row, core: row.core ?? false, sortOrder: i };
  await db.insert(s.services).values({ ...data, publish: P }).onConflictDoUpdate({ target: s.services.slug, set: data });
}
for (const [i, row] of industries.entries()) {
  const data = { ...row, sortOrder: i };
  await db.insert(s.industries).values({ ...data, publish: P }).onConflictDoUpdate({ target: s.industries.slug, set: data });
}
for (const [i, row] of products.entries()) {
  const data = { ...row, featured: row.featured ?? false, sortOrder: i, publish: row.publish ?? P };
  await db.insert(s.products).values(data).onConflictDoUpdate({ target: s.products.slug, set: data });
}
for (const [i, row] of projects.entries()) {
  const { consent, ...rest } = row;
  const data = { ...rest, featured: row.featured ?? false, clientConsent: consent ?? false, sortOrder: i, publish: row.publish ?? P };
  await db.insert(s.projects).values(data).onConflictDoUpdate({ target: s.projects.slug, set: data });
}
for (const [i, row] of ideas.entries()) {
  const data = { ...row, sortOrder: i };
  await db.insert(s.ideas).values(data).onConflictDoUpdate({ target: s.ideas.slug, set: data });
}
for (const row of articles) {
  // Drafts: they appear only after someone writes the full article and a manager publishes it.
  await db.insert(s.articles).values({ ...row, publish: 'DRAFT' }).onConflictDoNothing({ target: s.articles.slug });
}

const email = process.env.ADMIN_EMAIL?.toLowerCase();
const password = process.env.ADMIN_PASSWORD;
if (email && password && password.length >= 10) {
  const [exists] = await db.select({ id: s.users.id }).from(s.users).where(eq(s.users.email, email));
  if (!exists) {
    await db.insert(s.users).values({
      email,
      name: process.env.ADMIN_NAME || 'Super Administrator',
      roles: ['SUPER_ADMIN'],
      passwordHash: await bcrypt.hash(password, 12),
    });
    console.log(`👤 Super Administrator created: ${email}`);
  }
}

const [{ n: pending }] = await db.select({ n: count() }).from(s.projects).where(eq(s.projects.publish, 'PENDING_APPROVAL'));
console.log(`✅ Seed complete. ${projects.length} projects (${pending} waiting for approval), ${products.length} products.`);
await pool.end();
