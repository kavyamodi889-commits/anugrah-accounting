import { PrismaClient, UserStatus } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  // 1. Seed Roles
  const roleDefs = [
    { name: 'SUPER_ADMIN', description: 'Full platform access' },
    { name: 'ADMIN', description: 'Administrative access' },
    { name: 'STAFF', description: 'Staff handling assigned enquiries' },
    { name: 'CUSTOMER', description: 'Registered client account' },
  ];

  const roles: Record<string, number> = {};
  for (const r of roleDefs) {
    const record = await prisma.role.upsert({
      where: { name: r.name },
      update: { description: r.description },
      create: r,
    });
    roles[r.name] = record.id;
  }

  // 2. Seed Permissions
  const permCodes = [
    'admin.dashboard.view',
    'customers.manage',
    'services.manage',
    'enquiries.manage',
    'enquiries.assign',
    'documents.manage',
    'consultations.manage',
    'staff.manage',
    'cms.manage',
    'audit.view',
    'settings.manage',
  ];

  for (const code of permCodes) {
    const perm = await prisma.permission.upsert({
      where: { code },
      update: {},
      create: { code, description: code },
    });
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.SUPER_ADMIN, permissionId: perm.id } },
      update: {},
      create: { roleId: roles.SUPER_ADMIN, permissionId: perm.id },
    });
    await prisma.rolePermission.upsert({
      where: { roleId_permissionId: { roleId: roles.ADMIN, permissionId: perm.id } },
      update: {},
      create: { roleId: roles.ADMIN, permissionId: perm.id },
    });
  }

  // 3. Seed Default Super Admin (hashed password via bcrypt, no plaintext)
  const adminPassword = process.env.SEED_ADMIN_PASSWORD || 'Admin@Anugrah2026!';
  const adminHash = await bcrypt.hash(adminPassword, 12);

  await prisma.user.upsert({
    where: { email: 'anugrah0369@gmail.com' },
    update: {},
    create: {
      name: 'Mayur Patel',
      email: 'anugrah0369@gmail.com',
      phone: '8000687342',
      passwordHash: adminHash,
      status: UserStatus.ACTIVE,
      emailVerifiedAt: new Date(),
      roleId: roles.SUPER_ADMIN,
    },
  });

  // 4. Seed Service Categories & 8 Services
  const catTax = await prisma.serviceCategory.upsert({
    where: { slug: 'taxation' },
    update: {},
    create: { slug: 'taxation', name: 'Taxation Services', sortOrder: 1 },
  });
  const catReg = await prisma.serviceCategory.upsert({
    where: { slug: 'registration' },
    update: {},
    create: { slug: 'registration', name: 'Business Registrations', sortOrder: 2 },
  });
  const catComp = await prisma.serviceCategory.upsert({
    where: { slug: 'compliance' },
    update: {},
    create: { slug: 'compliance', name: 'Accounting & Compliance', sortOrder: 3 },
  });

  const services = [
    {
      slug: 'accounting-and-bookkeeping',
      categoryId: catComp.id,
      name: 'Accounting & Bookkeeping',
      shortDescription: 'Accurate day-to-day bookkeeping, ledger reconciliation, and financial statements for businesses.',
      overview: 'Structured accounting and financial reporting tailored to sole proprietorships, partnerships, LLPs, and private limited companies.',
      benefits: ['Accurate financial statements', 'Timely ledger reconciliation', 'Audit-ready books of accounts'],
      eligibility: ['Individuals & Freelancers', 'Proprietorships & Partnerships', 'LLPs & Private Limited Companies'],
      requiredDocuments: ['Bank Statements', 'Sales & Purchase Invoices', 'Expense Vouchers'],
      processSteps: ['Requirement Assessment', 'Document Collection', 'Bookkeeping & Reconciliation', 'Monthly/Quarterly Reporting'],
      faqs: [{ q: 'Which accounting software do you support?', a: 'We work with Tally, QuickBooks, Zoho Books, Busy, and structured Excel ledgers.' }],
      icon: 'Calculator',
      isPopular: true,
      sortOrder: 1,
    },
    {
      slug: 'income-tax-return-filing',
      categoryId: catTax.id,
      name: 'Income Tax Return Filing',
      shortDescription: 'Accurate and timely ITR filing for salaried individuals, professionals, and businesses.',
      overview: 'Comprehensive income computation, deduction review, and compliant Income Tax Return filing.',
      benefits: ['Accurate tax computation', 'Deduction review under applicable sections', 'Guided documentation support'],
      eligibility: ['Salaried Individuals', 'Business Owners & Professionals', 'Partnership Firms & Companies'],
      requiredDocuments: ['PAN Card', 'Aadhaar Card', 'Form 16 / Income Statements', 'Bank Statements', 'Investment Proofs'],
      processSteps: ['Document Review', 'Income & Deduction Computation', 'Draft Verification', 'ITR Filing & Acknowledgement'],
      faqs: [{ q: 'Do you assist with both individual and business ITRs?', a: 'Yes, we handle individual, business, firm, and corporate ITR filings.' }],
      icon: 'FileText',
      isPopular: true,
      sortOrder: 2,
    },
    {
      slug: 'gst-registration',
      categoryId: catReg.id,
      name: 'GST Registration',
      shortDescription: 'End-to-end assistance for new Goods & Services Tax registration across India.',
      overview: 'Complete preparation, verification, and filing of GST registration applications for eligible businesses.',
      benefits: ['Smooth application filing', 'Document verification before submission', 'Dedicated follow-up until GSTIN allotment'],
      eligibility: ['New Businesses & Startups', 'Traders, Manufacturers & Service Providers', 'E-commerce Sellers'],
      requiredDocuments: ['PAN Card', 'Aadhaar Card', 'Business Address Proof / Rent Agreement', 'Bank Account Proof', 'Passport Photo'],
      processSteps: ['Eligibility Check', 'Document Verification', 'Application Filing', 'GSTIN Certificate Delivery'],
      faqs: [{ q: 'Is rent agreement required for rented premises?', a: 'Yes, a valid rent agreement along with NOC and utility bill is typically required.' }],
      icon: 'BadgeCheck',
      isPopular: false,
      sortOrder: 3,
    },
    {
      slug: 'gst-return-filing',
      categoryId: catTax.id,
      name: 'GST Return Filing',
      shortDescription: 'Monthly, quarterly, and annual GSTR-1, GSTR-3B, and ITC reconciliation services.',
      overview: 'Timely preparation and filing of GST returns with invoice matching and input tax credit review.',
      benefits: ['Consistent return filing', 'Input Tax Credit reconciliation', 'Reduced compliance errors'],
      eligibility: ['All GST-registered taxpayers', 'Composition scheme dealers (CMP-08)'],
      requiredDocuments: ['Sales Register / B2B & B2C Invoices', 'Purchase Register', 'GSTR-2B Reconciliation Data'],
      processSteps: ['Invoice Data Collection', 'ITC Reconciliation', 'Tax Liability Review', 'Return Filing & ARN Sharing'],
      faqs: [{ q: 'Do you handle both monthly and quarterly QRMP returns?', a: 'Yes, we support monthly, quarterly, and annual GST filings.' }],
      icon: 'Receipt',
      isPopular: false,
      sortOrder: 4,
    },
    {
      slug: 'cma-data-preparation',
      categoryId: catComp.id,
      name: 'CMA Data Preparation',
      shortDescription: 'Credit Monitoring Arrangement (CMA) reports and financial projections for bank loans.',
      overview: 'Structured CMA reports, ratio analysis, and working capital projections prepared for bank financing.',
      benefits: ['Bank-ready financial projections', 'Clear working capital & ratio analysis', 'Faster loan documentation readiness'],
      eligibility: ['Businesses applying for term loans or working capital', 'Existing borrowers seeking limit enhancement'],
      requiredDocuments: ['Past 3 Years ITR & Financials', 'Existing Loan Statements', 'Projected Sales & Expansion Plan'],
      processSteps: ['Financial Data Gathering', 'Projection Modeling', 'Ratio & Working Capital Analysis', 'Final CMA Report Delivery'],
      faqs: [{ q: 'What documents are needed for CMA preparation?', a: 'Typically past 2–3 years of ITRs/financials, current loan statements, and proposed loan details.' }],
      icon: 'TrendingUp',
      isPopular: false,
      sortOrder: 5,
    },
    {
      slug: 'fssai-registration-and-licensing',
      categoryId: catReg.id,
      name: 'FSSAI Registration & Licensing',
      shortDescription: 'Basic, State, and Central FSSAI food licence registration for food businesses.',
      overview: 'Guided FSSAI registration and licensing based on turnover and business category.',
      benefits: ['Correct licence tier selection', 'Complete documentation assistance', 'Application tracking until approval'],
      eligibility: ['Restaurants & Cloud Kitchens', 'Food Manufacturers & Packers', 'Food Retailers & Distributors'],
      requiredDocuments: ['PAN & Aadhaar', 'Business Address Proof / Rent Agreement', 'Food Category Details', 'Passport Photo'],
      processSteps: ['Turnover & Category Assessment', 'Document Preparation', 'FoSCoS Filing', 'Licence Issuance'],
      faqs: [{ q: 'How is Basic, State, or Central FSSAI determined?', a: 'It depends on your annual turnover and nature/scale of food operations.' }],
      icon: 'Utensils',
      isPopular: false,
      sortOrder: 6,
    },
    {
      slug: 'msme-registration',
      categoryId: catReg.id,
      name: 'MSME / Udyam Registration',
      shortDescription: 'Official Udyam registration for Micro, Small, and Medium Enterprises.',
      overview: 'Seamless MSME Udyam registration to help eligible businesses access government schemes and banking benefits.',
      benefits: ['Official Udyam Certificate', 'Accurate NIC code classification', 'Quick digital processing'],
      eligibility: ['Micro, Small & Medium Manufacturing Enterprises', 'Service Enterprises & Traders'],
      requiredDocuments: ['Aadhaar Number', 'PAN Number', 'Business & Bank Account Details'],
      processSteps: ['Details Verification', 'NIC Code Selection', 'Udyam Portal Submission', 'Certificate Delivery'],
      faqs: [{ q: 'Is Udyam registration paperless?', a: 'Yes, it is completed digitally based on Aadhaar, PAN, and enterprise details.' }],
      icon: 'Factory',
      isPopular: false,
      sortOrder: 7,
    },
    {
      slug: 'business-and-statutory-compliance',
      categoryId: catComp.id,
      name: 'Business & Statutory Compliance',
      shortDescription: 'Ongoing tax planning, advisory, and statutory compliance support for growing enterprises.',
      overview: 'Proactive tax planning and compliance coordination to keep your business structured and compliant.',
      benefits: ['Structured tax-saving review', 'Ongoing advisory support', 'Reduced compliance surprises'],
      eligibility: ['Individuals & HUF', 'Startups & Growing SMEs'],
      requiredDocuments: ['Income Overview', 'Existing Investment Details', 'Previous Tax Filings'],
      processSteps: ['Consultation Booking', 'Financial Review', 'Compliance & Tax Strategy', 'Ongoing Support'],
      faqs: [{ q: 'Can I book a consultation before starting?', a: 'Yes, you can request a consultation directly from our website or client dashboard.' }],
      icon: 'ShieldCheck',
      isPopular: false,
      sortOrder: 8,
    },
  ];

  for (const s of services) {
    await prisma.service.upsert({
      where: { slug: s.slug },
      update: s,
      create: s,
    });
  }

  // 5. Seed Document Categories
  const docCats = [
    { name: 'Identity Proof', description: 'PAN Card, Aadhaar Card, Passport' },
    { name: 'Address Proof', description: 'Utility bills, Rent agreement, Bank statements' },
    { name: 'Registration Certificates', description: 'GST, MSME, FSSAI certificates' },
    { name: 'Financial Documents', description: 'ITR, Balance sheets, P&L statements' },
    { name: 'Bank Documents', description: 'Bank statements, Cancelled cheques' },
    { name: 'Other Documents', description: 'Supporting files' },
  ];
  for (const dc of docCats) {
    await prisma.documentCategory.upsert({
      where: { name: dc.name },
      update: dc,
      create: dc,
    });
  }

  // 6. Seed Genuine Website Settings
  const settings = [
    { key: 'company_name', value: 'Anugrah Accounting Service', group: 'company' },
    { key: 'contact_person', value: 'Mayur Patel', group: 'company' },
    { key: 'phone', value: '+91 80006 87342', group: 'contact' },
    { key: 'whatsapp_number', value: '918000687342', group: 'contact' },
    { key: 'email', value: 'anugrah0369@gmail.com', group: 'contact' },
    { key: 'address', value: 'Opp. Tirupati Petroleum, Anand Sojitra Road, Karamsad, Gujarat - 388325', group: 'contact' },
    { key: 'office_hours', value: 'Mon - Sat: 10:00 AM - 6:00 PM', group: 'contact' },
  ];
  for (const st of settings) {
    await prisma.websiteSetting.upsert({
      where: { key: st.key },
      update: { value: st.value, group: st.group },
      create: st,
    });
  }

  console.log('Prisma seed completed successfully.');
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
