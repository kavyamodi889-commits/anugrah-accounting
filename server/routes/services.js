const express = require('express');
const pool = require('../db/pool');
const { requireUserAuth } = require('../middleware/auth');
const { upload } = require('../utils/upload');
const { logActivity, createAdminNotification, createUserNotification } = require('../utils/helpers');

const router = express.Router();

const setFolder = (folder) => (req, _res, next) => {
  req.uploadFolder = folder;
  next();
};

async function getUserDetails(userId) {
  const r = await pool.query('SELECT id, name, email, phone, company_name FROM users WHERE id = $1', [userId]);
  return r.rows[0] || {};
}

// 1. Accounting Services
router.post('/accounting', requireUserAuth, async (req, res) => {
  try {
    const u = await getUserDetails(req.user.id);
    const {
      service_type, period_from, period_to, frequency,
      business_type, number_of_transactions, software_used,
      company_name, urgency, notes,
    } = req.body;

    if (!service_type) {
      return res.status(400).json({ error: 'Service type is required' });
    }

    const r = await pool.query(
      `INSERT INTO accounting_services
       (user_name, user_email, user_phone, company_name, user_id, service_type, period_from, period_to,
        frequency, business_type, number_of_transactions, software_used, urgency, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        u.name, u.email, u.phone, company_name || u.company_name || null, req.user.id,
        service_type, period_from || null, period_to || null, frequency || null,
        business_type || null, number_of_transactions ? Number(number_of_transactions) : null,
        software_used || null, urgency || 'Normal', notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      userEmail: u.email,
      action: 'ACCOUNTING_SERVICE',
      entityType: 'accounting_services',
      entityId: row.id,
      description: `Accounting service (${service_type}) requested`,
    });
    await createAdminNotification({
      title: 'New Accounting Service Request',
      message: `${u.name} requested ${service_type}.`,
      type: 'form_submission',
      actionUrl: '/admin/accounting',
      userId: req.user.id,
    });
    await createUserNotification({
      userId: req.user.id,
      title: 'Accounting Service Submitted',
      message: `Your ${service_type} request (#${row.id}) has been received.`,
      type: 'success',
    });

    res.status(201).json({ application: row, message: 'Accounting service request submitted successfully!' });
  } catch (err) {
    console.error('Accounting service error:', err);
    res.status(500).json({ error: 'Failed to submit accounting service request' });
  }
});

// 2. Income Tax Return
router.post('/income-tax', requireUserAuth, setFolder('bank_statements'), upload.single('bank_statement'), async (req, res) => {
  try {
    const b = req.body;
    if (!b.assessment_year || !b.financial_year || !b.pan_number || !b.aadhaar_number || !b.return_type) {
      return res.status(400).json({ error: 'Assessment year, financial year, PAN, Aadhaar, and return type are required' });
    }

    const num = (v) => (v ? Number(v) : 0);
    const salary = num(b.salary_income);
    const business = num(b.business_income);
    const capital = num(b.capital_gains);
    const other = num(b.other_income);
    const totalIncome = b.total_income ? num(b.total_income) : salary + business + capital + other;

    const s80c = num(b.section_80c);
    const s80d = num(b.section_80d);
    const homeLoan = num(b.home_loan_interest);
    const otherDed = num(b.other_deductions);
    const totalDed = b.total_deductions ? num(b.total_deductions) : s80c + s80d + homeLoan + otherDed;

    const tds = num(b.tds_deducted);
    const adv = num(b.advance_tax);
    const selfTax = num(b.self_assessment_tax);
    const taxPaid = b.tax_paid ? num(b.tax_paid) : tds + adv + selfTax;

    const bankPath = req.file ? `/uploads/bank_statements/${req.file.filename}` : null;

    const r = await pool.query(
      `INSERT INTO income_tax_returns
       (user_id, assessment_year, financial_year, pan_number, aadhaar_number, return_type,
        salary_income, business_income, capital_gains, other_income, total_income,
        section_80c, section_80d, home_loan_interest, other_deductions, total_deductions,
        tax_payable, tds_deducted, advance_tax, self_assessment_tax, tax_paid,
        bank_name, account_number, ifsc_code, bank_statement_path, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25,$26)
       RETURNING *`,
      [
        req.user.id, b.assessment_year, b.financial_year, b.pan_number.toUpperCase(), b.aadhaar_number, b.return_type,
        salary, business, capital, other, totalIncome,
        s80c, s80d, homeLoan, otherDed, totalDed,
        num(b.tax_payable), tds, adv, selfTax, taxPaid,
        b.bank_name || null, b.account_number || null, b.ifsc_code ? b.ifsc_code.toUpperCase() : null,
        bankPath, b.notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      action: 'ITR_SUBMISSION',
      entityType: 'income_tax_returns',
      entityId: row.id,
      description: `Income Tax Return submitted for AY ${b.assessment_year}`,
    });
    await createAdminNotification({
      title: 'New Income Tax Return',
      message: `${req.user.name} submitted ITR for PAN ${b.pan_number.toUpperCase()} (AY ${b.assessment_year}).`,
      type: 'form_submission',
      actionUrl: '/admin/income-tax',
      userId: req.user.id,
    });
    await createUserNotification({
      userId: req.user.id,
      title: 'ITR Application Submitted',
      message: `Your ITR for AY ${b.assessment_year} has been submitted.`,
      type: 'success',
    });

    res.status(201).json({ application: row, message: 'Income Tax Return submitted successfully!' });
  } catch (err) {
    if (err.code === '23505') {
      return res.status(409).json({ error: 'An ITR for this PAN, Assessment Year, and Financial Year already exists.' });
    }
    console.error('ITR submit error:', err);
    res.status(500).json({ error: 'Failed to submit Income Tax Return' });
  }
});

// 3. GST Registration
router.post('/gst-registration', requireUserAuth, async (req, res) => {
  try {
    const u = await getUserDetails(req.user.id);
    const b = req.body;
    if (!b.business_name || !b.pan_number) {
      return res.status(400).json({ error: 'Business name and PAN number are required' });
    }

    const r = await pool.query(
      `INSERT INTO gst_registrations
       (user_name, user_email, user_phone, user_id, business_name, business_type, pan_number,
        business_address, state, pincode, business_activity, estimated_turnover, registration_urgency, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14)
       RETURNING *`,
      [
        u.name, u.email, u.phone, req.user.id,
        b.business_name, b.business_type || null, b.pan_number.toUpperCase(),
        b.business_address || null, b.state || null, b.pincode || null,
        b.business_activity || null, b.estimated_turnover ? Number(b.estimated_turnover) : null,
        b.registration_urgency || 'Standard', b.notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      action: 'GST_REGISTRATION',
      entityType: 'gst_registrations',
      entityId: row.id,
      description: `GST Registration applied for ${b.business_name}`,
    });
    await createAdminNotification({
      title: 'New GST Registration',
      message: `${u.name} applied for GST registration (${b.business_name}).`,
      type: 'form_submission',
      actionUrl: '/admin/gst-registration',
      userId: req.user.id,
    });

    res.status(201).json({ application: row, message: 'GST Registration application submitted successfully!' });
  } catch (err) {
    console.error('GST reg error:', err);
    res.status(500).json({ error: 'Failed to submit GST registration' });
  }
});

// 4. GST Returns
router.post('/gst-returns', requireUserAuth, async (req, res) => {
  try {
    const u = await getUserDetails(req.user.id);
    const b = req.body;
    if (!b.gstin || !b.return_type || !b.financial_year) {
      return res.status(400).json({ error: 'GSTIN, return type, and financial year are required' });
    }

    const num = (v) => (v ? Number(v) : 0);
    const r = await pool.query(
      `INSERT INTO gst_returns
       (user_name, user_email, user_phone, user_id, gstin, return_type, return_period, financial_year,
        total_sales, total_purchases, exempt_sales, zero_rated_sales, output_tax, input_tax_credit,
        tax_payable, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16)
       RETURNING *`,
      [
        u.name, u.email, u.phone, req.user.id,
        b.gstin.toUpperCase(), b.return_type, b.return_period || '', b.financial_year,
        num(b.total_sales), num(b.total_purchases), num(b.exempt_sales), num(b.zero_rated_sales),
        num(b.output_tax), num(b.input_tax_credit), num(b.tax_payable), b.notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      action: 'GST_RETURN_FILED',
      entityType: 'gst_returns',
      entityId: row.id,
      description: `GST Return (${b.return_type}) filed`,
    });
    await createAdminNotification({
      title: 'New GST Return Filing',
      message: `${u.name} submitted ${b.return_type} for GSTIN ${b.gstin.toUpperCase()}.`,
      type: 'form_submission',
      actionUrl: '/admin/gst-returns',
      userId: req.user.id,
    });

    res.status(201).json({ application: row, message: 'GST Return submitted successfully!' });
  } catch (err) {
    console.error('GST return error:', err);
    res.status(500).json({ error: 'Failed to submit GST return' });
  }
});

// 5. FSSAI Licence
router.post('/fssai', requireUserAuth, setFolder('fssai_documents'), upload.single('rent_agreement'), async (req, res) => {
  try {
    const u = await getUserDetails(req.user.id);
    const b = req.body;
    if (!b.business_name) {
      return res.status(400).json({ error: 'Business name is required' });
    }

    const docs = {};
    if (req.file) {
      docs.rent_agreement = `/uploads/fssai_documents/${req.file.filename}`;
    }

    const r = await pool.query(
      `INSERT INTO fssai_licences
       (user_name, user_email, user_phone, user_id, business_name, pan_number, business_type,
        licence_type, food_category, business_address, state, pincode, annual_turnover,
        number_of_employees, water_source, waste_disposal, documents, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18)
       RETURNING *`,
      [
        u.name, u.email, u.phone, req.user.id,
        b.business_name, b.pan_number ? b.pan_number.toUpperCase() : null, b.business_type || null,
        b.licence_type || null, b.food_category || null, b.business_address || null,
        b.state || null, b.pincode || null, b.annual_turnover ? Number(b.annual_turnover) : null,
        b.number_of_employees ? Number(b.number_of_employees) : null,
        b.water_source || null, b.waste_disposal || null,
        JSON.stringify(docs), b.notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      action: 'FSSAI_APPLICATION',
      entityType: 'fssai_licences',
      entityId: row.id,
      description: `FSSAI Licence applied for ${b.business_name}`,
    });
    await createAdminNotification({
      title: 'New FSSAI Licence Application',
      message: `${u.name} applied for FSSAI licence (${b.business_name}).`,
      type: 'form_submission',
      actionUrl: '/admin/fssai',
      userId: req.user.id,
    });

    res.status(201).json({ application: row, message: 'FSSAI Licence application submitted successfully!' });
  } catch (err) {
    console.error('FSSAI error:', err);
    res.status(500).json({ error: 'Failed to submit FSSAI application' });
  }
});

// 6. MSME Registration
router.post('/msme', requireUserAuth, setFolder('msme_photos'), upload.single('passport_photo'), async (req, res) => {
  try {
    const u = await getUserDetails(req.user.id);
    const b = req.body;
    if (!b.business_name || !b.pan_number) {
      return res.status(400).json({ error: 'Business name and PAN number are required' });
    }

    const photoPath = req.file ? `/uploads/msme_photos/${req.file.filename}` : null;

    const r = await pool.query(
      `INSERT INTO msme_registrations
       (user_name, user_email, user_phone, user_id, business_name, trade_name, business_type,
        pan_number, aadhaar_number, business_address, state, pincode, investment_amount,
        annual_turnover, number_of_employees, passport_photo, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17)
       RETURNING *`,
      [
        u.name, u.email, u.phone, req.user.id,
        b.business_name, b.trade_name || null, b.business_type || null,
        b.pan_number.toUpperCase(), b.aadhaar_number || null,
        b.business_address || null, b.state || null, b.pincode || null,
        b.investment_amount ? Number(b.investment_amount) : null,
        b.annual_turnover ? Number(b.annual_turnover) : null,
        b.number_of_employees ? Number(b.number_of_employees) : null,
        photoPath, b.notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      action: 'MSME_REGISTRATION',
      entityType: 'msme_registrations',
      entityId: row.id,
      description: `MSME Registration applied for ${b.business_name}`,
    });
    await createAdminNotification({
      title: 'New MSME Registration',
      message: `${u.name} applied for MSME/Udyam registration (${b.business_name}).`,
      type: 'form_submission',
      actionUrl: '/admin/msme',
      userId: req.user.id,
    });

    res.status(201).json({ application: row, message: 'MSME Registration application submitted successfully!' });
  } catch (err) {
    console.error('MSME error:', err);
    res.status(500).json({ error: 'Failed to submit MSME registration' });
  }
});

// 7. CMA Data
router.post(
  '/cma',
  requireUserAuth,
  setFolder('cma_documents'),
  upload.fields([
    { name: 'itr_year1_file', maxCount: 1 },
    { name: 'itr_year2_file', maxCount: 1 },
    { name: 'itr_year3_file', maxCount: 1 },
    { name: 'loan_statement_file', maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const u = await getUserDetails(req.user.id);
      const b = req.body;
      if (!b.business_name || !b.pan_number || !b.financial_year) {
        return res.status(400).json({ error: 'Business name, PAN number, and financial year are required' });
      }

      const files = req.files || {};
      const filePath = (key) =>
        files[key]?.[0] ? `/uploads/cma_documents/${files[key][0].filename}` : null;
      const optNum = (v) => (v !== undefined && v !== '' ? Number(v) : null);

      const r = await pool.query(
        `INSERT INTO cma_data
         (user_name, user_email, user_phone, user_id, business_name, pan_number, financial_year,
          loan_amount, loan_purpose, bank_name, projected_sales, projected_profit,
          current_assets, current_liabilities, fixed_assets, working_capital, debt_equity_ratio,
          itr_year1_file, itr_year2_file, itr_year3_file, loan_statement_file, request_type, notes)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23)
         RETURNING *`,
        [
          u.name, u.email, u.phone, req.user.id,
          b.business_name, b.pan_number.toUpperCase(), b.financial_year,
          optNum(b.loan_amount), b.loan_purpose || null, b.bank_name || null,
          optNum(b.projected_sales), optNum(b.projected_profit),
          optNum(b.current_assets), optNum(b.current_liabilities),
          optNum(b.fixed_assets), optNum(b.working_capital), optNum(b.debt_equity_ratio),
          filePath('itr_year1_file'), filePath('itr_year2_file'),
          filePath('itr_year3_file'), filePath('loan_statement_file'),
          b.request_type || 'document_submission', b.notes || null,
        ]
      );

      const row = r.rows[0];
      await logActivity(req, {
        userId: req.user.id,
        action: 'CMA_SUBMISSION',
        entityType: 'cma_data',
        entityId: row.id,
        description: `CMA Data submitted for ${b.business_name}`,
      });
      await createAdminNotification({
        title: 'New CMA Data Request',
        message: `${u.name} submitted CMA data request (${b.business_name}).`,
        type: 'form_submission',
        actionUrl: '/admin/cma',
        userId: req.user.id,
      });

      res.status(201).json({ application: row, message: 'CMA Data request submitted successfully!' });
    } catch (err) {
      console.error('CMA error:', err);
      res.status(500).json({ error: 'Failed to submit CMA data' });
    }
  }
);

// 8. Tax Planning
router.post('/tax-planning', requireUserAuth, async (req, res) => {
  try {
    const u = await getUserDetails(req.user.id);
    const b = req.body;
    if (!b.financial_year || !b.assessment_year) {
      return res.status(400).json({ error: 'Financial year and assessment year are required' });
    }

    const r = await pool.query(
      `INSERT INTO tax_planning
       (user_name, user_email, user_phone, user_id, financial_year, assessment_year,
        consultation_date, income_sources, existing_investments, estimated_tax_liability,
        potential_tax_saving, strategies_suggested, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       RETURNING *`,
      [
        u.name, u.email, u.phone, req.user.id,
        b.financial_year, b.assessment_year, b.consultation_date || null,
        typeof b.income_sources === 'string' ? b.income_sources : JSON.stringify(b.income_sources || []),
        typeof b.existing_investments === 'string' ? b.existing_investments : JSON.stringify(b.existing_investments || []),
        b.estimated_tax_liability ? Number(b.estimated_tax_liability) : null,
        b.potential_tax_saving ? Number(b.potential_tax_saving) : null,
        b.strategies_suggested || null,
        b.notes || null,
      ]
    );

    const row = r.rows[0];
    await logActivity(req, {
      userId: req.user.id,
      action: 'TAX_PLANNING',
      entityType: 'tax_planning',
      entityId: row.id,
      description: `Tax planning consultation requested`,
    });
    await createAdminNotification({
      title: 'New Tax Planning Consultation',
      message: `${u.name} requested tax planning for FY ${b.financial_year}.`,
      type: 'form_submission',
      actionUrl: '/admin/tax-planning',
      userId: req.user.id,
    });

    res.status(201).json({ application: row, message: 'Tax planning consultation request submitted successfully!' });
  } catch (err) {
    console.error('Tax planning error:', err);
    res.status(500).json({ error: 'Failed to submit tax planning request' });
  }
});

module.exports = router;
