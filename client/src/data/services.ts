export interface ServiceDetailData {
  slug: string;
  applyPath: string;
  category: 'Taxation' | 'Registration' | 'Compliance';
  name: string;
  shortDesc: string;
  overview: string;
  benefits: string[];
  eligibility: string[];
  requiredDocuments: string[];
  processSteps: { title: string; desc: string }[];
  faqs: { q: string; a: string }[];
}

export const SERVICE_DETAILS: ServiceDetailData[] = [
  {
    slug: 'accounting-and-bookkeeping',
    applyPath: '/services/accounting',
    category: 'Compliance',
    name: 'Accounting & Bookkeeping',
    shortDesc: 'Structured day-to-day bookkeeping, ledger reconciliation, payroll, and financial statements.',
    overview:
      'Consistent and accurate bookkeeping forms the backbone of sound financial decisions and statutory compliance. We manage ledger entries, bank reconciliations, payroll registers, and periodic financial statements tailored to your business.',
    benefits: [
      'Clean, audit-ready books of accounts throughout the financial year',
      'Timely bank, vendor, and customer ledger reconciliations',
      'Support across Tally, QuickBooks, Zoho Books, Busy, and Excel',
    ],
    eligibility: [
      'Sole Proprietorships & Freelancers',
      'Partnership Firms & LLPs',
      'Private Limited Companies & SMEs',
    ],
    requiredDocuments: [
      'Monthly bank statements',
      'Sales and purchase invoices',
      'Expense vouchers and payroll summaries',
    ],
    processSteps: [
      { title: 'Requirement Review', desc: 'Understand transaction volume, software, and reporting frequency.' },
      { title: 'Document Sharing', desc: 'Upload invoices and statements securely via your client portal.' },
      { title: 'Bookkeeping & Reconciliation', desc: 'Record entries and reconcile bank and tax ledgers.' },
      { title: 'Financial Reporting', desc: 'Deliver monthly, quarterly, or annual financial statements.' },
    ],
    faqs: [
      { q: 'Which accounting software do you support?', a: 'We work with Tally, QuickBooks, Zoho Books, Busy, and Excel.' },
      { q: 'Can I choose monthly or quarterly bookkeeping?', a: 'Yes, you can select daily, weekly, monthly, quarterly, or yearly frequency.' },
    ],
  },
  {
    slug: 'income-tax-return-filing',
    applyPath: '/services/income-tax',
    category: 'Taxation',
    name: 'Income Tax Return Filing',
    shortDesc: 'Accurate ITR computation and compliant filing for individuals, professionals, and businesses.',
    overview:
      'We assist salaried individuals, business owners, professionals, and firms with comprehensive income computation, eligible deduction reviews, TDS reconciliation, and timely Income Tax Return filing.',
    benefits: [
      'Thorough review of salary, business, capital gains, and other income',
      'Verification of TDS credits and advance/self-assessment taxes',
      'Guided documentation checklist and portal status tracking',
    ],
    eligibility: [
      'Salaried Individuals & Pensioners',
      'Business Owners & Self-Employed Professionals',
      'Partnership Firms, HUFs & Companies',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card',
      'Form 16 / Income & Profit Statements',
      'Bank statements & investment/deduction proofs (80C, 80D, etc.)',
    ],
    processSteps: [
      { title: 'Document Collection', desc: 'Share PAN, Aadhaar, income details, and bank statements.' },
      { title: 'Computation & Review', desc: 'Prepare draft income & tax computation for your confirmation.' },
      { title: 'ITR Submission', desc: 'File the return accurately and share the acknowledgement.' },
      { title: 'Post-Filing Support', desc: 'Assist with verification and follow-up queries if needed.' },
    ],
    faqs: [
      { q: 'Do you handle both individual and business ITRs?', a: 'Yes, we support Individual, Business, Partnership Firm, Company, and HUF returns.' },
    ],
  },
  {
    slug: 'gst-registration',
    applyPath: '/services/gst-registration',
    category: 'Registration',
    name: 'GST Registration',
    shortDesc: 'End-to-end GST registration application, document verification, and GSTIN support.',
    overview:
      'Starting or scaling a business often requires Goods & Services Tax registration. We verify your business documents, prepare the application, and coordinate until GSTIN allotment.',
    benefits: [
      'Pre-submission verification to minimize clarification notices',
      'Guidance on business activity classification and HSN/SAC',
      'Transparent status updates in your client dashboard',
    ],
    eligibility: [
      'Proprietorships, Partnerships, LLPs & Companies',
      'E-commerce sellers and inter-state suppliers',
      'Voluntary GST applicants',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar of proprietor/partners/directors',
      'Business address proof (Electricity bill / Rent agreement / NOC)',
      'Bank account details & passport-size photograph',
    ],
    processSteps: [
      { title: 'Eligibility Check', desc: 'Confirm registration category and required state details.' },
      { title: 'Document Verification', desc: 'Review address, PAN, and authorization documents.' },
      { title: 'Application Filing', desc: 'Submit GST registration application on the GST portal.' },
      { title: 'GSTIN Allotment', desc: 'Receive your GSTIN and registration certificate.' },
    ],
    faqs: [
      { q: 'Can I apply if my business operates from a rented premise?', a: 'Yes, with a valid rent agreement, owner NOC, and latest utility bill.' },
    ],
  },
  {
    slug: 'gst-return-filing',
    applyPath: '/services/gst-returns',
    category: 'Taxation',
    name: 'GST Return Filing',
    shortDesc: 'Monthly, quarterly, and annual GSTR-1, GSTR-3B, and input tax credit reconciliation.',
    overview:
      'Consistent GST return filing protects your input tax credit and keeps your business compliant. We handle GSTR-1, GSTR-3B, CMP-08, and annual reconciliations.',
    benefits: [
      'Accurate sales and purchase register reconciliation',
      'Input Tax Credit (ITC) verification before filing',
      'ARN tracking and organized return history',
    ],
    eligibility: [
      'Regular GST-registered businesses',
      'QRMP quarterly filers and Composition dealers',
    ],
    requiredDocuments: [
      'Sales invoices (B2B & B2C)',
      'Purchase invoices & credit/debit notes',
      'Bank statement & previous period GST summary',
    ],
    processSteps: [
      { title: 'Data Submission', desc: 'Share sales and purchase summaries for the return period.' },
      { title: 'ITC Matching', desc: 'Reconcile eligible input tax credit and output liability.' },
      { title: 'Challan & Filing', desc: 'Confirm tax payable and submit GSTR-1 / GSTR-3B.' },
      { title: 'ARN Confirmation', desc: 'Download filed return acknowledgement in your portal.' },
    ],
    faqs: [
      { q: 'Which GST returns do you file?', a: 'We support GSTR-1, GSTR-3B, GSTR-9, and CMP-08 filings.' },
    ],
  },
  {
    slug: 'cma-data-preparation',
    applyPath: '/services/cma',
    category: 'Compliance',
    name: 'CMA Data Preparation',
    shortDesc: 'Credit Monitoring Arrangement (CMA) reports and financial projections for bank loans.',
    overview:
      'Banks and financial institutions require structured CMA data to evaluate working capital limits and term loans. We prepare clear financial projections, ratio analysis, and fund-flow statements.',
    benefits: [
      'Structured 5-year financial projections and ratio analysis',
      'Working capital assessment aligned with banking norms',
      'Experienced support for new loans and limit renewals',
    ],
    eligibility: [
      'SMEs & Corporates applying for Cash Credit / Overdraft',
      'Businesses seeking Term Loans or Limit Enhancement',
    ],
    requiredDocuments: [
      'Past 2–3 years ITRs & audited/provisional financials',
      'Existing loan sanction letters & repayment statements',
      'Proposed loan amount, purpose, and expansion projections',
    ],
    processSteps: [
      { title: 'Financial Intake', desc: 'Submit past ITRs, loan statements, and proposed loan details.' },
      { title: 'Ratio & Projection Modeling', desc: 'Build sales, P&L, balance sheet, and working capital schedules.' },
      { title: 'Review & Refinement', desc: 'Verify assumptions with you before finalizing.' },
      { title: 'CMA Report Delivery', desc: 'Deliver bank-ready CMA data report.' },
    ],
    faqs: [
      { q: 'What past documents should I upload for CMA?', a: 'Upload your past 3 years of ITRs and current loan statements if available.' },
    ],
  },
  {
    slug: 'fssai-registration-and-licensing',
    applyPath: '/services/fssai',
    category: 'Registration',
    name: 'FSSAI Registration & Licensing',
    shortDesc: 'Basic, State, and Central FSSAI food licence registration for food businesses.',
    overview:
      'Every food business operator in India requires FSSAI registration or licensing. We help determine the appropriate tier based on turnover and business category and handle the application.',
    benefits: [
      'Accurate Basic, State, or Central tier classification',
      'Complete documentation review including premise proof',
      'End-to-end application tracking',
    ],
    eligibility: [
      'Restaurants, Cafes & Cloud Kitchens',
      'Food Manufacturers, Processors & Caterers',
      'Food Retailers, Wholesalers & Distributors',
    ],
    requiredDocuments: [
      'PAN Card & Photo ID of applicant',
      'Premise proof / Rent agreement',
      'Food category list & turnover details',
    ],
    processSteps: [
      { title: 'Category & Turnover Check', desc: 'Determine Basic, State, or Central licence eligibility.' },
      { title: 'Document Upload', desc: 'Submit business details and rent agreement.' },
      { title: 'Application Filing', desc: 'File FSSAI application with complete declarations.' },
      { title: 'Licence Issuance', desc: 'Track status until FSSAI licence number is issued.' },
    ],
    faqs: [
      { q: 'How is the FSSAI licence type decided?', a: 'It is determined by annual turnover and the scale/nature of food operations.' },
    ],
  },
  {
    slug: 'msme-registration',
    applyPath: '/services/msme',
    category: 'Registration',
    name: 'MSME / Udyam Registration',
    shortDesc: 'Official Udyam registration for Micro, Small, and Medium Enterprises.',
    overview:
      'Udyam registration provides official MSME recognition for manufacturing and service enterprises, supporting eligibility for priority lending and government schemes.',
    benefits: [
      'Accurate NIC activity code classification',
      'Official Udyam Registration Number & Certificate',
      'Quick digital processing with minimal paperwork',
    ],
    eligibility: [
      'Micro, Small & Medium Manufacturing Enterprises',
      'Service Providers & Eligible Traders',
    ],
    requiredDocuments: [
      'PAN Card & Aadhaar Card',
      'Business name, address, and bank account details',
      'Passport-size photograph',
    ],
    processSteps: [
      { title: 'Enterprise Details', desc: 'Provide PAN, Aadhaar, investment, and turnover details.' },
      { title: 'NIC Code Mapping', desc: 'Select accurate business activity classifications.' },
      { title: 'Udyam Filing', desc: 'Submit application on the official portal.' },
      { title: 'Certificate Delivery', desc: 'Receive your Udyam registration certificate.' },
    ],
    faqs: [
      { q: 'Is Udyam registration completely online?', a: 'Yes, it is processed digitally based on Aadhaar, PAN, and enterprise details.' },
    ],
  },
  {
    slug: 'business-and-statutory-compliance',
    applyPath: '/services/tax-planning',
    category: 'Compliance',
    name: 'Tax Planning & Statutory Compliance',
    shortDesc: 'Proactive tax-saving advisory, investment planning, and ongoing compliance support.',
    overview:
      'Effective tax planning helps individuals and businesses structure their finances lawfully while staying ahead of statutory obligations.',
    benefits: [
      'Structured comparison of tax regimes and eligible deductions',
      'Personalized consultation with clear action steps',
      'Ongoing compliance calendar guidance',
    ],
    eligibility: [
      'Salaried Professionals & High-Income Individuals',
      'Business Owners, Firms & Growing Startups',
    ],
    requiredDocuments: [
      'Estimated annual income summary',
      'Existing tax-saving investment details',
      'Previous year ITR (if available)',
    ],
    processSteps: [
      { title: 'Book Consultation', desc: 'Select preferred date and share financial overview.' },
      { title: 'Tax Review', desc: 'Analyze income sources and current investments.' },
      { title: 'Strategy Plan', desc: 'Receive structured tax-saving recommendations.' },
      { title: 'Implementation Support', desc: 'Ongoing assistance through the financial year.' },
    ],
    faqs: [
      { q: 'Can I book a consultation before committing?', a: 'Yes, you can schedule a consultation directly via our Contact page or Client Portal.' },
    ],
  },
];
