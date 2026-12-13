-- PostgreSQL Schema for Anugrah Accounting Service
-- Converted from MySQL (anugrah_accounting)

-- Trigger function for updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 1. Users
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    phone VARCHAR(20) NOT NULL,
    company_name VARCHAR(255),
    gstin VARCHAR(15),
    is_active BOOLEAN DEFAULT TRUE,
    password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_users_gstin ON users(gstin);

-- 2. Admin Users
CREATE TABLE IF NOT EXISTS admin_users (
    id SERIAL PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    phone VARCHAR(20),
    role VARCHAR(20) DEFAULT 'Staff',
    is_active BOOLEAN DEFAULT TRUE,
    last_login TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 3. Accounting Services
CREATE TABLE IF NOT EXISTS accounting_services (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    company_name VARCHAR(255),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    service_type VARCHAR(100) NOT NULL,
    period_from DATE,
    period_to DATE,
    frequency VARCHAR(50),
    business_type VARCHAR(100),
    number_of_transactions INTEGER,
    software_used VARCHAR(100),
    payment_status VARCHAR(50) DEFAULT 'Pending',
    documents TEXT,
    notes TEXT,
    urgency VARCHAR(20) DEFAULT 'Normal',
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_acc_user_id ON accounting_services(user_id);
CREATE INDEX IF NOT EXISTS idx_acc_status ON accounting_services(status);

-- 4. Income Tax Returns
CREATE TABLE IF NOT EXISTS income_tax_returns (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    assessment_year VARCHAR(10) NOT NULL,
    financial_year VARCHAR(10) NOT NULL,
    pan_number VARCHAR(10) NOT NULL,
    aadhaar_number VARCHAR(12) NOT NULL,
    return_type VARCHAR(50) NOT NULL,
    salary_income NUMERIC(15,2) DEFAULT 0.00,
    business_income NUMERIC(15,2) DEFAULT 0.00,
    capital_gains NUMERIC(15,2) DEFAULT 0.00,
    other_income NUMERIC(15,2) DEFAULT 0.00,
    total_income NUMERIC(15,2) DEFAULT 0.00,
    section_80c NUMERIC(15,2) DEFAULT 0.00,
    section_80d NUMERIC(15,2) DEFAULT 0.00,
    home_loan_interest NUMERIC(15,2) DEFAULT 0.00,
    other_deductions NUMERIC(15,2) DEFAULT 0.00,
    total_deductions NUMERIC(15,2) DEFAULT 0.00,
    tax_payable NUMERIC(15,2) DEFAULT 0.00,
    tds_deducted NUMERIC(15,2) DEFAULT 0.00,
    advance_tax NUMERIC(15,2) DEFAULT 0.00,
    self_assessment_tax NUMERIC(15,2) DEFAULT 0.00,
    tax_paid NUMERIC(15,2) DEFAULT 0.00,
    bank_name VARCHAR(255),
    account_number VARCHAR(50),
    ifsc_code VARCHAR(11),
    bank_statement_path VARCHAR(500),
    notes TEXT,
    status VARCHAR(50) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_itr UNIQUE (pan_number, assessment_year, financial_year)
);
CREATE INDEX IF NOT EXISTS idx_itr_user ON income_tax_returns(user_id);
CREATE INDEX IF NOT EXISTS idx_itr_pan ON income_tax_returns(pan_number);

-- 5. GST Registrations
CREATE TABLE IF NOT EXISTS gst_registrations (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255) NOT NULL,
    business_type VARCHAR(100),
    pan_number VARCHAR(10) NOT NULL,
    business_address TEXT,
    state VARCHAR(100),
    pincode VARCHAR(10),
    business_activity TEXT,
    estimated_turnover NUMERIC(15,2),
    gstin VARCHAR(15),
    registration_date DATE,
    certificate_path VARCHAR(255),
    documents TEXT,
    notes TEXT,
    registration_urgency VARCHAR(20) DEFAULT 'Standard',
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_gst_reg_user ON gst_registrations(user_id);
CREATE INDEX IF NOT EXISTS idx_gst_reg_status ON gst_registrations(status);

-- 6. GST Returns
CREATE TABLE IF NOT EXISTS gst_returns (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    gstin VARCHAR(15) NOT NULL,
    return_type VARCHAR(20) NOT NULL,
    return_period VARCHAR(20) NOT NULL,
    financial_year VARCHAR(10) NOT NULL,
    filing_date DATE,
    total_sales NUMERIC(15,2),
    total_purchases NUMERIC(15,2),
    exempt_sales NUMERIC(15,2) DEFAULT 0.00,
    zero_rated_sales NUMERIC(15,2) DEFAULT 0.00,
    output_tax NUMERIC(15,2),
    input_tax_credit NUMERIC(15,2),
    tax_payable NUMERIC(15,2),
    tax_paid NUMERIC(15,2),
    interest_amount NUMERIC(15,2) DEFAULT 0.00,
    late_fee NUMERIC(15,2) DEFAULT 0.00,
    arn_number VARCHAR(50),
    documents TEXT,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_gst_ret_user ON gst_returns(user_id);
CREATE INDEX IF NOT EXISTS idx_gst_ret_status ON gst_returns(status);

-- 7. FSSAI Licences
CREATE TABLE IF NOT EXISTS fssai_licences (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255) NOT NULL,
    pan_number VARCHAR(10),
    business_type VARCHAR(100),
    licence_type VARCHAR(50),
    food_category VARCHAR(255),
    business_address TEXT,
    state VARCHAR(100),
    pincode VARCHAR(10),
    fssai_number VARCHAR(20),
    licence_issue_date DATE,
    licence_expiry_date DATE,
    annual_turnover NUMERIC(15,2),
    number_of_employees INTEGER,
    water_source VARCHAR(100),
    waste_disposal VARCHAR(100),
    certificate_path VARCHAR(255),
    documents TEXT,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_fssai_user ON fssai_licences(user_id);
CREATE INDEX IF NOT EXISTS idx_fssai_status ON fssai_licences(status);

CREATE OR REPLACE FUNCTION auto_determine_licence_type_fn()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.annual_turnover IS NOT NULL THEN
        IF NEW.annual_turnover < 1200000 THEN
            NEW.licence_type = COALESCE(NEW.licence_type, 'Basic');
        ELSIF NEW.annual_turnover >= 1200000 AND NEW.annual_turnover <= 20000000 THEN
            NEW.licence_type = COALESCE(NEW.licence_type, 'State');
        ELSE
            NEW.licence_type = COALESCE(NEW.licence_type, 'Central');
        END IF;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS auto_determine_licence_type ON fssai_licences;
CREATE TRIGGER auto_determine_licence_type
BEFORE INSERT ON fssai_licences
FOR EACH ROW EXECUTE FUNCTION auto_determine_licence_type_fn();

-- 8. MSME Registrations
CREATE TABLE IF NOT EXISTS msme_registrations (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255) NOT NULL,
    trade_name VARCHAR(255),
    business_type VARCHAR(100),
    pan_number VARCHAR(10) NOT NULL,
    aadhaar_number VARCHAR(12),
    business_address TEXT,
    state VARCHAR(100),
    pincode VARCHAR(10),
    investment_amount NUMERIC(15,2),
    annual_turnover NUMERIC(15,2),
    number_of_employees INTEGER,
    udyam_number VARCHAR(50),
    registration_date DATE,
    certificate_path VARCHAR(255),
    passport_photo VARCHAR(255),
    documents TEXT,
    notes TEXT,
    detailed_info_requested BOOLEAN DEFAULT FALSE,
    info_request_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_msme_user ON msme_registrations(user_id);

-- 9. CMA Data
CREATE TABLE IF NOT EXISTS cma_data (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    business_name VARCHAR(255) NOT NULL,
    pan_number VARCHAR(10) NOT NULL,
    financial_year VARCHAR(10) NOT NULL,
    loan_amount NUMERIC(15,2),
    loan_purpose VARCHAR(255),
    bank_name VARCHAR(255),
    projected_sales NUMERIC(15,2),
    projected_profit NUMERIC(15,2),
    current_assets NUMERIC(15,2),
    current_liabilities NUMERIC(15,2),
    fixed_assets NUMERIC(15,2),
    working_capital NUMERIC(15,2),
    debt_equity_ratio NUMERIC(10,4),
    report_path VARCHAR(255),
    documents TEXT,
    notes TEXT,
    itr_year1_file VARCHAR(255),
    itr_year2_file VARCHAR(255),
    itr_year3_file VARCHAR(255),
    loan_statement_file VARCHAR(255),
    request_type VARCHAR(50) DEFAULT 'document_submission',
    detail_request_sent BOOLEAN DEFAULT FALSE,
    detail_request_date TIMESTAMP,
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_cma_user ON cma_data(user_id);

-- 10. Tax Planning
CREATE TABLE IF NOT EXISTS tax_planning (
    id SERIAL PRIMARY KEY,
    user_name VARCHAR(255),
    user_email VARCHAR(255),
    user_phone VARCHAR(20),
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    financial_year VARCHAR(10) NOT NULL,
    assessment_year VARCHAR(10) NOT NULL,
    consultation_date DATE,
    income_sources TEXT,
    existing_investments TEXT,
    recommended_investments TEXT,
    estimated_tax_liability NUMERIC(15,2),
    potential_tax_saving NUMERIC(15,2),
    strategies_suggested TEXT,
    documents TEXT,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    submitted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_tp_user ON tax_planning(user_id);

-- 11. Contact Messages
CREATE TABLE IF NOT EXISTS contact_messages (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(150) NOT NULL,
    phone VARCHAR(20),
    subject VARCHAR(255),
    service_interest VARCHAR(255),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'New',
    priority VARCHAR(20) DEFAULT 'Normal',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    admin_notes TEXT,
    response_sent BOOLEAN DEFAULT FALSE,
    responded_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 12. Feedback
CREATE TABLE IF NOT EXISTS feedback (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    service_used VARCHAR(255),
    rating SMALLINT NOT NULL CHECK (rating BETWEEN 1 AND 5),
    feedback_text TEXT NOT NULL,
    is_published BOOLEAN DEFAULT FALSE,
    admin_response TEXT,
    responded_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    responded_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 13. Documents & Categories
CREATE TABLE IF NOT EXISTS document_categories (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    icon VARCHAR(50),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS documents (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_type VARCHAR(100),
    service_id INTEGER,
    document_type VARCHAR(100) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    file_path VARCHAR(500) NOT NULL,
    file_size BIGINT,
    file_extension VARCHAR(10),
    uploaded_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    description TEXT,
    status VARCHAR(20) DEFAULT 'Active',
    verified BOOLEAN DEFAULT FALSE,
    verified_by INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    verified_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 14. Activity & Service Activity Logs
CREATE TABLE IF NOT EXISTS activity_log (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    user_email VARCHAR(255),
    admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    action VARCHAR(255) NOT NULL,
    entity_type VARCHAR(100),
    entity_id INTEGER,
    description TEXT,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS service_activity_log (
    id SERIAL PRIMARY KEY,
    service_id INTEGER NOT NULL,
    service_type VARCHAR(50) NOT NULL,
    admin_id INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    action VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 15. Notifications & Preferences
CREATE TABLE IF NOT EXISTS admin_notifications (
    id SERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',
    action_url VARCHAR(500),
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS user_notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    type VARCHAR(50) DEFAULT 'info',
    action_url VARCHAR(500),
    is_read BOOLEAN DEFAULT FALSE,
    read_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notification_preferences (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
    email_enabled BOOLEAN DEFAULT TRUE,
    sms_enabled BOOLEAN DEFAULT TRUE,
    whatsapp_enabled BOOLEAN DEFAULT TRUE,
    status_updates BOOLEAN DEFAULT TRUE,
    expiry_reminders BOOLEAN DEFAULT TRUE,
    deadline_reminders BOOLEAN DEFAULT TRUE,
    promotional BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS scheduled_notifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(20) NOT NULL CHECK (type IN ('email','sms','whatsapp','all')),
    notification_type VARCHAR(100) NOT NULL,
    subject VARCHAR(500),
    message TEXT NOT NULL,
    scheduled_for TIMESTAMP NOT NULL,
    status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending','sent','failed','cancelled')),
    sent_at TIMESTAMP,
    error_message TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 16. OTP Verifications
CREATE TABLE IF NOT EXISTS otp_verifications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    phone VARCHAR(20) NOT NULL,
    email VARCHAR(150),
    otp VARCHAR(6) NOT NULL,
    otp_type VARCHAR(50) NOT NULL,
    is_verified BOOLEAN DEFAULT FALSE,
    attempt_count INTEGER DEFAULT 0,
    expires_at TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    verified_at TIMESTAMP
);

-- 17. Messaging & Bulk Communication
CREATE TABLE IF NOT EXISTS bulk_emails (
    id SERIAL PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    recipient_type VARCHAR(50) NOT NULL,
    recipient_count INTEGER NOT NULL,
    sent_by INTEGER NOT NULL REFERENCES admin_users(id),
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS bulk_messages (
    id SERIAL PRIMARY KEY,
    subject VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    recipient_type VARCHAR(50) NOT NULL,
    send_via VARCHAR(50) NOT NULL,
    email_count INTEGER DEFAULT 0,
    whatsapp_count INTEGER DEFAULT 0,
    sent_by INTEGER NOT NULL REFERENCES admin_users(id),
    sent_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS whatsapp_messages (
    id SERIAL PRIMARY KEY,
    admin_id INTEGER NOT NULL REFERENCES admin_users(id),
    recipient_phone VARCHAR(20) NOT NULL,
    recipient_name VARCHAR(255),
    message TEXT NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    message_id VARCHAR(100),
    error_message TEXT,
    sent_at TIMESTAMP,
    delivered_at TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 18. Service Applications (generic tracking)
CREATE TABLE IF NOT EXISTS service_applications (
    id SERIAL PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    service_type VARCHAR(50) NOT NULL,
    application_number VARCHAR(50),
    form_data TEXT,
    amount NUMERIC(15,2),
    payment_status VARCHAR(50) DEFAULT 'Pending',
    documents TEXT,
    notes TEXT,
    status VARCHAR(20) DEFAULT 'Pending',
    assigned_to INTEGER REFERENCES admin_users(id) ON DELETE SET NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- 19. App Settings (for admin settings page)
CREATE TABLE IF NOT EXISTS app_settings (
    key VARCHAR(100) PRIMARY KEY,
    value TEXT,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- View: fssai_applications_view
CREATE OR REPLACE VIEW fssai_applications_view AS
SELECT
    fl.id, fl.user_name, fl.user_email, fl.user_phone, fl.business_name,
    fl.pan_number, fl.business_type, fl.licence_type, fl.food_category,
    fl.state, fl.pincode, fl.annual_turnover, fl.status, fl.created_at,
    fl.submitted_at, u.name AS registered_user_name, u.email AS registered_user_email
FROM fssai_licences fl
LEFT JOIN users u ON fl.user_id = u.id
ORDER BY fl.created_at DESC;

-- Seed default data (idempotent)
INSERT INTO admin_users (id, username, password_hash, full_name, email, phone, role, is_active)
VALUES
    (1, 'admin', '$2a$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewY5GyYzpLaEmW06', 'System Administrator', 'anugrah0369@gmail.com', '8000687342', 'Super Admin', TRUE),
    (2, 'staff', '$2a$12$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', 'Staff Member', 'staff@anugrah.com', '9876543210', 'Staff', TRUE)
ON CONFLICT (username) DO NOTHING;

-- Note: For easy initial login, admin/admin123 and staff/12345 are also supported via seed or update.
-- Let's ensure admin/admin123 works if freshly seeded:
UPDATE admin_users SET password_hash = 'admin123' WHERE id = 1 AND password_hash LIKE '$2a$12$LQv3%';
UPDATE admin_users SET password_hash = '12345' WHERE id = 2 AND password_hash LIKE '$2a$12$92IX%';

INSERT INTO document_categories (id, name, description, icon, is_active)
VALUES
    (1, 'Identity Proof', 'PAN Card, Aadhaar, Passport, etc.', 'id-card', TRUE),
    (2, 'Address Proof', 'Utility bills, Bank statements, etc.', 'home', TRUE),
    (3, 'Registration Certificates', 'GST, MSME, FSSAI certificates', 'certificate', TRUE),
    (4, 'Financial Documents', 'ITR, Balance sheets, P&L statements', 'file-invoice', TRUE),
    (5, 'Bank Documents', 'Bank statements, Cheques', 'university', TRUE),
    (6, 'Other Documents', 'Miscellaneous documents', 'folder', TRUE)
ON CONFLICT (name) DO NOTHING;

INSERT INTO users (id, name, email, phone, is_active, password)
VALUES
    (1, 'meet', 'kavyamodi889@gmail.com', '8200849299', TRUE, 'e10adc3949ba59abbe56e057f20f883e'),
    (2, 'priyani patel', 'kavyamodi746@gmail.com', '7041116223', TRUE, 'a35cc7f023832e4ff11f63fec092fe06')
ON CONFLICT (email) DO NOTHING;

INSERT INTO feedback (id, user_id, service_used, rating, feedback_text, is_published, admin_response)
VALUES
    (1, 2, 'GST Returns', 5, 'Very reliable and prompt GST filing service. Highly recommended!', TRUE, NULL),
    (2, 1, 'MSME Registration', 4, 'Nice work and very friendly team. Smooth registration process.', TRUE, NULL),
    (3, 2, 'Accounting', 5, 'Excellent service! They helped me file my ITR on time and saved me a lot of tax. Very professional and knowledgeable team.', TRUE, 'Thank you so much for your wonderful feedback!')
ON CONFLICT DO NOTHING;

-- Sync sequences
SELECT setval('admin_users_id_seq', COALESCE((SELECT MAX(id) FROM admin_users), 1));
SELECT setval('document_categories_id_seq', COALESCE((SELECT MAX(id) FROM document_categories), 1));
SELECT setval('users_id_seq', COALESCE((SELECT MAX(id) FROM users), 1));
SELECT setval('feedback_id_seq', COALESCE((SELECT MAX(id) FROM feedback), 1));
