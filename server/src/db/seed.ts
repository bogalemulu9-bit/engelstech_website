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
  { slug: 'custom-software', title: 'Custom Software Development', body: 'Business systems, ERPs and platforms designed around your organizational workflow, with full Amharic and English support built in.', icon: 'code', core: true },
  { slug: 'web-applications', title: 'Web Applications', body: 'Professional company websites, customer portals and business web applications optimized for mobile devices and low-bandwidth environments.', icon: 'web' },
  { slug: 'mobile-apps', title: 'Mobile App Development', body: 'Android and iOS applications for customers, members, employees and core business operations.', icon: 'phone' },
  { slug: 'ai-solutions', title: 'AI Solutions & Automation', body: 'AI-powered chatbots, intelligent reporting, workflow automation and data-driven business solutions built on your own data.', icon: 'ai' },
  { slug: 'cloud-servers', title: 'Cloud & Server Management', body: 'VPS configuration, hosting setup, server administration, automated backups, monitoring and ongoing maintenance.', icon: 'cloud' },
  { slug: 'database-design', title: 'Database Design & Management', body: 'Reliable PostgreSQL and MySQL database architecture, query optimization, security hardening and routine maintenance.', icon: 'db' },
  { slug: 'cybersecurity-networks', title: 'Cybersecurity & Network Infrastructure', body: 'Secure networks, Wi-Fi infrastructure, CCTV, firewalls, endpoint protection and staff security awareness training.', icon: 'shield' },
  { slug: 'integration-apis', title: 'System Integration & APIs', body: 'Integration of business systems, payment gateways (Telebirr, CBE Birr), SMS platforms, banking services and third-party APIs.', icon: 'plug' },
  { slug: 'it-consultancy-support', title: 'IT Consultancy & Technical Support', body: 'IT strategy, technology planning, staff training, technical consultancy and flexible remote or on-site support contracts.', icon: 'bulb' },
];

const industries = [
  { slug: 'banking', name: 'Banks', body: 'Core banking, reporting, monitoring tools and branch IT support for commercial banks.', icon: 'bank', publish: P },
  { slug: 'saccos', name: 'SACCOs', body: 'Member management, share registration, savings and digital passbooks for saving cooperatives.', icon: 'coin', publish: P },
  { slug: 'microfinance', name: 'Microfinance', body: 'Loan origination, repayment tracking and portfolio management for microfinance institutions.', icon: 'micro', publish: P },
  { slug: 'healthcare', name: 'Hospitals', body: 'Full hospital systems with patient records, OPD queues, lab, pharmacy and billing.', icon: 'hospital', publish: P },
  { slug: 'clinics', name: 'Clinics', body: 'Appointment scheduling, patient records and billing for private and specialty clinics.', icon: 'heart', publish: P },
  { slug: 'education', name: 'Schools', body: 'Student enrollment, attendance, grades, fees and parent communication for schools.', icon: 'school', publish: P },
  { slug: 'government', name: 'Government', body: 'Official websites, e-service portals, hosting and IT infrastructure for public sector offices.', icon: 'gov', publish: P },
  { slug: 'ngos', name: 'NGOs', body: 'Project tracking, donor reporting and finance management systems for NGOs and development organizations.', icon: 'globe', publish: P },
  { slug: 'retail', name: 'Retail', body: 'POS, inventory management and sales analytics for retail shops and distribution businesses.', icon: 'store', publish: P },
  { slug: 'manufacturing', name: 'Factories', body: 'ERP for production planning, raw material stock, finished goods and accounting for manufacturing facilities.', icon: 'factory', publish: P },
  { slug: 'hospitality', name: 'Hospitality', body: 'Hotel, café and booking systems.', icon: 'bed', publish: PENDING },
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

// All 32 projects confirmed by EngelsTech management — published and ready to display.
const projects: ProjectSeed[] = [
  // Healthcare (5)
  { slug: 'dawa-healthcare-platform', title: 'DAWA Healthcare Web and Mobile Application', category: 'healthcare', client: 'DAWA', status: 'LIVE', consent: true, featured: true,
    summary: 'A connected healthcare platform delivered as a web application, Android and iOS apps.',
    challenge: 'Patients needed a simple way to access healthcare services and manage their records remotely.',
    solution: 'A unified platform with appointment booking, patient records and mobile apps for both patients and providers.',
    platforms: ['Web', 'Android', 'iOS'] },
  { slug: 'dr-nigussie-dental', title: "Dr. Nigussie's Dental Specialty Clinic System", category: 'healthcare', client: "Dr. Nigussie's Dental Specialty Clinic", status: 'LIVE', consent: true,
    summary: 'Full clinic system for patients, appointments, treatment plans and billing.',
    challenge: 'Managing patient treatment history, scheduling and billing manually was time-consuming.',
    solution: 'A digital clinic system handling appointments, dental treatment records, prescriptions and invoicing.',
    platforms: ['Web'] },
  { slug: 'charity-primary-clinic', title: 'Charity Primary Clinic System', category: 'healthcare', client: 'Charity Primary Clinic', status: 'LIVE', consent: true,
    summary: 'Patient registration, queue management, lab and billing for a primary clinic.',
    challenge: 'Long patient queues and paper-based records slowed down service and caused errors.',
    solution: 'Digital registration, queue management, lab tracking and billing in one system.',
    platforms: ['Web'] },
  { slug: 'sallihom-primary-clinic', title: 'Sallihom Primary Clinic System', category: 'healthcare', client: 'Sallihom Primary Clinic', status: 'LIVE', consent: true,
    summary: 'Patient registration, queue management, lab and billing for a primary clinic.',
    challenge: 'Patient information was scattered across paper files, making fast service difficult.',
    solution: 'An integrated clinic system with digital records, queue display and automated billing.',
    platforms: ['Web'] },
  { slug: 'dr-henock-primary-clinic', title: 'Dr. Henock Primary Clinic System', category: 'healthcare', client: 'Dr. Henock Primary Clinic', status: 'LIVE', consent: true,
    summary: 'Patient registration, queue management, lab and billing for a primary clinic.',
    challenge: 'Growing patient numbers needed a faster, more organised system than paper records.',
    solution: 'Digital clinic management covering registration, consultation queues, lab results and billing.',
    platforms: ['Web'] },
  // FinTech & SACCO (6)
  { slug: 'wisdom-performance-management', title: 'Performance Management System — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', consent: true,
    summary: 'Organisational goals, staff performance targets and a real-time executive dashboard.',
    challenge: 'Setting and tracking performance goals across the SACCO was done in spreadsheets with no visibility.',
    solution: 'A web system where managers set goals, staff log progress and leadership sees results live.',
    platforms: ['Web'] },
  { slug: 'wisdom-microloan', title: 'Microloan Management System — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', consent: true,
    summary: 'Loan applications, credit assessments, approval workflows and repayment tracking.',
    challenge: 'Processing microloan applications and tracking repayments manually caused delays and errors.',
    solution: 'A digital loan system with application forms, approval steps, schedules and automated reminders.',
    platforms: ['Web'] },
  { slug: 'share-registration-wisdom', title: 'Share Registration with Virtual Registration Links — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', featured: true, consent: true,
    summary: 'Register members and shares online through secure, shareable registration links.',
    challenge: 'Members needed to register and follow their accounts without visiting the office.',
    solution: 'Online share registration links, microloan management and a virtual passbook accessible from any device.',
    platforms: ['Web'] },
  { slug: 'wisdom-poor-to-poor', title: 'Poor-to-Poor Virtual SACCO Services — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'IN_DEVELOPMENT', consent: true,
    summary: 'Virtual SACCO services that bring savings and credit closer to low-income members.',
    challenge: 'Low-income members in remote areas could not easily access SACCO services.',
    solution: 'Mobile-first virtual SACCO services with simple onboarding and low-data usage.',
    platforms: ['Web', 'Mobile'] },
  { slug: 'wisdom-virtual-passbook', title: 'Virtual Passbook — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'LIVE', consent: true,
    summary: 'Members view their credit, deposit and withdrawal history online from any device.',
    challenge: 'Members had to visit the office to check their balance or transaction history.',
    solution: 'A secure online passbook where members see all account activity in real time.',
    platforms: ['Web', 'Mobile'] },
  { slug: 'wisdom-school', title: 'Wisdom School — Wisdom SACCO', category: 'finance', client: 'Wisdom SACCO', status: 'IN_DEVELOPMENT', consent: true,
    summary: 'An e-learning platform for SACCO members, staff and the wider financial community.',
    challenge: 'Staff and members needed structured financial literacy and professional training.',
    solution: 'An online school with courses, progress tracking and certificates for SACCO education.',
    platforms: ['Web'] },
  // Websites (5)
  { slug: 'gebeta-sacco-website', title: 'Gebeta SACCO Website', category: 'websites', client: 'Gebeta SACCO', status: 'DELIVERED', consent: true,
    summary: 'Professional website for Gebeta SACCO with services, news and member information.',
    challenge: 'Gebeta SACCO had no online presence and members struggled to find contact information.',
    solution: 'A fast, mobile-friendly website with services, news, contact and member resources.',
    platforms: ['Web'] },
  { slug: 'tegbar-sacco-website', title: 'Tegbar SACCO Website', category: 'websites', client: 'Tegbar SACCO', status: 'DELIVERED', consent: true,
    summary: 'Professional website for Tegbar SACCO with services, news and member information.',
    challenge: 'Tegbar SACCO needed an online home to build credibility and reach more members.',
    solution: 'A clean, responsive website presenting the SACCO\'s services and contact details clearly.',
    platforms: ['Web'] },
  { slug: 'wisdom-sacco-website', title: 'Wisdom SACCO Website', category: 'websites', client: 'Wisdom SACCO', status: 'DELIVERED', consent: true,
    summary: 'Official website for Wisdom SACCO with full services and digital member portal links.',
    challenge: 'Wisdom SACCO\'s digital services needed a central website to anchor their online presence.',
    solution: 'A comprehensive website integrated with their digital systems and member registration links.',
    platforms: ['Web'] },
  { slug: 'realbright-website', title: 'RealBright Trading Website', category: 'websites', client: 'RealBright Trading', status: 'DELIVERED', consent: true,
    summary: 'Corporate website for RealBright Trading showcasing products and services.',
    challenge: 'RealBright Trading needed a professional online presence to reach more customers.',
    solution: 'A polished corporate website with product catalogue, company profile and contact channels.',
    platforms: ['Web'] },
  { slug: 'hawassa-industrial-park-website', title: 'Hawassa Industrial Park — Website and Hosting', category: 'websites', client: 'Hawassa Industrial Park', status: 'DELIVERED', featured: true, consent: true,
    summary: 'Hosting, deployment and ongoing care for the official Hawassa Industrial Park website.',
    challenge: "The park's website, built by its own IT team, needed reliable hosting, security and yearly care.",
    solution: 'VPS setup, deployment, SSL security, yearly content updates and round-the-clock troubleshooting.',
    platforms: ['Web'] },
  // POS & Business (3)
  { slug: 'realbright-trading-pos', title: 'RealBright Trading POS System', category: 'pos', client: 'RealBright Trading', status: 'DELIVERED', consent: true,
    summary: 'Point-of-sale system for fast retail sales, stock control and daily owner reports.',
    challenge: 'Sales were recorded on paper and stock levels were unknown until a physical count.',
    solution: 'A POS system with barcode scanning, real-time stock updates and end-of-day reports.',
    platforms: ['Web', 'Desktop'] },
  { slug: 'livetech-trading-pos', title: 'LiveTech Trading POS System', category: 'pos', client: 'LiveTech Trading', status: 'DELIVERED', consent: true,
    summary: 'Point-of-sale with stock management and detailed sales reports for management.',
    challenge: 'LiveTech Trading needed faster checkout and better visibility into daily sales.',
    solution: 'A streamlined POS with product search, receipt printing, stock alerts and sales analytics.',
    platforms: ['Web', 'Desktop'] },
  { slug: 'haire-beauty-salon-erp', title: 'Haire Beauty and Salon ERP System', category: 'pos', status: 'DELIVERED',
    summary: 'Complete ERP for beauty salons — owners, managers, stylists, services and clients in one system.',
    challenge: 'Managing bookings, staff commissions, product stock and daily cash flow was done manually.',
    solution: 'A salon ERP covering appointments, staff management, product stock, billing and owner reports.',
    platforms: ['Web'] },
  // Other Digital Solutions (12)
  { slug: 'chereta-fintech', title: 'Chereta — FinTech Auction Platform', category: 'digital', client: 'Chereta', status: 'IN_DEVELOPMENT', consent: true,
    summary: 'Online auction platform with web app, Telegram bot and Android/iOS mobile apps.',
    challenge: 'Ethiopian businesses lacked a trusted digital platform for auctions and time-based sales.',
    solution: 'A multi-channel auction platform with real-time bidding, Telebirr payments and mobile apps.',
    platforms: ['Web', 'Android', 'iOS'] },
  { slug: 'hawassa-gebeya', title: 'Hawassa Gebeya — Local E-Commerce System', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'An e-commerce platform that helps Hawassa businesses sell products online.',
    challenge: 'Local businesses had no affordable way to reach online customers.',
    solution: 'A marketplace platform with shop setup, product listings, orders and Telebirr checkout.',
    platforms: ['Web', 'Mobile'] },
  { slug: 'phone-message-reader', title: 'Phone Message Reader and Financial Dashboard', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'Reads bank and mobile wallet SMS messages and turns them into a personal financial dashboard.',
    challenge: 'People with accounts at multiple banks had no single view of their finances.',
    solution: 'An Android app that reads SMS from CBE, Dashen, Telebirr and others and displays a live dashboard.',
    platforms: ['Android', 'Web'] },
  { slug: 'hawassa-parking', title: 'Hawassa Parking Management System', category: 'digital', status: 'CONCEPT',
    summary: 'Smart parking management for multi-site operators, attendants and drivers.',
    challenge: 'Hawassa\'s growing vehicle numbers make finding and paying for parking difficult.',
    solution: 'A system where drivers find available spots, attendants log entries and owners see reports.',
    platforms: ['Web', 'Mobile'] },
  { slug: 'dogo-offline-maps', title: 'DOGO — Hawassa Offline Mapping System', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'Offline maps of Hawassa that work without internet on Android devices.',
    challenge: 'Google Maps requires internet, leaving users stranded in areas with poor connectivity.',
    solution: 'Downloadable offline maps of Hawassa with businesses, roads and navigation.',
    platforms: ['Android'] },
  { slug: 'hawassa-delivery', title: 'Hawassa Delivery Application', category: 'digital', status: 'CONCEPT',
    summary: 'Food, shop and parcel delivery with separate apps for customers, riders and merchants.',
    challenge: 'No reliable delivery network existed to serve Hawassa businesses and their customers.',
    solution: 'A three-sided platform where merchants list items, customers order and riders deliver with live tracking.',
    platforms: ['Android', 'iOS', 'Web'] },
  { slug: 'company-financial-management', title: 'Company Financial Management System', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'Accounting, finance tracking and internal audit for companies of any size.',
    challenge: 'Companies used separate spreadsheets for accounting, payroll and audit with no link between them.',
    solution: 'A unified system with chart of accounts, journal entries, financial reports and audit trails.',
    platforms: ['Web'] },
  { slug: 'building-management', title: 'Building Management System', category: 'digital', status: 'CONCEPT',
    summary: 'Manage rental buildings — tenants, units, rent collection and maintenance requests.',
    challenge: 'Building owners tracked rent payments and maintenance manually with frequent disputes.',
    solution: 'A system where landlords manage units, tenants pay online and maintenance is tracked digitally.',
    platforms: ['Web', 'Mobile'] },
  { slug: 'church-erp', title: 'Church ERP System', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'Members, choir groups, events and finance management for churches.',
    challenge: 'Churches managed membership, tithes and events using paper notebooks and cash tins.',
    solution: 'An ERP covering member registration, groups, events, offerings and financial reporting.',
    platforms: ['Web'] },
  { slug: 'leadership-dashboard', title: 'Leadership and Executive Dashboard', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'A single real-time view for CEOs, directors, managers and supervisors across the organisation.',
    challenge: 'Leaders spent hours gathering reports from different departments with no live overview.',
    solution: 'An executive dashboard pulling KPIs, finance, projects and team data into one live screen.',
    platforms: ['Web'] },
  { slug: 'gerag-erp', title: 'Gerag ERP System', category: 'digital', status: 'IN_DEVELOPMENT',
    summary: 'Job cards, parts inventory, mechanic tracking and billing for garages and auto workshops.',
    challenge: 'Garages managed job cards on paper and could not track parts or mechanic productivity.',
    solution: 'An ERP with job entry, parts allocation, mechanic assignment, service history and invoicing.',
    platforms: ['Web'] },
  { slug: 'cafe-erp', title: 'Café ERP System', category: 'digital', status: 'DELIVERED',
    summary: 'Table orders, kitchen display, stock management and daily sales reports for cafés.',
    challenge: 'Café owners had no visibility into real-time sales, food costs or low-stock items.',
    solution: 'An ERP with order management, kitchen view, inventory tracking and owner dashboard.',
    platforms: ['Web'] },
  // Education (1)
  { slug: 'mount-olive-school-system', title: 'School Management System — Mount Olive School, Hawassa', category: 'education', client: 'Mount Olive School', status: 'DELIVERED', featured: true, consent: true,
    summary: 'An integrated school system for students, staff, attendance, grades and fee collection.',
    challenge: 'Students, staff, fees and grades were managed in separate notebooks with no single record.',
    solution: 'A school management system delivered in stages — enrollment, attendance, grades and fees — with yearly hosting.',
    platforms: ['Web'] },
];

const ideas: { slug: string; name: string; stage: string; problem: string; idea: string; publish: PublishStatus }[] = [
  { slug: 'drowning-alert', name: 'Drowning Alert System', stage: 'Concept', problem: 'People drowning in rivers and lakes are found too late.', idea: 'Locate them fast and alert nearby rescuers in time.', publish: P },
  { slug: 'pay-and-connect', name: 'Pay & Connect', stage: 'Concept', problem: 'Payments between people and businesses are slow to confirm.', idea: 'One simple way to pay, connect and get confirmed.', publish: P },
  { slug: 'temariwu-astemari', name: 'Temariwu Astemari', stage: 'Concept', problem: 'Students struggle to find good learning resources.', idea: 'Connect students with lessons, tutors and opportunities.', publish: P },
  { slug: 'npl-cheque-searcher', name: 'NPL and Blocked Cheque Searcher', stage: 'Concept', problem: 'Banks find it hard to track non-performing loans and blocked cheques.', idea: 'A search tool that helps banks find and manage them quickly.', publish: 'DRAFT' },
  { slug: 'verified-relationship', name: 'Verified Relationship', stage: 'Concept', problem: 'It is hard to trust who people say they are.', idea: 'Verify professional and personal relationships for more trust.', publish: 'DRAFT' },
];

type ArticleSeed = {
  slug: string; title: string; category: string; excerpt: string; body: string;
  authorName: string; publishedAt: Date;
};

const articles: ArticleSeed[] = [
  /* â”€â”€ Software and Innovation (4) â”€â”€ */
  {
    slug: 'custom-software-vs-off-the-shelf',
    title: 'Why custom software outperforms off-the-shelf tools for Ethiopian organizations',
    category: 'Software and Innovation',
    excerpt: 'Off-the-shelf software is designed for a global market. Here is why Ethiopian organizations often need something built for their specific context.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-01-10'),
    body: `## The global software problem

Most commercial software is designed for a global audience. It assumes English as the working language, Western date formats, and payment methods common in Europe or North America. When an Ethiopian SACCO, hospital or school tries to use this software, staff spend their time working around it rather than working with it.

The Ethiopian calendar has thirteen months. Business reports need to match that structure. Members of a SACCO expect their passbook statements in Amharic. A school needs to record grades in a format matching the Ethiopian national curriculum.

## What custom software changes

Custom software is built around how your organization actually works. Development begins with understanding your workflow, language requirements, calendar structure and payment systems — before writing a single line of code.

For Ethiopian organizations, this means the system supports the Ge'ez calendar from day one. It runs in Amharic alongside English. It connects to Telebirr and CBE Birr rather than payment gateways designed for other markets. Reports match the formats your auditors and regulators expect.

This goes deeper than translation. The database stores dates in the Ethiopian calendar. Business logic handles the thirteen-month structure. These are architectural decisions that cannot be easily added to a system not designed for them.

## When to choose custom

Custom software makes sense when your organization's workflow is specific to its sector and location. SACCOs have regulations and loan products unlike any other market. Healthcare facilities follow Ethiopian health information system standards. Schools follow the Ethiopian national curriculum.

If you find yourself exporting data to spreadsheets to do real work, paying for features you will never use, or teaching staff workarounds every week, your organization has probably outgrown generic software.

## The long-term picture

The cost of custom software is paid once at the start, then in annual support and improvement. The cost of unsuitable software is paid every day: in staff time wasted on workarounds, in errors from manual data entry, and in reports that require hours of reformatting.

## Working with a local partner

Building custom software with a local technology partner adds an important advantage. The developer already understands your context. There is no need to explain how Telebirr payments work or the structure of SACCO regulation from first principles. The result is software that works correctly from the start, not software modified over time to fit a context its original developers never considered.`,
  },
  {
    slug: 'ethiopian-calendar-software-integration',
    title: 'Building software that works with the Ethiopian calendar',
    category: 'Software and Innovation',
    excerpt: 'The Ge\'ez calendar is embedded in every Ethiopian contract, report and deadline. Here is what it means to build software that handles it correctly.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-01-24'),
    body: `## Why the calendar is not a cosmetic issue

Ethiopia uses the Ge'ez calendar — thirteen months, a year that begins on 11 or 12 September in the Gregorian calendar, and date structures that differ from what most global software assumes. For any organization operating in Ethiopia, the calendar is embedded in every contract, every financial report, every staff payroll and every legal deadline.

When software uses the Gregorian calendar internally and simply labels things in Ge'ez notation, errors occur. Conversion rounding errors accumulate. Month boundaries fall in unexpected places. Financial reports that must be submitted on the last day of the Ethiopian month fail because the system does not understand what that date actually is.

## Common mistakes in calendar implementation

The most common mistake is storing dates in Gregorian format and converting to Ethiopian format only for display. This creates a gap between what the database holds and what the user sees and enters. Staff enter Ethiopian dates, the system converts them, and small differences in conversion algorithms produce records that do not match across modules.

A second common mistake is assuming every organization works on a January-to-December year. SACCOs, government offices and many businesses operate on the Ethiopian fiscal year, which runs from Meskerem to Nehassie. A reporting tool that cannot group data by Ethiopian months is functionally useless for these organizations.

## The right approach

The correct approach applies consistent, well-tested calendar conversion in every part of the system — input validation, database queries, reports and printed documents. Every date picker, every printed certificate and every report header should display the Ethiopian date. The Gregorian equivalent can be stored for integration with international systems, but the Ethiopian date must be the primary interface.

## Calendar integration in practice

ENGELSTECH systems validate inputs at the point of entry. When a clinic records an appointment for 15 Hidar 2016, the system stores it in a way that every other part of the system — the queue screen, the printed receipt, the monthly report — reads correctly without any manual conversion.

Staff learn faster, make fewer errors and trust the system more when dates appear in the format they already use in every part of their working day.

## What to look for in a vendor

When evaluating any software for use in Ethiopia, ask the vendor to demonstrate a report grouped by Ethiopian months. Ask to see a printed certificate with an Ethiopian date. Ask how the system handles Pagume. If the demo uses Gregorian dates throughout, the system was not built for the Ethiopian market.`,
  },
  {
    slug: 'amharic-bilingual-software-adoption',
    title: 'Amharic in software: how bilingual systems improve staff adoption',
    category: 'Software and Innovation',
    excerpt: 'When staff can work in Amharic, training time falls and error rates drop. What true bilingual software requires — and what just having an Amharic label does not.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-02-07'),
    body: `## Why Amharic support matters

For most Ethiopian organizations, the majority of staff are more comfortable working in Amharic than English. When a system forces staff to navigate menus, error messages and reports in English only, three problems follow: adoption is slower, error rates are higher, and trust in the system takes longer to build.

Bilingual software — Amharic and English throughout — removes the language barrier between technology and the people who use it every day. This is different from providing an Amharic manual for an English system. It means every screen, every report, every error message and every printed document is available in both languages.

## What bilingual means in practice

True bilingual support in software is more complex than it appears. It is not enough to translate menu labels. The system needs to support Amharic script rendering, which requires the correct Unicode ranges and fonts. Printed output — receipts, certificates, official letters — must render correctly in both languages. Many printing libraries used in web development do not handle Ethiopic script correctly by default.

Databases need to store Amharic text using UTF-8 encoding. If the database is configured incorrectly, Amharic characters may appear as question marks or corrupted characters. This is a data integrity issue, not a display issue.

## The adoption effect

When staff can read and interact with a system in Amharic, training time decreases. Staff are able to interpret error messages and understand what the system expects without asking a colleague or consulting a manual. This is especially valuable in organizations where technology confidence varies across the team.

Reception staff, clinic nurses, loan officers and field workers who work primarily in Amharic will adopt a bilingual system significantly faster than an English-only one. The result is faster go-live, fewer data entry errors and greater independence from IT support.

## Amharic in reports and certificates

Reports submitted to management, printed passbooks for SACCO members, discharge summaries for clinic patients and fee receipts for school parents all carry the organization's credibility. When these documents appear in Amharic, they communicate professionalism and respect to the reader.

An Amharic patient discharge summary from a clinic system feels like a local institution serving its community. An English-only equivalent feels like a foreign product that happens to be installed locally.

## Implementation checklist

For any system deployed in Ethiopia, the minimum Amharic support checklist includes: correct Ethiopic font loading, UTF-8 database encoding, Amharic in all major navigation labels, Amharic in report headers and printed outputs, and an Amharic option for user-facing forms where members or patients input their own data.`,
  },
  {
    slug: 'spreadsheet-to-custom-software',
    title: 'From spreadsheet to system: when is it time to upgrade?',
    category: 'Software and Innovation',
    excerpt: 'Spreadsheets are a reasonable starting point. The signs that your organization has outgrown them — and what the transition to a proper system looks like.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-02-20'),
    body: `## When spreadsheets were enough

Spreadsheets are a reasonable starting point for almost any organization. They are fast to build, familiar to most staff and flexible enough to handle early-stage data management. For a SACCO with fifty members, a school with two hundred students or a small clinic with a few dozen patients per week, a well-designed spreadsheet can be adequate.

The problem is not that spreadsheets are bad tools. The problem is that organizations grow, and spreadsheets do not scale gracefully.

## Signs you have outgrown your spreadsheet

The clearest sign is that multiple people need to edit the same data at the same time and cannot. When one staff member has the member file open, others must wait. This slows service and creates the risk of conflicting versions.

A second sign is that reports require significant manual work. If producing a monthly report means copying data from several files, running calculations in another sheet and then formatting the result, your team is spending hours on work a system would do in seconds.

A third sign is that the spreadsheet is no longer trusted. When staff discover discrepancies between what different files show, they begin maintaining their own private copies. Data splits across unofficial files and the organization no longer has a single source of truth.

## The transition moment

The right time to move from spreadsheets to a system is before the pain becomes critical — before a data loss event, before an audit finds inconsistencies, before an error reaches a customer or a regulator.

That moment usually arrives when membership or transactions pass a volume that makes manual review impractical, when staff turnover means the organization's data knowledge lives in one person's head, or when the organization takes on new compliance requirements.

## What the transition looks like

A well-managed transition begins with data export and cleanup. Spreadsheet data, even clean data, often contains inconsistencies: names spelled differently in different files, dates in different formats, duplicates. These need to be resolved before migration.

After cleanup, data is imported into the new system and staff are trained. Good transition practice runs both systems briefly in parallel to build confidence before fully switching over.

## What you gain

A proper system provides real-time data visible to everyone with the right access level. Reports are generated in seconds. Audit trails show who changed what and when. Access controls mean the right people see the right data. Backups run automatically.

The organization's data moves from a risk — a file that could be accidentally deleted — to a managed asset that the business depends on and that grows more valuable over time.`,
  },

  /* â”€â”€ Artificial Intelligence (3) â”€â”€ */
  {
    slug: 'ai-practical-guide-ethiopia',
    title: 'What AI can actually do for your Ethiopian business right now',
    category: 'Artificial Intelligence',
    excerpt: 'Separating real, available AI tools from the marketing noise — and what makes sense for Ethiopian organizations to invest in today.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-03-05'),
    body: `## What people mean by AI

Artificial intelligence has become one of the most overused words in technology marketing. For Ethiopian business owners and managers trying to make practical decisions, it helps to separate real tools from the noise.

The AI most immediately useful for Ethiopian organizations falls into a few categories: automated question answering (chatbots), intelligent data analysis (pattern detection in existing records), document processing (reading and extracting information from forms and receipts), and voice or text communication tools.

## What AI can do today

An AI chatbot connected to your organization's information can answer customer and member questions around the clock. For a SACCO, this means members can ask about their balance, loan status or next payment date without waiting for a staff member to become available. For a clinic, patients can get appointment information at any time.

Intelligent reporting means the system can go beyond showing numbers. It can flag unusual patterns — a sudden drop in collections, a member with an overdue payment who has never been late before, a stock item running low faster than expected. These are alerts a human analyst would catch after hours of review; a well-configured system surfaces them in seconds.

## What AI cannot do

AI cannot replace professional judgment. A loan officer's decision about credit risk involves local knowledge, relationship history and contextual factors that a system cannot fully replicate. A doctor's diagnosis requires examination, clinical training and responsibility that no AI currently provides.

AI also requires good data to produce good results. A system trained on incomplete or inconsistent records will produce unreliable outputs. Before investing in AI-powered features, the most valuable step is ensuring your underlying data is clean, complete and consistently maintained.

## AI in Amharic

Large language models capable of understanding and generating Amharic have improved significantly and continue to improve. It is now practical to build customer-facing chatbots that converse in Amharic. This matters for Ethiopian organizations where many members or patients are more comfortable in Amharic than English.

Testing any AI tool thoroughly in Amharic before deploying it is essential. Poor language quality in a customer-facing tool reflects directly on your organization's credibility.

## Starting safely

The right starting point for most Ethiopian organizations is a small, well-defined AI application — a chatbot for one specific use case, or an alert system for one specific data pattern. This allows the organization to build confidence in AI tools, train staff on how to work with them, and understand their limitations before expanding.`,
  },
  {
    slug: 'amharic-ai-chatbots-customer-service',
    title: 'Amharic AI: building chatbots that understand your customers',
    category: 'Artificial Intelligence',
    excerpt: 'It is now practical to build AI chatbots that converse naturally in Amharic. What well-designed Amharic chatbots look like — and what they should not try to do.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-03-19'),
    body: `## The case for Amharic-first customer service

A large share of customers, members and patients interacting with Ethiopian organizations are most comfortable communicating in Amharic. For years, this presented a challenge for automated customer service: most chatbot platforms were built for English and major global languages.

That has changed. It is now practical to build AI-powered chatbots that converse naturally in Amharic, handle common questions, and hand over to a human staff member when the question requires judgment or personal attention.

## How an Amharic chatbot works

A well-designed chatbot for an Ethiopian organization is trained on that organization's specific information: its services, products, policies, opening hours and frequently asked questions. When a member or patient sends a message, the chatbot matches the question to the relevant information and responds accurately.

The key difference from a simple FAQ system is that a chatbot can understand questions asked in different ways. A member asking "how much can I borrow?" and a member asking "what is the maximum loan amount?" are asking the same thing. A chatbot understands this; a keyword search may not.

## Handover to staff

The most effective chatbot design includes a clear handover path. When the chatbot cannot answer a question confidently — a complaint, a complex account issue, a request requiring human judgment — it acknowledges the limitation and connects the person to a staff member.

This is not a failure of the chatbot. It is correct design. The chatbot handles high-volume, repetitive questions efficiently, freeing staff to focus on cases that genuinely need their expertise.

## Integration with your system

An Amharic chatbot that can answer "what is my balance?" requires integration with the underlying data system. When a member identifies themselves and asks about their account, the chatbot needs to retrieve live data from the SACCO or banking system to answer accurately.

This integration needs to be built carefully, with authentication that confirms the member's identity before exposing any account information. Security and data protection are not optional features in a chatbot with access to financial records.

## What to expect

A well-built Amharic chatbot for a SACCO or clinic handles a significant proportion of incoming inquiries without human intervention. Staff report spending less time answering repeated questions and more time on tasks that require their knowledge and judgment.

The chatbot also generates a log of every question asked. This is a valuable dataset — it shows management exactly what members or patients want to know, which can inform improvements to communication, documentation and service design.`,
  },
  {
    slug: 'ai-healthcare-small-clinics-ethiopia',
    title: 'AI in healthcare: how smaller clinics can benefit today',
    category: 'Artificial Intelligence',
    excerpt: 'AI in healthcare is not only for large hospitals. The practical applications most suited to smaller Ethiopian clinics — from queue management to documentation.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-04-02'),
    body: `## Healthcare AI is not just for large hospitals

When people discuss AI in healthcare, the examples are often from large research hospitals with significant technology budgets. For the primary clinics and smaller hospitals that serve most Ethiopians, the perception is that AI tools are out of reach.

This is worth challenging. Some of the most practical applications of AI in healthcare are specifically suited to smaller facilities where staff are limited and time is a constant constraint.

## Automated triage and queue management

One of the most immediate benefits of AI for a small clinic is intelligent queue management. Rather than a simple first-come, first-served queue, an AI-assisted system can flag patients who have waited beyond expected times and identify patterns in appointment no-shows.

For a clinic seeing sixty to eighty patients per day with two or three doctors, the difference between a well-managed queue and a poorly managed one can mean two or three additional patients seen per session and a significant reduction in patient frustration.

## Documentation efficiency

Clinical documentation takes significant time. AI tools that assist with recording consultation notes, generating standard discharge summaries or extracting structured data from handwritten forms can reduce the time clinicians spend on paperwork.

In Ethiopia, where clinics often operate with limited administrative staff, reducing documentation time per patient directly increases the number of patients who can be seen.

## Lab result workflow support

Small clinics often have limited access to specialist expertise. An AI system trained on common diagnostic patterns can flag lab results that fall outside expected ranges and prompt the reviewing clinician to consider specific conditions.

The key word is "prompt" — the AI flags, the doctor decides. This is the correct use of AI as a support tool in clinical settings, not as a replacement for clinical judgment.

## Starting with what you have

The most useful AI features for a small clinic are built on data the clinic is already collecting: patient registration records, consultation logs, lab results and appointment histories. A clinic that has been using a digital records system for twelve to eighteen months has sufficient data to begin benefiting from AI-assisted reporting.

The starting point is not AI for its own sake. It is identifying one specific, repeated task that consumes significant staff time and exploring whether an AI tool can reduce that burden.`,
  },

  /* â”€â”€ Digital Transformation (2) â”€â”€ */
  {
    slug: 'digital-transformation-hawassa-business',
    title: 'What digital transformation actually means for a Hawassa business',
    category: 'Digital Transformation',
    excerpt: 'Stripped of the jargon, digital transformation means two things — and the path to it is more practical than the conference talk version suggests.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-04-18'),
    body: `## Beyond the buzzword

Digital transformation is discussed in business conferences, government policy documents and technology marketing. For a business owner in Hawassa trying to decide whether to invest in a new system, the phrase may feel abstract and far from daily operations.

Stripped of the jargon, digital transformation means two things: replacing manual and paper-based processes with digital systems, and using the data those systems produce to make better decisions. For Ethiopian organizations at different stages of development, this looks different. But the core is the same.

## What it looks like in practice

A SACCO that has moved from paper passbooks to a digital member management system has undergone one step of digital transformation. Its members can check their balance online. Staff enter transactions digitally. The manager can see the organization's financial position without collecting reports from every branch.

A clinic that has moved from paper patient cards to a digital records system has taken the same step. The doctor can see a patient's history from any consultation room. Lab results are attached to the correct patient record automatically. Monthly reports to the health bureau take minutes instead of hours.

## The Ethiopian context

Digital transformation in Ethiopia happens against a backdrop of rapidly improving mobile connectivity, the growth of Telebirr and mobile banking, and increasing technology confidence among a younger workforce. These create real opportunities for organizations willing to invest in digital systems.

The constraints are also real: electricity supply in some areas is unreliable, internet connectivity varies, and not all staff have prior experience with digital systems. Technology that works in these conditions — offline-capable where needed, optimized for mobile, available in Amharic — is different from technology designed for more stable environments.

## Starting the conversation

The most common question from organizations considering digital transformation is where to start. The answer is usually: start with the highest-pain process. What task consumes the most staff time? What records are most frequently lost or corrupted? What information does leadership most urgently need that they cannot currently access?

The first digital system an organization deploys does not need to be comprehensive. It needs to solve one real problem well and build organizational confidence that technology can deliver on its promises.

## What success looks like

A successful first step produces measurable improvements within the first few months: faster service, fewer errors, less time spent on report preparation, and greater confidence in the organization's data. These early wins build the internal support needed for the next step.`,
  },
  {
    slug: 'sacco-digital-transformation-five-steps',
    title: 'Five steps to bring your SACCO into the digital age',
    category: 'Digital Transformation',
    excerpt: 'SACCOs that embrace digital tools operate more efficiently and serve more members. A practical five-step path from manual operations to a fully digital SACCO.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-05-02'),
    body: `## The opportunity for Ethiopian SACCOs

Ethiopia has a large and growing SACCO sector. These member-owned savings and credit institutions serve communities across the country, particularly in areas where commercial banking services are limited. SACCOs that embrace digital tools operate more efficiently, serve more members and reduce the administrative burden that limits growth.

Many SACCOs are running manual or semi-manual operations — paper passbooks, spreadsheet records, manual loan approvals — and the step from there to a fully digital operation feels large. It does not need to be taken all at once.

## Step one: member and account management

The first system a SACCO typically needs is a digital member registry with account management. This replaces paper passbooks with a database that records every deposit, withdrawal and loan transaction. Staff enter transactions at the counter; members can request printed or digital statements.

This step alone eliminates the most common sources of error in SACCO operations: unrecorded transactions, passbook balance discrepancies, and the dependence on a single staff member who knows the paper files.

## Step two: loan management

Microloan management is where digital systems produce the clearest efficiency gain. A digital loan management system tracks applications through each stage of approval, generates repayment schedules automatically, sends payment reminders and flags overdue accounts.

For a SACCO managing hundreds of active loans, the alternative — tracking repayment manually in spreadsheets — is a full-time job that still produces errors. A digital system does the tracking in real time and alerts the relevant staff member to anything requiring attention.

## Step three: member self-service

The highest-value digital feature for SACCO members is self-service account access. Members who can check their balance and transaction history from their phone do not need to visit the office for routine inquiries. This reduces counter traffic, improves member satisfaction and extends the SACCO's effective service hours.

Online share registration links — allowing members to register and begin the membership process without visiting an office — expand the SACCO's reach without requiring additional staff.

## Step four: Telebirr and digital payment integration

Integrating Telebirr and CBE Birr allows members to make deposits and loan repayments from wherever they are, at any time. For members in areas far from the SACCO's physical office, this is transformative. Deposit frequency increases when deposits can be made without a journey.

## Step five: reporting and compliance

A digital SACCO system produces the reports required by the Ethiopian Credit and Savings Institution regulatory framework automatically. The time spent on quarterly and annual reporting decreases from days to hours. Errors in submission become rare rather than routine.

Each of these five steps can be taken independently and in sequence. Many SACCOs benefit most from starting with member and account management, running that system for six to twelve months, and then adding loan management once confidence in the first system is established.`,
  },

  /* â”€â”€ Cybersecurity (2) â”€â”€ */
  {
    slug: 'cybersecurity-mistakes-ethiopian-businesses',
    title: 'The most common cybersecurity mistakes Ethiopian businesses make',
    category: 'Cybersecurity',
    excerpt: 'Most cybersecurity incidents are not sophisticated attacks. They are the result of basic errors that anyone with simple awareness can prevent.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-05-16'),
    body: `## Security is not only an IT department problem

The most common cybersecurity incidents affecting Ethiopian organizations are not sophisticated technical attacks. They are the result of basic errors: weak passwords, clicking phishing links, using personal USB drives on work computers, and sharing login credentials among staff.

Understanding these patterns is the first step toward building an organization that is genuinely more secure — not because of expensive technology, but because of consistent, simple practices.

## Mistake one: shared passwords

Sharing a single password among multiple staff members is one of the most common practices in Ethiopian offices. It feels efficient: one password for the system means no-one forgets theirs. The problem is that when that password is compromised — through phishing, a staff member leaving the organization, or a data breach — every account that uses it is compromised simultaneously.

Each staff member should have an individual login with a password known only to them. When a staff member leaves, their access is removed immediately.

## Mistake two: no access control

Access control means that each staff member sees only the data their role requires. A loan officer does not need access to HR records. A receptionist does not need access to financial reports.

When everyone has access to everything, a single compromised account can expose the entire organization's data. Role-based access control limits the blast radius of any security incident.

## Mistake three: ignoring software updates

Software updates often contain fixes for security vulnerabilities that have been publicly disclosed. Organizations that delay updates remain vulnerable to attacks that exploit known weaknesses. This is particularly important for internet-facing systems — websites, online portals, banking system integrations.

Maintaining a regular update schedule for all software is a basic and effective security practice.

## Mistake four: no backup discipline

Many organizations discover that their backup procedures do not work at the worst possible moment: when they need to restore after a failure. A backup that has not been tested is not a backup — it is a copy of data whose integrity is unknown.

Regular backup testing — restoring a backup to a test environment and verifying that the data is intact — is the only way to know that your backup actually works.

## Building a security culture

Cybersecurity awareness training for all staff is the highest-return security investment most organizations can make. Staff who understand phishing, who know not to open unexpected attachments, and who know to report suspicious activity are the most effective security measure available.

Technology tools help. But a security culture — where every staff member understands their role in protecting the organization's data — is the foundation.`,
  },
  {
    slug: 'password-access-control-guide',
    title: 'Password hygiene and access control: a practical guide for office managers',
    category: 'Cybersecurity',
    excerpt: 'The office manager does not need to be a security expert to enforce good password hygiene. A practical checklist for every organization.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-06-04'),
    body: `## Why passwords matter more than ever

Ethiopian organizations are increasingly dependent on digital systems. SACCO software, hospital records, government portals, financial platforms and business applications all require authentication. The password is often the only barrier between authorized users and an organization's most sensitive data.

Despite this, password hygiene remains poor across many offices. The same simple passwords are reused across multiple systems. Passwords are written on paper and placed near the computer. Staff share credentials because it feels convenient. Each of these practices creates a vulnerability that is entirely preventable.

## What a strong password actually is

A strong password is long — at least twelve characters. Length matters far more than complexity. A short password of random characters is guessed faster than a long passphrase that is easy to remember.

A strong password does not use obvious personal information: names, birthdays, the organization's name or the system's name. These are the first combinations an attacker tries.

A strong password is unique to each system. Using the same password everywhere means that when one system is compromised, all systems are compromised simultaneously.

## Practical password management for offices

Managing unique passwords for every system without writing them down requires a password manager — a tool that stores all passwords in encrypted form behind one master password. For offices where multiple staff access shared accounts, a shared password manager allows the team to access credentials without exposing the actual password to individual staff members.

For many Ethiopian offices, the first step is simply requiring that each system access uses an individually assigned login.

## Two-factor authentication

Two-factor authentication adds a second check beyond the password. When staff log in, they also confirm their identity using a code sent to their phone or generated by an application. Even if the password is stolen, an attacker cannot access the account without also having access to the second factor.

For systems holding financial records, member data or patient information, two-factor authentication should be enabled wherever the system supports it.

## Access review

A regular access review — checking every two or three months who has access to what — ensures that former staff do not retain access after leaving and that current staff have only the access their role requires.

The office manager or IT coordinator does not need technical expertise to enforce good password hygiene. They need a checklist, a schedule and the authority to enforce simple rules. A one-page password policy that is communicated to all staff, reviewed annually and enforced consistently is more valuable than sophisticated security software with no culture of compliance.`,
  },

  /* â”€â”€ IT Infrastructure and Networking (2) â”€â”€ */
  {
    slug: 'office-network-design-ethiopia',
    title: 'How to design a reliable office network for your Ethiopian business',
    category: 'IT Infrastructure and Networking',
    excerpt: 'An office network is infrastructure. When it fails, everything stops. What a well-designed office network for an Ethiopian business looks like.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-06-20'),
    body: `## The network as infrastructure

An office network is infrastructure in the same sense as the building's electrical wiring or water supply. When it works well, nobody notices. When it fails, everything stops. For Ethiopian businesses that have invested in digital systems — SACCO software, clinic records, POS terminals — the quality of the network determines whether those investments deliver their intended value.

Network design for an Ethiopian office environment must account for local conditions: variable power supply, the mix of wired and wireless devices, the need to connect branch offices, and the varying quality of internet connections from different providers.

## Wired versus wireless

Wired connections are faster, more reliable and more secure than wireless. For workstations in a fixed location — the counter of a SACCO, the reception desk of a clinic, the checkout point of a shop — a wired connection is almost always the better choice.

Wireless is appropriate for devices that move: tablets, laptops, mobile phones used by staff. It is also more practical in older buildings where running cable is difficult.

A well-designed office network uses both: wired connections for fixed critical devices and wireless for mobile use, with the wireless network separated from the main network to limit the risk from connected personal devices.

## Switching and segmentation

A network switch connects multiple wired devices. For an office with more than four or five networked devices, a managed switch — one that allows the IT administrator to configure how devices communicate — provides better performance and security than an unmanaged one.

Network segmentation means dividing the network into separate zones. The zone handling financial transactions does not need to be directly accessible from the zone used for general browsing.

## Planning for load shedding

Power cuts are a reality in many Ethiopian towns and cities. For a network that must keep running during outages, an Uninterruptible Power Supply (UPS) on the network switch, router and server ensures the system remains available during short outages.

Critical network equipment should be on UPS as standard, not as an afterthought.

## Branch connectivity

For organizations with multiple offices — a SACCO with branches, a clinic with satellite sites — connecting branches to the central server requires either a dedicated leased line or a secure VPN connection over the internet. The choice depends on the volume of data, the available internet connections at each branch and the budget.

A branch that must work independently when the connection fails needs local caching or offline capability in the application, not just a faster internet connection.`,
  },
  {
    slug: 'servers-hosting-plain-language-guide',
    title: 'Understanding servers and hosting: a plain-language guide for Ethiopian organizations',
    category: 'IT Infrastructure and Networking',
    excerpt: 'What a server actually is, how hosted versus on-premises options compare, and what questions to ask before choosing a hosting provider.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-07-04'),
    body: `## What a server actually is

A server is a computer that provides services to other computers. When a staff member opens the SACCO system on their browser, their computer is sending a request to the server, which processes it and sends back the information displayed on screen. The server holds the data and runs the application; the staff member's device is the interface.

Servers can be physical — a dedicated computer running in your office — or virtual — a portion of a larger computer running in a data centre, accessed over the internet. Both are legitimate options with different trade-offs.

## On-premises versus hosted

An on-premises server lives in your office. You own the hardware, control the environment and bear the full responsibility for maintenance, power supply and backup. For organizations in areas with reliable power and internet, an on-premises server can offer good performance and total control. It also carries the risk that if the server fails without an adequate backup, data may be lost.

A hosted server — also called a VPS (Virtual Private Server) or cloud server — lives in a data centre, typically in a city with reliable power and high-speed internet. You pay a monthly or annual fee and do not need to manage the physical hardware. Maintenance, power and connectivity are the data centre's responsibility.

## Choosing the right option

For most small and medium-sized Ethiopian organizations, a hosted VPS is the more practical choice. The monthly cost is predictable. The data centre's infrastructure is typically more reliable than what can be maintained in an office environment. Backups can be automated and stored separately from the primary server.

An on-premises server makes sense for organizations with specific regulatory requirements about where data must be stored, or for organizations in locations where internet connectivity is too poor for cloud hosting to be practical.

## What to ask a hosting provider

Before choosing a hosting provider, ask where their servers are physically located. For Ethiopian organizations, a server hosted in Addis Ababa or another Ethiopian city will typically provide faster response times for local users than a server in Europe or the United States.

Ask about their backup schedule and their procedure in the event of a server failure. Ask what their guaranteed uptime is and what compensation applies if they fail to meet it. Ask who is responsible for support — the hosting provider, the application developer, or both.

## The relationship between hosting and software support

Hosting and software support are different things. The hosting provider maintains the server; the software provider maintains the application. When something goes wrong, knowing who is responsible for which layer saves time and prevents disputes.`,
  },

  /* â”€â”€ Cloud and Hosting (2) â”€â”€ */
  {
    slug: 'cloud-computing-ethiopian-business',
    title: 'Should your Ethiopian business move to the cloud?',
    category: 'Cloud and Hosting',
    excerpt: 'The cloud is not one thing. What moves to the cloud most naturally, what requires careful consideration, and how Ethiopian organizations should evaluate the decision.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-07-18'),
    body: `## The cloud is not one thing

The cloud is a word used to describe many different services. For Ethiopian organizations, the most relevant cloud services are website and application hosting, file storage, email services and backup systems. Understanding the different types helps organizations make decisions based on their actual needs rather than general enthusiasm or general skepticism.

## What moves to the cloud most naturally

File storage is an obvious candidate. Cloud storage services allow staff to access documents from any device, share files easily and avoid the risk of losing work when a computer fails. For small organizations, cloud storage can replace a file server entirely.

Email hosted in the cloud — provided by a reputable service rather than managed by the organization itself — is typically more reliable, more secure and easier to manage than email run on an in-office server. For most Ethiopian organizations, cloud email is the right choice.

## What requires more consideration

A core business system — SACCO software, clinic records, POS — requires careful consideration before moving entirely to the cloud. The key questions are: what happens when the internet connection fails? How is data backed up? Who has access to the data, and where is it stored?

For Ethiopian organizations in areas with reliable broadband, a cloud-hosted business system is practical and increasingly common. For organizations in areas where connectivity is variable, a system that works offline and synchronizes when connected may be more suitable.

## Data sovereignty

Data sovereignty — the question of where your organization's data physically resides — is an important consideration. Some regulatory frameworks require that certain types of data are stored within Ethiopia. For healthcare records, financial data and other sensitive information, understanding where cloud data is stored and what legal jurisdiction governs it is essential before committing.

## Cost versus value

Cloud services are paid on a subscription basis. Compared with the upfront cost of buying and maintaining hardware, cloud hosting can reduce initial investment significantly. However, subscription costs accumulate over time. The comparison should include the total cost of ownership over three to five years, not just the initial outlay.

For most small and medium organizations, the combination of lower upfront cost, professional maintenance and automatic backup makes cloud hosting attractive. The key is choosing a provider with appropriate data centre locations and clear terms about data ownership and access.`,
  },
  {
    slug: 'website-hosting-ethiopia-options',
    title: 'Website hosting in Ethiopia: shared, VPS or dedicated?',
    category: 'Cloud and Hosting',
    excerpt: 'Three models for hosting an Ethiopian website or web application — and what determines which is the right choice for your organization.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-08-01'),
    body: `## Three models for hosting your website

When an organization decides to build a website, one of the first practical decisions is how and where it will be hosted. There are three main options: shared hosting, a Virtual Private Server (VPS) and a dedicated server. Each suits a different type of organization.

## Shared hosting

Shared hosting means your website runs on a server alongside many other websites. The resources of the server — processing power, memory, storage — are shared among all the sites on that machine.

Shared hosting is the cheapest option and appropriate for simple websites with low traffic: a small business website, a club page or an informational site that receives a few dozen visitors per day. It is managed by the hosting provider, so the organization does not need technical staff to maintain the server.

The limitation of shared hosting is performance. If another website on the same server receives a sudden surge of traffic, your website may slow down. For websites integrated with live systems — a SACCO member portal, a clinic appointment system — shared hosting is usually not suitable.

## VPS hosting

A Virtual Private Server gives your website its own dedicated allocation of server resources. Your site is not affected by what other websites on the same physical machine do. Performance is more consistent, security is better, and you have more control over the server configuration.

A VPS is appropriate for professional business websites, web applications and any site that needs reliable performance. For Ethiopian organizations, a VPS hosted by a provider with servers in Ethiopia or a nearby location typically provides the best combination of performance and cost.

## Dedicated server

A dedicated server means the entire physical machine is used by your organization alone. This is appropriate for organizations with high traffic, large databases or specific performance requirements.

For most Ethiopian small and medium organizations, a dedicated server is unnecessary. A well-configured VPS provides adequate performance at a fraction of the cost.

## What to look for in a hosting provider

When selecting a hosting provider, look for: a data centre location that provides good connectivity for Ethiopian users; a minimum of automated daily backups; SSL certificate provision; a clear support contact and response time; and a written agreement about uptime guarantees.

Cheap hosting that frequently fails costs far more in lost business and staff time than a slightly more expensive provider with reliable uptime.`,
  },

  /* â”€â”€ FinTech and Digital Banking (2) â”€â”€ */
  {
    slug: 'telebirr-cbe-birr-integration-guide',
    title: 'Integrating Telebirr and CBE Birr into your business system',
    category: 'FinTech and Digital Banking',
    excerpt: 'Telebirr and CBE Birr are now expected payment methods in Ethiopia. What proper integration looks like — and what happens when it is done wrong.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-08-15'),
    body: `## Why payment integration matters

Ethiopia's payment landscape has changed significantly in recent years. Telebirr, operated by Ethio Telecom, has become one of the most widely used payment platforms in the country. CBE Birr, operated by the Commercial Bank of Ethiopia, serves millions of account holders. For organizations that want to offer convenient digital payment options, integrating these platforms into their business systems is no longer optional — it is an expectation.

## What integration enables

Payment integration means that a customer can pay for a service directly through Telebirr or CBE Birr from within your organization's system, without needing to make a separate transaction and present a manual receipt. The payment is confirmed in real time, the transaction is recorded automatically and the customer receives a digital confirmation.

For a SACCO, this means loan repayments, share deposits and registration fees can be accepted without requiring the member to visit the office. For a clinic, consultation fees can be paid before the patient enters the consultation room. For a school, term fees can be paid by parents without queuing at the counter.

## Technical implementation

Integrating Telebirr or CBE Birr into a business system requires working with the official API provided by the payment platform. An API (Application Programming Interface) is a defined connection point that allows two software systems to communicate securely.

The integration involves: registering the organization with the payment platform as a merchant; implementing the API in the business system to initiate and confirm payments; storing payment references in the organization's database; and handling failure cases — what happens if a payment is initiated but not confirmed.

A poorly implemented payment integration creates reconciliation problems: payments that appear on the mobile wallet but are not recorded in the business system, or records for payments that were not completed. Proper error handling and reconciliation processes are essential.

## Reconciliation and reporting

Every payment integration should produce a complete audit trail: the payment amount, the payer's information, the transaction reference from the payment platform, the date and time, and the internal reference in the organization's system. Daily reconciliation between the business system's payment records and the payment platform's records ensures that every payment is accounted for.

For regulated organizations — SACCOs, healthcare facilities, schools — a reconcilable audit trail may be a regulatory requirement as well as good practice.`,
  },
  {
    slug: 'sacco-digital-payments-members',
    title: 'How SACCOs can offer digital payment services to members',
    category: 'FinTech and Digital Banking',
    excerpt: 'For members far from the office, digital payment services change the equation entirely. What SACCOs need to put in place — and how to handle the transition.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-09-05'),
    body: `## The access problem

For many SACCO members, particularly those in peri-urban or rural areas, visiting the SACCO office to make a deposit or loan repayment requires significant time and cost. If the journey takes two hours each way and the reason is to make a small deposit, many members simply do not make deposits as often as they should. This limits the SACCO's growth and reduces member benefit.

Digital payment services change this equation. A member with a Telebirr account or mobile banking app can make a deposit or repayment from wherever they are, at any time, in a few steps.

## What digital payment services look like

For a SACCO offering digital payment services, the minimum capability is a registered merchant account on Telebirr and CBE Birr, with transactions linked to individual member accounts in the SACCO system. When a member pays through Telebirr, the SACCO's system receives the payment confirmation, identifies the member and records the transaction automatically.

The member receives a confirmation on their phone. The transaction appears in their virtual passbook. SACCO staff do not need to manually enter the transaction.

## Member onboarding for digital payments

The transition to digital payments requires member education. Many SACCO members, particularly those less familiar with mobile technology, need guidance on how to use Telebirr or mobile banking for SACCO transactions.

Training sessions, printed guides in Amharic and clear instructions displayed at the SACCO's physical locations support the transition. Members who successfully make their first digital payment almost always continue to use it.

## Security and trust

Trust is the foundation of any SACCO. When introducing digital payment services, the SACCO must communicate clearly how member data is protected, how transactions are verified and what happens if a payment fails or is disputed.

A clear dispute resolution process — how a member reports a payment that did not register, and how it will be resolved — is essential for maintaining trust during the transition period.

## Impact on operations

SACCOs that have successfully introduced digital payment services report reductions in counter queue length, more consistent deposit behaviour from members and reduced administrative time spent on manual receipt processing. The staff time freed from routine transaction entry can be redirected to member support, loan advisory and other higher-value activities.`,
  },

  /* â”€â”€ Healthcare Technology (2) â”€â”€ */
  {
    slug: 'hospital-management-software-waiting-time',
    title: 'How hospital management software reduces patient waiting time',
    category: 'Healthcare Technology',
    excerpt: 'Long patient waiting times are often caused by administrative friction, not too few doctors. Where digital systems make the most difference in an Ethiopian healthcare facility.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-09-19'),
    body: `## The waiting room problem

Long patient waiting times are one of the most common complaints about healthcare facilities in Ethiopia. In a busy outpatient department, a patient may spend two to four hours before seeing a doctor — not because there are too few doctors, but because the process of registration, sorting, referral and documentation is inefficient.

Hospital management software does not add more doctors. What it does is remove the administrative friction that slows every step of the patient journey.

## Registration and queue management

In a paper-based system, registering a returning patient means finding their paper file, entering their details again and writing a new consultation card. At a facility seeing eighty patients per day, this takes significant time and creates queues.

A digital registration system identifies a returning patient in seconds from their ID number or name and date of birth. Their history is available immediately. The queue management system assigns them to the correct clinic room and displays estimated waiting times on a screen in the waiting area.

Patients who can see their position in the queue and an approximate waiting time are significantly less anxious and require less reassurance from reception staff.

## Lab result workflow

One of the most significant causes of extended patient visits is waiting for lab results. In a manual system, a lab result is printed or handwritten and carried to the consulting room. If the doctor has moved rooms, it may be delayed.

In a digital system, the lab result is entered and immediately visible in the patient's record from any workstation. The doctor is notified on their screen that the result is available. This alone can reduce the lab-to-consultation gap dramatically.

## Pharmacy flow

After consultation, the patient typically moves to pharmacy. In a manual system, a handwritten prescription is taken to the pharmacy counter. The prescription may be illegible. Items may not be in stock without the pharmacist knowing until the patient arrives.

In a digital system, the prescription is sent to the pharmacy module when the doctor saves the consultation. The pharmacist can prepare the medication before the patient arrives. Stock is checked automatically.

## The cumulative effect

Each improvement — faster registration, visible queue status, automatic lab result delivery, pre-prepared pharmacy — saves a small amount of time per patient. At a facility seeing sixty to eighty patients per day, these savings accumulate to hours per day that benefit every patient seen.`,
  },
  {
    slug: 'paper-to-digital-patient-records',
    title: 'Moving from paper patient records to digital: a clinic\'s guide',
    category: 'Healthcare Technology',
    excerpt: 'The transition from paper to digital patient records does not need to happen overnight. A practical guide for Ethiopian clinics making the move.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-10-03'),
    body: `## The case for change

Paper patient records are familiar, flexible and require no training. They are also incomplete, easily lost, difficult to search and impossible to access from two places at once. For a clinic that has been operating on paper since its founding, the decision to move to digital records is significant.

The benefits are substantial. A digital record system means patient history is available at the first consultation with no searching. Test results are attached to the correct record automatically. Reports to management or health authorities are generated in minutes rather than assembled by hand.

## Planning the transition

A successful transition from paper to digital does not happen overnight. The most effective approach begins with new patients — every patient registered after the go-live date is registered digitally. Existing patients are added to the digital system when they next visit the clinic.

Attempting to digitize the entire paper archive at once before going live is usually neither necessary nor practical. The important thing is that from go-live, every new entry goes into the digital system.

## Staff training and change management

The most common reason a system implementation fails is not technical — it is adoption. Staff who are accustomed to paper records and are unfamiliar with the new system will find ways to continue using paper alongside the digital system, undermining both.

Effective training begins before go-live, is hands-on rather than theoretical, and includes at least one follow-up session after the system is in live use. Having a designated champion among the clinical staff — a nurse or administrator who is comfortable with the new system and can answer colleagues' questions — accelerates adoption significantly.

## Offline capability

Ethiopia's clinic network includes facilities in areas where internet connectivity is unreliable. A digital records system that requires constant internet connection is impractical in these settings. A well-designed system works fully offline and synchronizes with the central server when connectivity is restored.

## Data quality

The transition to digital is an opportunity to improve data quality. Many paper records contain inconsistencies — different spellings of a patient's name, unclear date formats, missing information. Building validation into the digital system ensures that records entered are complete and consistent from the start.

A clinic that makes the transition thoughtfully emerges with a data asset — a consistent, searchable record of its patient population — that it did not have with paper files.`,
  },

  /* â”€â”€ Business Technology (1) â”€â”€ */
  {
    slug: 'technology-roadmap-ethiopian-organization',
    title: 'Building a technology roadmap for your Ethiopian organization',
    category: 'Business Technology',
    excerpt: 'Without a roadmap, technology decisions are made reactively. How to assess where your organization is, set priorities and phase investments sensibly.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-10-17'),
    body: `## Why organizations need a technology roadmap

A technology roadmap is a plan that shows where your organization is today in its use of technology, where it wants to be in three to five years and what steps it will take to get there. Without a roadmap, technology decisions are made reactively — when a system breaks, when a competitor introduces a new tool, when staff complaints reach a threshold.

Reactive technology adoption is expensive and disruptive. Each change requires new training, new integration work and new support arrangements. A planned roadmap allows the organization to sequence changes logically, build internal capability step by step and negotiate better terms with technology providers.

## Assessing where you are

The first step in building a roadmap is an honest assessment of current technology use. This should cover: which processes are digital and which are still manual; which systems are integrated and which require manual data transfer between them; where staff spend most time on administrative rather than productive work; and what data the organization needs but cannot currently access.

This assessment often reveals that the organization has more technology than it thinks — but that the technology is not connected, not fully adopted or not well maintained.

## Setting priorities

Not all technology improvements have the same impact. A good roadmap prioritizes based on three factors: how much staff time the change saves, how much it reduces risk (of data loss, compliance failure or service failure), and how much it costs relative to the benefit.

For most Ethiopian organizations, the highest-priority investments are core system digitization (member management, patient records, student records), digital payment integration (Telebirr, CBE Birr), and reliable backup and recovery.

## Phasing the investment

Technology investment does not need to happen all at once. A well-structured roadmap phases investments over twelve to thirty-six months, allowing the organization to absorb each change before introducing the next.

The first phase should produce a visible improvement within six months. Quick, meaningful wins build internal support for the broader roadmap and demonstrate to leadership that technology investment delivers returns.

## Maintaining the roadmap

A technology roadmap is a living document. As the organization's needs evolve, as new tools become available and as earlier phases complete, the roadmap is updated. Reviewing the roadmap annually with both technology and business leadership ensures it remains aligned with the organization's actual direction.`,
  },

  /* â”€â”€ Technology Guides and Tutorials (1) â”€â”€ */
  {
    slug: 'software-development-stages-guide',
    title: 'Understanding software development stages: from idea to live system',
    category: 'Technology Guides and Tutorials',
    excerpt: 'For organizations commissioning custom software for the first time, the process from first conversation to a live system can seem opaque. Here is what actually happens at each stage.',
    authorName: 'ENGELSTECH Editorial Team',
    publishedAt: new Date('2026-11-07'),
    body: `## From idea to live system

When an organization commissions custom software for the first time, the process from first conversation to a live system can seem opaque. Understanding what happens at each stage helps organizations engage meaningfully with their technology partner, set realistic expectations and get the best outcome from the investment.

## Stage one: discovery and requirements

The first stage is understanding. The technology partner meets with the organization's staff and management to understand how the organization works today, what problems it needs to solve and what it hopes the system will do.

Good discovery is detailed. It involves observing staff performing the processes the system will support, reviewing any existing documents or spreadsheets, and asking about edge cases — what happens when a member makes an unusual transaction, when a patient arrives without an ID, when a payment fails.

This stage produces a requirements document that describes what the system will do. The organization should read and confirm this document before development begins.

## Stage two: design

Before code is written, the system is designed. This includes the data model (what information will be stored and how it relates), the user interface (how staff will interact with the system, screen by screen) and the system architecture (how different parts of the system will communicate).

Design prototypes — either paper sketches or interactive mockups — are reviewed with the client before development begins. Changes at this stage are low cost. Changes after development has started are significantly more expensive.

## Stage three: development and testing

Development produces the working system. For larger systems, development happens in stages — a first version covering core functionality, then additional features added in subsequent releases.

Testing at each stage is not an optional extra. Each feature should be tested against the requirements document, by both the development team and representative users from the client organization. Issues found during development cost a fraction of what they cost to fix after go-live.

## Stage four: deployment and training

Deployment puts the system into the live environment and migrates existing data. Training ensures that the staff who will use the system every day know how to use it correctly.

Training should be hands-on and practical, using real data from the organization. It should cover not just how to use the system but what to do when something unexpected happens.

## Stage five: support and improvement

A live system requires ongoing support. New requirements emerge as staff use the system in ways the designers did not anticipate. Bugs are found. The organization grows and new features are needed.

A support contract with clear terms — what is covered, how quickly issues are responded to, how new feature requests are handled — is a normal part of a software project. Organizations should plan for support as part of their technology budget from the beginning.`,
  },
];

const s = schema;

// Remove legacy mis-named project slugs from earlier seed runs (renamed in the confirmed portfolio).
const legacySlugs = ['selihom-primary-clinic', 'garage-erp', 'hair-beauty-salon-erp'];
for (const slug of legacySlugs) {
  await db.delete(s.projects).where(eq(s.projects.slug, slug));
}

// Remove old article stubs (empty drafts replaced by full articles below).
const legacyArticleSlugs = ['ai-chatbots-ethiopian-businesses', 'sacco-ready-to-go-digital', 'phishing-checklist-office'];
for (const slug of legacyArticleSlugs) {
  await db.delete(s.articles).where(eq(s.articles.slug, slug));
}

for (const [i, row] of services.entries()) {
  const data = { ...row, core: row.core ?? false, sortOrder: i };
  await db.insert(s.services).values({ ...data, publish: P }).onConflictDoUpdate({ target: s.services.slug, set: data });
}
for (const [i, row] of industries.entries()) {
  const data = { ...row, sortOrder: i };
  await db.insert(s.industries).values(data).onConflictDoUpdate({ target: s.industries.slug, set: data });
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
  await db.insert(s.articles).values({ ...row, publish: P }).onConflictDoNothing({ target: s.articles.slug });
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
    console.log(`ðŸ‘¤ Super Administrator created: ${email}`);
  }
}

const [{ n: pending }] = await db.select({ n: count() }).from(s.projects).where(eq(s.projects.publish, 'PENDING_APPROVAL'));
console.log(`âœ… Seed complete. ${projects.length} projects (${pending} waiting for approval), ${products.length} products, ${articles.length} articles.`);
await pool.end();

