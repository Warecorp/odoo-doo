-- Odoo Doo Database Schema
-- One-time import from JSON files

-- Companies
CREATE TABLE IF NOT EXISTS res_company (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    website TEXT,
    logo TEXT
);

-- Departments (hierarchical)
CREATE TABLE IF NOT EXISTS hr_department (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    complete_name TEXT,
    parent_id INTEGER REFERENCES hr_department(id),
    manager_id INTEGER REFERENCES hr_employee(id),
    total_employee INTEGER DEFAULT 0,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

-- Jobs
CREATE TABLE IF NOT EXISTS hr_job (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    department_id INTEGER REFERENCES hr_department(id),
    no_of_employee INTEGER DEFAULT 0,
    expected_employees INTEGER DEFAULT 0,
    no_of_recruitment INTEGER DEFAULT 0,
    state TEXT DEFAULT 'open',
    description TEXT,
    requirements TEXT,
    website_published INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1
);

-- Work Locations
CREATE TABLE IF NOT EXISTS hr_work_location (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    location_type TEXT,
    address_id INTEGER,
    company_id INTEGER REFERENCES res_company(id)
);

-- Employees (core table)
CREATE TABLE IF NOT EXISTS hr_employee (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    department_id INTEGER REFERENCES hr_department(id),
    job_id INTEGER REFERENCES hr_job(id),
    company_id INTEGER REFERENCES res_company(id),
    work_email TEXT,
    work_phone TEXT,
    work_location_id INTEGER REFERENCES hr_work_location(id),
    parent_id INTEGER REFERENCES hr_employee(id),
    coach_id INTEGER REFERENCES hr_employee(id),
    resource_calendar_id INTEGER,
    user_id INTEGER,
    tz TEXT DEFAULT 'UTC',
    avatar_128 TEXT,
    avatar_256 TEXT,
    avatar_512 TEXT,
    member_of_department INTEGER DEFAULT 0,
    is_flexible INTEGER DEFAULT 0,
    work_location_type TEXT,
    private_street TEXT,
    private_city TEXT,
    private_country_id INTEGER,
    emergency_contact TEXT,
    emergency_phone TEXT,
    km_home_work INTEGER,
    create_date TEXT,
    write_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_employee_active ON hr_employee(active);
CREATE INDEX IF NOT EXISTS idx_employee_department ON hr_employee(department_id);
CREATE INDEX IF NOT EXISTS idx_employee_parent ON hr_employee(parent_id);

-- Employee Public (subset)
CREATE TABLE IF NOT EXISTS hr_employee_public (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    department_id INTEGER REFERENCES hr_department(id),
    job_id INTEGER REFERENCES hr_job(id),
    work_location_id INTEGER REFERENCES hr_work_location(id),
    avatar_128 TEXT,
    work_email TEXT,
    work_phone TEXT,
    parent_id INTEGER REFERENCES hr_employee(id),
    company_id INTEGER REFERENCES res_company(id)
);

-- Contracts
CREATE TABLE IF NOT EXISTS hr_contract (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    employee_id INTEGER REFERENCES hr_employee(id),
    department_id INTEGER REFERENCES hr_department(id),
    job_id INTEGER REFERENCES hr_job(id),
    date_start TEXT,
    date_end TEXT,
    wage REAL,
    contract_wage REAL,
    state TEXT DEFAULT 'open',
    company_id INTEGER REFERENCES res_company(id),
    resource_calendar_id INTEGER,
    hr_responsible_id INTEGER REFERENCES hr_employee(id),
    currency_id INTEGER
);

CREATE INDEX IF NOT EXISTS idx_contract_employee ON hr_contract(employee_id);
CREATE INDEX IF NOT EXISTS idx_contract_state ON hr_contract(state);

-- Skill Types
CREATE TABLE IF NOT EXISTS hr_skill_type (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER,
    x_studio_description TEXT
);

-- Skills
CREATE TABLE IF NOT EXISTS hr_skill (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    skill_type_id INTEGER REFERENCES hr_skill_type(id),
    sequence INTEGER,
    color INTEGER,
    x_studio_wikipedia_url TEXT
);

-- Employee Skills (matrix)
CREATE TABLE IF NOT EXISTS hr_employee_skill (
    id INTEGER PRIMARY KEY,
    employee_id INTEGER REFERENCES hr_employee(id),
    skill_id INTEGER REFERENCES hr_skill(id),
    skill_type_id INTEGER REFERENCES hr_skill_type(id),
    skill_level_id INTEGER,
    level_progress INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_emp_skill_employee ON hr_employee_skill(employee_id);
CREATE INDEX IF NOT EXISTS idx_emp_skill_skill ON hr_employee_skill(skill_id);

-- Countries
CREATE TABLE IF NOT EXISTS res_country (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT
);

-- Country States/Provinces
CREATE TABLE IF NOT EXISTS res_country_state (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT,
    country_id INTEGER REFERENCES res_country(id)
);

CREATE INDEX IF NOT EXISTS idx_state_country ON res_country_state(country_id);

-- Partner Titles (Mr/Ms/Dr)
CREATE TABLE IF NOT EXISTS res_partner_title (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    shortcut TEXT
);

-- Partner Categories/Tags
CREATE TABLE IF NOT EXISTS res_partner_category (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    parent_id INTEGER REFERENCES res_partner_category(id),
    color INTEGER,
    active INTEGER DEFAULT 1
);

-- Contacts/Partners
CREATE TABLE IF NOT EXISTS res_partner (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT,
    email_normalized TEXT,
    phone TEXT,
    phone_sanitized TEXT,
    mobile TEXT,
    mobile_sanitized TEXT,
    is_company INTEGER DEFAULT 0,
    parent_id INTEGER REFERENCES res_partner(id),
    company_id INTEGER REFERENCES res_company(id),
    user_id INTEGER,
    country_id INTEGER REFERENCES res_country(id),
    state_id INTEGER,
    city TEXT,
    street TEXT,
    street2 TEXT,
    zip TEXT,
    website TEXT,
    image_128 TEXT,
    type TEXT DEFAULT 'contact',
    active INTEGER DEFAULT 1,
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_partner_active ON res_partner(active);
CREATE INDEX IF NOT EXISTS idx_partner_company ON res_partner(is_company);

-- Analytic Accounts (for timesheets)
CREATE TABLE IF NOT EXISTS account_analytic_account (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT,
    company_id INTEGER REFERENCES res_company(id),
    partner_id INTEGER REFERENCES res_partner(id),
    active INTEGER DEFAULT 1
);

-- Timesheets (largest table - 700K+ rows)
CREATE TABLE IF NOT EXISTS account_analytic_line (
    id INTEGER PRIMARY KEY,
    name TEXT,
    date TEXT NOT NULL,
    unit_amount REAL DEFAULT 0,
    amount REAL DEFAULT 0,
    account_id INTEGER REFERENCES account_analytic_account(id),
    project_id INTEGER REFERENCES project_project(id),
    task_id INTEGER REFERENCES project_task(id),
    employee_id INTEGER REFERENCES hr_employee(id),
    user_id INTEGER,
    partner_id INTEGER REFERENCES res_partner(id),
    company_id INTEGER REFERENCES res_company(id),
    product_uom_id INTEGER,
    timer_start TEXT,
    is_timer_running INTEGER DEFAULT 0
);

CREATE INDEX IF NOT EXISTS idx_timesheet_date ON account_analytic_line(date);
CREATE INDEX IF NOT EXISTS idx_timesheet_employee ON account_analytic_line(employee_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_project ON account_analytic_line(project_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_date_employee ON account_analytic_line(date, employee_id);
CREATE INDEX IF NOT EXISTS idx_timesheet_date_project ON account_analytic_line(date, project_id);

-- Timesheet Summary (for performance)
CREATE TABLE IF NOT EXISTS timesheet_summary (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    year INTEGER,
    month INTEGER,
    week INTEGER,
    employee_id INTEGER REFERENCES hr_employee(id),
    project_id INTEGER REFERENCES project_project(id),
    total_hours REAL DEFAULT 0,
    total_amount REAL DEFAULT 0,
    entry_count INTEGER DEFAULT 0
);

-- Projects
CREATE TABLE IF NOT EXISTS project_project (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    description TEXT,
    partner_id INTEGER REFERENCES res_partner(id),
    account_id INTEGER REFERENCES account_analytic_account(id),
    user_id INTEGER,
    company_id INTEGER REFERENCES res_company(id),
    currency_id INTEGER,
    stage_id INTEGER,
    privacy_visibility TEXT DEFAULT 'employees',
    date_start TEXT,
    date TEXT,
    allow_timesheets INTEGER DEFAULT 1,
    allow_milestones INTEGER DEFAULT 0,
    task_count INTEGER DEFAULT 0,
    open_task_count INTEGER DEFAULT 0,
    analytic_account_balance REAL DEFAULT 0,
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_project_active ON project_project(active);
CREATE INDEX IF NOT EXISTS idx_project_partner ON project_project(partner_id);

-- Project Task Types (Stages)
CREATE TABLE IF NOT EXISTS project_task_type (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    sequence INTEGER,
    fold INTEGER DEFAULT 0,
    color INTEGER
);

-- Project Tasks
CREATE TABLE IF NOT EXISTS project_task (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    project_id INTEGER REFERENCES project_project(id),
    stage_id INTEGER REFERENCES project_task_type(id),
    priority INTEGER DEFAULT 0,
    state TEXT DEFAULT 'draft',
    description TEXT,
    date_deadline TEXT,
    date_assign TEXT,
    date_last_stage_update TEXT,
    planned_hours REAL DEFAULT 0,
    effective_hours REAL DEFAULT 0,
    progress REAL DEFAULT 0,
    parent_id INTEGER REFERENCES project_task(id),
    subtask_count INTEGER DEFAULT 0,
    active INTEGER DEFAULT 1,
    create_date TEXT,
    write_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_task_project ON project_task(project_id);
CREATE INDEX IF NOT EXISTS idx_task_stage ON project_task(stage_id);
CREATE INDEX IF NOT EXISTS idx_task_state ON project_task(state);
CREATE INDEX IF NOT EXISTS idx_task_deadline ON project_task(date_deadline);

-- Project Milestones
CREATE TABLE IF NOT EXISTS project_milestone (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    project_id INTEGER REFERENCES project_project(id),
    deadline TEXT,
    is_reached INTEGER DEFAULT 0,
    reached_date TEXT
);

-- Project Tags
CREATE TABLE IF NOT EXISTS project_tags (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER
);

-- CRM Stages
CREATE TABLE IF NOT EXISTS crm_stage (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    sequence INTEGER,
    probability REAL DEFAULT 0,
    fold INTEGER DEFAULT 0
);

-- CRM Leads
CREATE TABLE IF NOT EXISTS crm_lead (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    partner_id INTEGER REFERENCES res_partner(id),
    email TEXT,
    email_normalized TEXT,
    phone TEXT,
    phone_sanitized TEXT,
    stage_id INTEGER REFERENCES crm_stage(id),
    user_id INTEGER,
    team_id INTEGER,
    company_id INTEGER REFERENCES res_company(id),
    expected_revenue REAL DEFAULT 0,
    probability REAL DEFAULT 0,
    priority INTEGER DEFAULT 0,
    type TEXT DEFAULT 'lead',
    date_deadline TEXT,
    date_last_stage_update TEXT,
    campaign_id INTEGER,
    source_id INTEGER,
    medium_id INTEGER,
    color INTEGER,
    active INTEGER DEFAULT 1,
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_crm_stage ON crm_lead(stage_id);
CREATE INDEX IF NOT EXISTS idx_crm_user ON crm_lead(user_id);
CREATE INDEX IF NOT EXISTS idx_crm_type ON crm_lead(type);
CREATE INDEX IF NOT EXISTS idx_crm_active ON crm_lead(active);

-- CRM Tags
CREATE TABLE IF NOT EXISTS crm_tag (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER
);

-- CRM Lead Tags (many-to-many)
CREATE TABLE IF NOT EXISTS crm_lead_tag_rel (
    lead_id INTEGER REFERENCES crm_lead(id),
    tag_id INTEGER REFERENCES crm_tag(id),
    PRIMARY KEY (lead_id, tag_id)
);

-- CRM Lost Reasons
CREATE TABLE IF NOT EXISTS crm_lost_reason (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    active INTEGER DEFAULT 1
);

-- Sales Orders
CREATE TABLE IF NOT EXISTS sale_order (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    partner_id INTEGER REFERENCES res_partner(id),
    user_id INTEGER,
    company_id INTEGER REFERENCES res_company(id),
    currency_id INTEGER,
    amount_untaxed REAL DEFAULT 0,
    amount_tax REAL DEFAULT 0,
    amount_total REAL DEFAULT 0,
    state TEXT DEFAULT 'draft',
    date_order TEXT,
    validity_date TEXT,
    invoice_status TEXT,
    opportunity_id INTEGER REFERENCES crm_lead(id),
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_sale_partner ON sale_order(partner_id);
CREATE INDEX IF NOT EXISTS idx_sale_state ON sale_order(state);

-- Sales Order Lines
CREATE TABLE IF NOT EXISTS sale_order_line (
    id INTEGER PRIMARY KEY,
    order_id INTEGER REFERENCES sale_order(id),
    product_id INTEGER,
    name TEXT,
    product_uom_qty REAL DEFAULT 0,
    price_unit REAL DEFAULT 0,
    discount REAL DEFAULT 0,
    price_subtotal REAL DEFAULT 0,
    state TEXT
);

CREATE INDEX IF NOT EXISTS idx_sale_line_order ON sale_order_line(order_id);

-- Sales Order Templates
CREATE TABLE IF NOT EXISTS sale_order_template (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    note TEXT,
    active INTEGER DEFAULT 1
);

-- Sales Order Template Lines
CREATE TABLE IF NOT EXISTS sale_order_template_line (
    id INTEGER PRIMARY KEY,
    sale_order_template_id INTEGER REFERENCES sale_order_template(id),
    name TEXT,
    product_id INTEGER,
    product_uom_qty REAL DEFAULT 0,
    display_type TEXT
);

-- Product Catalog
CREATE TABLE IF NOT EXISTS product_product (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    default_code TEXT,
    type TEXT DEFAULT 'consu',
    list_price REAL DEFAULT 0,
    standard_price REAL DEFAULT 0,
    categ_id INTEGER,
    uom_id INTEGER,
    active INTEGER DEFAULT 1,
    can_be_expensed INTEGER DEFAULT 0,
    description TEXT
);

CREATE INDEX IF NOT EXISTS idx_product_active ON product_product(active);
CREATE INDEX IF NOT EXISTS idx_product_expense ON product_product(can_be_expensed);

-- Expenses
CREATE TABLE IF NOT EXISTS hr_expense (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    employee_id INTEGER REFERENCES hr_employee(id),
    company_id INTEGER REFERENCES res_company(id),
    date TEXT,
    total_amount REAL DEFAULT 0,
    currency_id INTEGER,
    state TEXT DEFAULT 'draft',
    product_id INTEGER REFERENCES product_product(id),
    sheet_id INTEGER,
    description TEXT
);

CREATE INDEX IF NOT EXISTS idx_expense_employee ON hr_expense(employee_id);
CREATE INDEX IF NOT EXISTS idx_expense_date ON hr_expense(date);
CREATE INDEX IF NOT EXISTS idx_expense_product ON hr_expense(product_id);

-- Expense Sheets
CREATE TABLE IF NOT EXISTS hr_expense_sheet (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    employee_id INTEGER REFERENCES hr_employee(id),
    state TEXT DEFAULT 'draft',
    total_amount REAL DEFAULT 0
);

-- Planning Roles
CREATE TABLE IF NOT EXISTS planning_role (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER
);

-- Planning Slots (shifts/assignments)
CREATE TABLE IF NOT EXISTS planning_slot (
    id INTEGER PRIMARY KEY,
    name TEXT,
    resource_id INTEGER,
    employee_id INTEGER REFERENCES hr_employee(id),
    role_id INTEGER REFERENCES planning_role(id),
    start_datetime TEXT,
    end_datetime TEXT,
    color INTEGER,
    was_copied INTEGER DEFAULT 0,
    access_token TEXT
);

CREATE INDEX IF NOT EXISTS idx_planning_employee ON planning_slot(employee_id);
CREATE INDEX IF NOT EXISTS idx_planning_dates ON planning_slot(start_datetime, end_datetime);

-- Recruitment Stages
CREATE TABLE IF NOT EXISTS hr_recruitment_stage (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    sequence INTEGER,
    fold INTEGER DEFAULT 0,
    template_id INTEGER
);

-- Recruitment Sources
CREATE TABLE IF NOT EXISTS hr_recruitment_source (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    source_id INTEGER
);

-- Recruitment Degrees
CREATE TABLE IF NOT EXISTS hr_recruitment_degree (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    sequence INTEGER
);

-- Applicants
CREATE TABLE IF NOT EXISTS hr_applicant (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    partner_name TEXT,
    email TEXT,
    email_normalized TEXT,
    phone TEXT,
    phone_sanitized TEXT,
    job_id INTEGER REFERENCES hr_job(id),
    stage_id INTEGER REFERENCES hr_recruitment_stage(id),
    user_id INTEGER,
    company_id INTEGER REFERENCES res_company(id),
    salary_expected REAL,
    salary_proposed REAL,
    availability TEXT,
    date_last_stage_update TEXT,
    application_count INTEGER DEFAULT 0,
    priority INTEGER DEFAULT 0,
    refuse_reason_id INTEGER,
    source_id INTEGER REFERENCES hr_recruitment_source(id),
    degree_id INTEGER REFERENCES hr_recruitment_degree(id),
    active INTEGER DEFAULT 1,
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_applicant_job ON hr_applicant(job_id);
CREATE INDEX IF NOT EXISTS idx_applicant_stage ON hr_applicant(stage_id);

-- Knowledge Articles
CREATE TABLE IF NOT EXISTS knowledge_article (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    body TEXT,
    parent_id INTEGER REFERENCES knowledge_article(id),
    is_locked INTEGER DEFAULT 0,
    stage_id INTEGER,
    last_edited_by INTEGER,
    last_edited_datetime TEXT,
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_knowledge_parent ON knowledge_article(parent_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_active ON knowledge_article(active);

-- Knowledge Article Stages
CREATE TABLE IF NOT EXISTS knowledge_article_stage (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    sequence INTEGER,
    fold INTEGER DEFAULT 0
);

-- Knowledge Article Favorites
CREATE TABLE IF NOT EXISTS knowledge_article_favorite (
    id INTEGER PRIMARY KEY,
    article_id INTEGER REFERENCES knowledge_article(id),
    user_id INTEGER,
    is_favorite INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_knowledge_fav_article ON knowledge_article_favorite(article_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_fav_user ON knowledge_article_favorite(user_id);

-- Knowledge Article Members (access control)
CREATE TABLE IF NOT EXISTS knowledge_article_member (
    id INTEGER PRIMARY KEY,
    article_id INTEGER REFERENCES knowledge_article(id),
    partner_id INTEGER REFERENCES res_partner(id),
    permission TEXT DEFAULT 'read'
);

CREATE INDEX IF NOT EXISTS idx_knowledge_member_article ON knowledge_article_member(article_id);
CREATE INDEX IF NOT EXISTS idx_knowledge_member_partner ON knowledge_article_member(partner_id);

-- Knowledge Article Covers
CREATE TABLE IF NOT EXISTS knowledge_cover (
    id INTEGER PRIMARY KEY,
    attachment_id INTEGER,
    cover_image_url TEXT
);

-- UTM Campaigns (marketing tracking)
CREATE TABLE IF NOT EXISTS utm_campaign (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    title TEXT
);

-- UTM Mediums
CREATE TABLE IF NOT EXISTS utm_medium (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    active INTEGER DEFAULT 1
);

-- UTM Sources
CREATE TABLE IF NOT EXISTS utm_source (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL
);

-- Mailing Lists
CREATE TABLE IF NOT EXISTS mailing_list (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    active INTEGER DEFAULT 1,
    is_public INTEGER DEFAULT 0,
    contact_count INTEGER DEFAULT 0
);

-- Mailing/Campaign
CREATE TABLE IF NOT EXISTS mailing_mailing (
    id INTEGER PRIMARY KEY,
    subject TEXT,
    email_from TEXT,
    mailing_type TEXT DEFAULT 'email',
    state TEXT DEFAULT 'draft',
    sent_date TEXT,
    schedule_date TEXT,
    mailing_model_id INTEGER,
    contact_list_ids TEXT,
    campaign_id INTEGER REFERENCES utm_campaign(id),
    source_id INTEGER REFERENCES utm_source(id),
    medium_id INTEGER REFERENCES utm_medium(id)
);

-- Mailing Contacts
CREATE TABLE IF NOT EXISTS mailing_contact (
    id INTEGER PRIMARY KEY,
    name TEXT,
    email TEXT,
    email_normalized TEXT,
    is_blacklisted INTEGER DEFAULT 0,
    list_ids TEXT
);

-- Mailing Traces (delivery tracking)
CREATE TABLE IF NOT EXISTS mailing_trace (
    id INTEGER PRIMARY KEY,
    mailing_id INTEGER REFERENCES mailing_mailing(id),
    contact_id INTEGER REFERENCES mailing_contact(id),
    state TEXT,
    sent_datetime TEXT,
    open_datetime TEXT,
    click_datetime TEXT,
    campaign_id INTEGER REFERENCES utm_campaign(id),
    source_id INTEGER REFERENCES utm_source(id),
    medium_id INTEGER REFERENCES utm_medium(id)
);

CREATE INDEX IF NOT EXISTS idx_trace_mailing ON mailing_trace(mailing_id);
CREATE INDEX IF NOT EXISTS idx_trace_state ON mailing_trace(state);

-- Documents System

-- Document Folders
CREATE TABLE IF NOT EXISTS documents_folder (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    parent_folder_id INTEGER REFERENCES documents_folder(id),
    company_id INTEGER REFERENCES res_company(id),
    description TEXT
);

CREATE INDEX IF NOT EXISTS idx_folder_parent ON documents_folder(parent_folder_id);

CREATE TABLE IF NOT EXISTS documents_document (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    type TEXT DEFAULT 'binary',
    url TEXT,
    datas_fname TEXT,
    mimetype TEXT,
    file_size INTEGER,
    checksum TEXT,
    folder_id INTEGER,
    owner_id INTEGER,
    partner_id INTEGER REFERENCES res_partner(id),
    create_date TEXT,
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_document_folder ON documents_document(folder_id);
CREATE INDEX IF NOT EXISTS idx_document_owner ON documents_document(owner_id);
CREATE INDEX IF NOT EXISTS idx_document_partner ON documents_document(partner_id);

-- Documents Tags
CREATE TABLE IF NOT EXISTS documents_tag (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER,
    facet_id INTEGER
);

-- ============================================================
-- ACCOUNTING TABLES
-- ============================================================

-- Chart of Accounts
CREATE TABLE IF NOT EXISTS account_account (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT,
    account_type TEXT,
    reconcile INTEGER DEFAULT 0,
    deprecated INTEGER DEFAULT 0,
    currency_id INTEGER,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_account_code ON account_account(code);
CREATE INDEX IF NOT EXISTS idx_account_type ON account_account(account_type);

-- Account Journals
CREATE TABLE IF NOT EXISTS account_journal (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT,
    type TEXT,
    company_id INTEGER REFERENCES res_company(id),
    currency_id INTEGER,
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_journal_type ON account_journal(type);

-- Account Moves (Invoices/Bills/Journal Entries)
CREATE TABLE IF NOT EXISTS account_move (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    move_type TEXT,
    partner_id INTEGER REFERENCES res_partner(id),
    date TEXT,
    invoice_date TEXT,
    invoice_date_due TEXT,
    journal_id INTEGER REFERENCES account_journal(id),
    currency_id INTEGER,
    amount_untaxed REAL DEFAULT 0,
    amount_tax REAL DEFAULT 0,
    amount_total REAL DEFAULT 0,
    amount_residual REAL DEFAULT 0,
    state TEXT DEFAULT 'draft',
    payment_state TEXT,
    ref TEXT,
    invoice_origin TEXT,
    narration TEXT,
    company_id INTEGER REFERENCES res_company(id),
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_move_partner ON account_move(partner_id);
CREATE INDEX IF NOT EXISTS idx_move_journal ON account_move(journal_id);
CREATE INDEX IF NOT EXISTS idx_move_type ON account_move(move_type);
CREATE INDEX IF NOT EXISTS idx_move_state ON account_move(state);
CREATE INDEX IF NOT EXISTS idx_move_date ON account_move(date);

-- Account Move Lines (Invoice Lines)
CREATE TABLE IF NOT EXISTS account_move_line (
    id INTEGER PRIMARY KEY,
    move_id INTEGER REFERENCES account_move(id),
    account_id INTEGER REFERENCES account_account(id),
    journal_id INTEGER REFERENCES account_journal(id),
    partner_id INTEGER REFERENCES res_partner(id),
    product_id INTEGER REFERENCES product_product(id),
    name TEXT,
    date TEXT,
    quantity REAL DEFAULT 0,
    price_unit REAL DEFAULT 0,
    price_subtotal REAL DEFAULT 0,
    price_total REAL DEFAULT 0,
    debit REAL DEFAULT 0,
    credit REAL DEFAULT 0,
    balance REAL DEFAULT 0,
    amount_residual REAL DEFAULT 0,
    currency_id INTEGER,
    company_id INTEGER REFERENCES res_company(id)
);

CREATE INDEX IF NOT EXISTS idx_move_line_move ON account_move_line(move_id);
CREATE INDEX IF NOT EXISTS idx_move_line_account ON account_move_line(account_id);
CREATE INDEX IF NOT EXISTS idx_move_line_partner ON account_move_line(partner_id);
CREATE INDEX IF NOT EXISTS idx_move_line_date ON account_move_line(date);

-- Account Payments
CREATE TABLE IF NOT EXISTS account_payment (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    partner_id INTEGER REFERENCES res_partner(id),
    amount REAL DEFAULT 0,
    currency_id INTEGER,
    payment_type TEXT,
    partner_type TEXT,
    payment_method_id INTEGER,
    journal_id INTEGER REFERENCES account_journal(id),
    destination_journal_id INTEGER,
    state TEXT DEFAULT 'draft',
    date TEXT,
    ref TEXT,
    company_id INTEGER REFERENCES res_company(id)
);

CREATE INDEX IF NOT EXISTS idx_payment_partner ON account_payment(partner_id);
CREATE INDEX IF NOT EXISTS idx_payment_journal ON account_payment(journal_id);
CREATE INDEX IF NOT EXISTS idx_payment_state ON account_payment(state);
CREATE INDEX IF NOT EXISTS idx_payment_date ON account_payment(date);

-- ============================================================
-- TIME OFF TABLES
-- ============================================================

-- Leave Types
CREATE TABLE IF NOT EXISTS hr_leave_type (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER,
    icon TEXT,
    allocation_type TEXT,
    validity_start TEXT,
    validity_stop TEXT,
    max_leaves REAL DEFAULT 0,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_leave_type_active ON hr_leave_type(active);

-- Leave Requests
CREATE TABLE IF NOT EXISTS hr_leave (
    id INTEGER PRIMARY KEY,
    name TEXT,
    employee_id INTEGER REFERENCES hr_employee(id),
    holiday_status_id INTEGER REFERENCES hr_leave_type(id),
    date_from TEXT,
    date_to TEXT,
    number_of_days REAL DEFAULT 0,
    duration_display TEXT,
    state TEXT DEFAULT 'draft',
    request_date_from TEXT,
    request_date_to TEXT,
    approver_id INTEGER,
    notes TEXT,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_leave_employee ON hr_leave(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_type ON hr_leave(holiday_status_id);
CREATE INDEX IF NOT EXISTS idx_leave_state ON hr_leave(state);
CREATE INDEX IF NOT EXISTS idx_leave_dates ON hr_leave(date_from, date_to);

-- Leave Allocations
CREATE TABLE IF NOT EXISTS hr_leave_allocation (
    id INTEGER PRIMARY KEY,
    name TEXT,
    employee_id INTEGER REFERENCES hr_employee(id),
    holiday_status_id INTEGER REFERENCES hr_leave_type(id),
    number_of_days REAL DEFAULT 0,
    state TEXT DEFAULT 'draft',
    date_from TEXT,
    date_to TEXT,
    approver_id INTEGER,
    notes TEXT,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_allocation_employee ON hr_leave_allocation(employee_id);
CREATE INDEX IF NOT EXISTS idx_allocation_type ON hr_leave_allocation(holiday_status_id);
CREATE INDEX IF NOT EXISTS idx_allocation_state ON hr_leave_allocation(state);

-- ============================================================
-- USERS TABLE
-- ============================================================

CREATE TABLE IF NOT EXISTS res_users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    login TEXT NOT NULL,
    email TEXT,
    partner_id INTEGER REFERENCES res_partner(id),
    company_id INTEGER REFERENCES res_company(id),
    signature TEXT,
    notification_type TEXT DEFAULT 'email',
    odoobot_state TEXT,
    active INTEGER DEFAULT 1,
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_user_login ON res_users(login);
CREATE INDEX IF NOT EXISTS idx_user_partner ON res_users(partner_id);
CREATE INDEX IF NOT EXISTS idx_user_active ON res_users(active);

-- ============================================================
-- PURCHASE TABLES
-- ============================================================

-- Purchase Orders
CREATE TABLE IF NOT EXISTS purchase_order (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    partner_id INTEGER REFERENCES res_partner(id),
    partner_ref TEXT,
    user_id INTEGER,
    company_id INTEGER REFERENCES res_company(id),
    currency_id INTEGER,
    date_order TEXT,
    date_planned TEXT,
    date_approve TEXT,
    amount_untaxed REAL DEFAULT 0,
    amount_tax REAL DEFAULT 0,
    amount_total REAL DEFAULT 0,
    state TEXT DEFAULT 'draft',
    invoice_status TEXT,
    notes TEXT,
    create_date TEXT
);

CREATE INDEX IF NOT EXISTS idx_po_partner ON purchase_order(partner_id);
CREATE INDEX IF NOT EXISTS idx_po_state ON purchase_order(state);
CREATE INDEX IF NOT EXISTS idx_po_date ON purchase_order(date_order);

-- Purchase Order Lines
CREATE TABLE IF NOT EXISTS purchase_order_line (
    id INTEGER PRIMARY KEY,
    order_id INTEGER REFERENCES purchase_order(id),
    product_id INTEGER REFERENCES product_product(id),
    name TEXT,
    product_qty REAL DEFAULT 0,
    product_uom INTEGER,
    price_unit REAL DEFAULT 0,
    price_subtotal REAL DEFAULT 0,
    price_total REAL DEFAULT 0,
    date_planned TEXT,
    state TEXT
);

CREATE INDEX IF NOT EXISTS idx_po_line_order ON purchase_order_line(order_id);
CREATE INDEX IF NOT EXISTS idx_po_line_product ON purchase_order_line(product_id);

-- ============================================================
-- INVENTORY/STOCK TABLES
-- ============================================================

-- Stock Locations
CREATE TABLE IF NOT EXISTS stock_location (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    complete_name TEXT,
    usage TEXT,
    location_id INTEGER REFERENCES stock_location(id),
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_location_usage ON stock_location(usage);
CREATE INDEX IF NOT EXISTS idx_location_parent ON stock_location(location_id);

-- Stock Warehouses
CREATE TABLE IF NOT EXISTS stock_warehouse (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT,
    company_id INTEGER REFERENCES res_company(id),
    partner_id INTEGER REFERENCES res_partner(id),
    active INTEGER DEFAULT 1
);

-- Stock Picking Types
CREATE TABLE IF NOT EXISTS stock_picking_type (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    code TEXT,
    sequence_code TEXT,
    warehouse_id INTEGER REFERENCES stock_warehouse(id),
    default_location_src_id INTEGER REFERENCES stock_location(id),
    default_location_dest_id INTEGER REFERENCES stock_location(id),
    active INTEGER DEFAULT 1
);

-- Stock Pickings (Transfers/Deliveries)
CREATE TABLE IF NOT EXISTS stock_picking (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    picking_type_id INTEGER REFERENCES stock_picking_type(id),
    location_id INTEGER REFERENCES stock_location(id),
    location_dest_id INTEGER REFERENCES stock_location(id),
    partner_id INTEGER REFERENCES res_partner(id),
    scheduled_date TEXT,
    date_done TEXT,
    origin TEXT,
    state TEXT DEFAULT 'draft',
    company_id INTEGER REFERENCES res_company(id)
);

CREATE INDEX IF NOT EXISTS idx_picking_partner ON stock_picking(partner_id);
CREATE INDEX IF NOT EXISTS idx_picking_state ON stock_picking(state);
CREATE INDEX IF NOT EXISTS idx_picking_date ON stock_picking(scheduled_date);

-- Stock Moves
CREATE TABLE IF NOT EXISTS stock_move (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    picking_id INTEGER REFERENCES stock_picking(id),
    product_id INTEGER REFERENCES product_product(id),
    product_uom_qty REAL DEFAULT 0,
    product_uom INTEGER,
    location_id INTEGER REFERENCES stock_location(id),
    location_dest_id INTEGER REFERENCES stock_location(id),
    date TEXT,
    date_deadline TEXT,
    state TEXT DEFAULT 'draft',
    origin TEXT,
    company_id INTEGER REFERENCES res_company(id)
);

CREATE INDEX IF NOT EXISTS idx_move_picking ON stock_move(picking_id);
CREATE INDEX IF NOT EXISTS idx_move_product ON stock_move(product_id);
CREATE INDEX IF NOT EXISTS idx_move_state ON stock_move(state);

-- Stock Move Lines
CREATE TABLE IF NOT EXISTS stock_move_line (
    id INTEGER PRIMARY KEY,
    move_id INTEGER REFERENCES stock_move(id),
    picking_id INTEGER REFERENCES stock_picking(id),
    product_id INTEGER REFERENCES product_product(id),
    product_uom_qty REAL DEFAULT 0,
    qty_done REAL DEFAULT 0,
    product_uom_id INTEGER,
    location_id INTEGER REFERENCES stock_location(id),
    location_dest_id INTEGER REFERENCES stock_location(id),
    lot_id INTEGER,
    state TEXT
);

CREATE INDEX IF NOT EXISTS idx_move_line_move ON stock_move_line(move_id);
CREATE INDEX IF NOT EXISTS idx_move_line_picking ON stock_move_line(picking_id);

-- ============================================================
-- HELPDESK TABLES
-- ============================================================

-- Helpdesk Teams
CREATE TABLE IF NOT EXISTS helpdesk_team (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

-- Helpdesk Stages
CREATE TABLE IF NOT EXISTS helpdesk_stage (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    sequence INTEGER,
    fold INTEGER DEFAULT 0,
    team_ids TEXT
);

-- Helpdesk Tags
CREATE TABLE IF NOT EXISTS helpdesk_tag (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    color INTEGER
);

-- Helpdesk Tickets
CREATE TABLE IF NOT EXISTS helpdesk_ticket (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    team_id INTEGER REFERENCES helpdesk_team(id),
    stage_id INTEGER REFERENCES helpdesk_stage(id),
    partner_id INTEGER REFERENCES res_partner(id),
    user_id INTEGER,
    priority INTEGER DEFAULT 0,
    description TEXT,
    create_date TEXT,
    close_date TEXT,
    company_id INTEGER REFERENCES res_company(id),
    active INTEGER DEFAULT 1
);

CREATE INDEX IF NOT EXISTS idx_ticket_team ON helpdesk_ticket(team_id);
CREATE INDEX IF NOT EXISTS idx_ticket_stage ON helpdesk_ticket(stage_id);
CREATE INDEX IF NOT EXISTS idx_ticket_partner ON helpdesk_ticket(partner_id);
CREATE INDEX IF NOT EXISTS idx_ticket_active ON helpdesk_ticket(active);

-- ============================================================
-- DATABASE METADATA
-- ============================================================

CREATE TABLE IF NOT EXISTS db_metadata (
    key TEXT PRIMARY KEY,
    value TEXT,
    updated_at TEXT
);

-- Insert import timestamp
INSERT INTO db_metadata (key, value, updated_at)
VALUES ('import_date', datetime('now'), datetime('now'))
ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at;
