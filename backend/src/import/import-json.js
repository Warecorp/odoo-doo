/**
 * JSON to SQLite Import Script
 * Converts Odoo JSON exports to SQLite database
 */

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ODOO_DATA_PATH = '/home/markteskey/odoo-legacy/odoo-data';
const DB_PATH = path.join(__dirname, '../../database.sqlite');

// Field mappings for Odoo relation format [id, "name"]
const RELATION_FIELDS = new Set([
  'department_id', 'job_id', 'company_id', 'work_location_id', 'parent_id',
  'coach_id', 'resource_calendar_id', 'user_id', 'partner_id', 'employee_id',
  'manager_id', 'project_id', 'task_id', 'account_id', 'stage_id', 'currency_id',
  'country_id', 'state_id', 'address_id', 'hr_responsible_id', 'skill_id',
  'skill_type_id', 'skill_level_id', 'role_id', 'opportunity_id', 'contact_id',
  'mailing_id', 'source_id', 'medium_id', 'campaign_id', 'team_id', 'refuse_reason_id',
  'child_ids', 'tag_ids', 'member_ids', 'order_line', 'expense_line_ids',
  'resource_ids', 'favorite_user_ids', 'message_partner_ids', 'skill_ids',
  'skill_level_ids', 'favorite_ids', 'member_ids', 'timesheet_ids', 'task_ids',
  'subtask_ids', 'contract_ids', 'applicant_ids', 'planning_ids',
  // New relation fields for gap models
  'journal_id', 'move_id', 'holiday_status_id', 'approver_id', 'order_id',
  'picking_id', 'location_id', 'location_dest_id', 'warehouse_id', 'picking_type_id',
  'product_uom', 'payment_method_id', 'destination_journal_id', 'lot_id',
  'default_location_src_id', 'default_location_dest_id', 'product_uom_id'
]);

// Parse relation field [id, "name"] to just id
function parseRelation(value) {
  if (value === false || value === null || value === undefined) return null;
  if (Array.isArray(value) && value.length >= 1) {
    return value[0];
  }
  return value;
}

// Parse array of relations
function parseRelationArray(value) {
  if (!Array.isArray(value)) return null;
  return value.join(',');
}

// Convert boolean to integer
function parseBoolean(value) {
  if (value === true) return 1;
  if (value === false) return 0;
  return value;
}

// Convert date string to ISO format
function parseDate(value) {
  if (!value || value === false) return null;
  return value;
}

class Importer {
  constructor() {
    this.db = new Database(DB_PATH);
    this.db.pragma('journal_mode = WAL');
    this.stats = {
      filesProcessed: 0,
      recordsInserted: 0,
      errors: []
    };
  }

  initSchema() {
    console.log('🗄️  Initializing database schema...');
    // Disable foreign keys during import for speed
    this.db.pragma('foreign_keys = OFF');
    const schema = fs.readFileSync(path.join(__dirname, '../database/schema.sql'), 'utf8');
    this.db.exec(schema);
    console.log('✅ Schema created\n');
  }

  importFile(filePath, tableName, fieldMapping) {
    try {
      if (!fs.existsSync(filePath)) {
        console.log(`⚠️  File not found: ${filePath}`);
        return 0;
      }

      const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
      if (!Array.isArray(data) || data.length === 0) {
        console.log(`ℹ️  Empty file: ${filePath}`);
        return 0;
      }

      const columns = Object.keys(fieldMapping);
      const placeholders = columns.map(() => '?').join(',');
      const insert = this.db.prepare(
        `INSERT OR REPLACE INTO ${tableName} (${columns.join(',')}) VALUES (${placeholders})`
      );

      let count = 0;
      const insertMany = this.db.transaction((records) => {
        for (const record of records) {
          const values = columns.map(col => {
            const value = record[col];
            const mapFunc = fieldMapping[col];
            let result = mapFunc ? mapFunc(value) : value;
            
            // Sanitize: ensure only valid SQLite types
            if (result === undefined) result = null;
            if (result === false) result = null;
            if (Array.isArray(result)) result = null;
            if (typeof result === 'object' && result !== null) result = null;
            
            return result;
          });
          insert.run(values);
          count++;
        }
      });

      insertMany(data);
      this.stats.filesProcessed++;
      this.stats.recordsInserted += count;
      
      const sizeMB = (fs.statSync(filePath).size / 1024 / 1024).toFixed(1);
      console.log(`✅ ${tableName}: ${count.toLocaleString()} records (${sizeMB}MB)`);
      
      return count;
    } catch (error) {
      this.stats.errors.push({ file: filePath, error: error.message });
      console.error(`❌ Error importing ${filePath}: ${error.message}`);
      return 0;
    }
  }

  async importAll() {
    console.log('🚀 Starting Odoo data import...\n');
    const startTime = Date.now();

    // 1. Companies (small, needed for FKs)
    this.importFile(
      path.join(ODOO_DATA_PATH, 'contacts/res_company.json'),
      'res_company',
      {
        id: v => v,
        name: v => v,
        email: v => v,
        phone: v => v,
        website: v => v,
        logo: v => v
      }
    );

    // 2. Countries
    this.importFile(
      path.join(ODOO_DATA_PATH, 'contacts/res_country.json'),
      'res_country',
      {
        id: v => v,
        name: v => v,
        code: v => v
      }
    );

    // 2b. Country States/Provinces
    this.importFile(
      path.join(ODOO_DATA_PATH, 'contacts/res_country_state.json'),
      'res_country_state',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        country_id: parseRelation
      }
    );

    // 2c. Partner Titles
    this.importFile(
      path.join(ODOO_DATA_PATH, 'contacts/res_partner_title.json'),
      'res_partner_title',
      {
        id: v => v,
        name: v => v,
        shortcut: v => v
      }
    );

    // 2d. Partner Categories
    this.importFile(
      path.join(ODOO_DATA_PATH, 'contacts/res_partner_category.json'),
      'res_partner_category',
      {
        id: v => v,
        name: v => v,
        parent_id: parseRelation,
        color: v => v,
        active: parseBoolean
      }
    );

    // 3. Departments
    this.importFile(
      path.join(ODOO_DATA_PATH, 'employees/hr_department.json'),
      'hr_department',
      {
        id: v => v,
        name: v => v,
        complete_name: v => v,
        parent_id: parseRelation,
        manager_id: parseRelation,
        total_employee: v => v,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    // 4. Jobs
    this.importFile(
      path.join(ODOO_DATA_PATH, 'employees/hr_job.json'),
      'hr_job',
      {
        id: v => v,
        name: v => v,
        department_id: parseRelation,
        no_of_employee: v => v,
        expected_employees: v => v,
        no_of_recruitment: v => v,
        state: v => v,
        description: v => v,
        requirements: v => v,
        website_published: parseBoolean,
        active: parseBoolean
      }
    );

    // 5. Work Locations
    this.importFile(
      path.join(ODOO_DATA_PATH, 'employees/hr_work_location.json'),
      'hr_work_location',
      {
        id: v => v,
        name: v => v,
        location_type: v => v,
        address_id: parseRelation,
        company_id: parseRelation
      }
    );

    // 6. Employees (main table)
    this.importFile(
      path.join(ODOO_DATA_PATH, 'employees/hr_employee.json'),
      'hr_employee',
      {
        id: v => v,
        name: v => v,
        active: parseBoolean,
        department_id: parseRelation,
        job_id: parseRelation,
        company_id: parseRelation,
        work_email: v => v,
        work_phone: v => v,
        work_location_id: parseRelation,
        parent_id: parseRelation,
        coach_id: parseRelation,
        resource_calendar_id: parseRelation,
        user_id: parseRelation,
        tz: v => v,
        avatar_128: v => v ? v.replace('FILE:', '') : null,
        avatar_256: v => v ? v.replace('FILE:', '') : null,
        avatar_512: v => v ? v.replace('FILE:', '') : null,
        member_of_department: parseBoolean,
        is_flexible: parseBoolean,
        work_location_type: v => v,
        private_street: v => v,
        private_city: v => v,
        private_country_id: parseRelation,
        emergency_contact: v => v,
        emergency_phone: v => v,
        km_home_work: v => v,
        create_date: parseDate,
        write_date: parseDate
      }
    );

    // 7. Employee Public
    this.importFile(
      path.join(ODOO_DATA_PATH, 'employees/hr_employee_public.json'),
      'hr_employee_public',
      {
        id: v => v,
        name: v => v,
        department_id: parseRelation,
        job_id: parseRelation,
        work_location_id: parseRelation,
        avatar_128: v => v ? v.replace('FILE:', '') : null,
        work_email: v => v,
        work_phone: v => v,
        parent_id: parseRelation,
        company_id: parseRelation
      }
    );

    // 8. Contracts
    this.importFile(
      path.join(ODOO_DATA_PATH, 'employees/hr_contract.json'),
      'hr_contract',
      {
        id: v => v,
        name: v => v,
        employee_id: parseRelation,
        department_id: parseRelation,
        job_id: parseRelation,
        date_start: parseDate,
        date_end: parseDate,
        wage: v => v,
        contract_wage: v => v,
        state: v => v,
        company_id: parseRelation,
        resource_calendar_id: parseRelation,
        hr_responsible_id: parseRelation,
        currency_id: parseRelation
      }
    );

    // 9. Skill Types
    this.importFile(
      path.join(ODOO_DATA_PATH, 'skills/hr_skill_type.json'),
      'hr_skill_type',
      {
        id: v => v,
        name: v => v,
        color: v => v,
        x_studio_description: v => v
      }
    );

    // 10. Skills
    this.importFile(
      path.join(ODOO_DATA_PATH, 'skills/hr_skill.json'),
      'hr_skill',
      {
        id: v => v,
        name: v => v,
        skill_type_id: parseRelation,
        sequence: v => v,
        color: v => v,
        x_studio_wikipedia_url: v => v
      }
    );

    // 11. Employee Skills
    this.importFile(
      path.join(ODOO_DATA_PATH, 'skills/hr_employee_skill.json'),
      'hr_employee_skill',
      {
        id: v => v,
        employee_id: parseRelation,
        skill_id: parseRelation,
        skill_type_id: parseRelation,
        skill_level_id: parseRelation,
        level_progress: v => v
      }
    );

    // 12. Contacts/Partners
    this.importFile(
      path.join(ODOO_DATA_PATH, 'contacts/res_partner.json'),
      'res_partner',
      {
        id: v => v,
        name: v => v || 'Unknown',
        email: v => v,
        email_normalized: v => v,
        phone: v => v,
        phone_sanitized: v => v,
        mobile: v => v,
        mobile_sanitized: v => v,
        is_company: parseBoolean,
        parent_id: parseRelation,
        company_id: parseRelation,
        user_id: parseRelation,
        country_id: parseRelation,
        state_id: parseRelation,
        city: v => v,
        street: v => v,
        street2: v => v,
        zip: v => v,
        website: v => v,
        image_128: v => v ? v.replace('FILE:', '') : null,
        type: v => v,
        active: parseBoolean,
        create_date: parseDate
      }
    );

    // 13. Analytic Accounts
    this.importFile(
      path.join(ODOO_DATA_PATH, 'timesheets/account_analytic_account.json'),
      'account_analytic_account',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        company_id: parseRelation,
        partner_id: parseRelation,
        active: parseBoolean
      }
    );

    // 14. Timesheets (large file - 700K+ rows)
    console.log('\n📊 Processing timesheets (this may take a moment)...');
    this.importFile(
      path.join(ODOO_DATA_PATH, 'timesheets/account_analytic_line.json'),
      'account_analytic_line',
      {
        id: v => v,
        name: v => v,
        date: parseDate,
        unit_amount: v => v,
        amount: v => v,
        account_id: parseRelation,
        project_id: parseRelation,
        task_id: parseRelation,
        employee_id: parseRelation,
        user_id: parseRelation,
        partner_id: parseRelation,
        company_id: parseRelation,
        product_uom_id: parseRelation,
        timer_start: parseDate,
        is_timer_running: parseBoolean
      }
    );

    // 15. Projects
    this.importFile(
      path.join(ODOO_DATA_PATH, 'projects/project_project.json'),
      'project_project',
      {
        id: v => v,
        name: v => v,
        description: v => v,
        partner_id: parseRelation,
        account_id: parseRelation,
        user_id: parseRelation,
        company_id: parseRelation,
        currency_id: parseRelation,
        stage_id: parseRelation,
        privacy_visibility: v => v,
        date_start: parseDate,
        date: parseDate,
        allow_timesheets: parseBoolean,
        allow_milestones: parseBoolean,
        task_count: v => v,
        open_task_count: v => v,
        analytic_account_balance: v => v,
        active: parseBoolean
      }
    );

    // 16. Project Task Types
    this.importFile(
      path.join(ODOO_DATA_PATH, 'projects/project_task_type.json'),
      'project_task_type',
      {
        id: v => v,
        name: v => v,
        sequence: v => v,
        fold: parseBoolean,
        color: v => v
      }
    );

    // 17. Project Tasks
    this.importFile(
      path.join(ODOO_DATA_PATH, 'projects/project_task.json'),
      'project_task',
      {
        id: v => v,
        name: v => v,
        project_id: parseRelation,
        stage_id: parseRelation,
        priority: v => v,
        state: v => v,
        description: v => v,
        date_deadline: parseDate,
        date_assign: parseDate,
        date_last_stage_update: parseDate,
        planned_hours: v => v,
        effective_hours: v => v,
        progress: v => v,
        parent_id: parseRelation,
        subtask_count: v => v,
        active: parseBoolean,
        create_date: parseDate,
        write_date: parseDate
      }
    );

    // 18. Project Milestones
    this.importFile(
      path.join(ODOO_DATA_PATH, 'projects/project_milestone.json'),
      'project_milestone',
      {
        id: v => v,
        name: v => v,
        project_id: parseRelation,
        deadline: parseDate,
        is_reached: parseBoolean,
        reached_date: parseDate
      }
    );

    // 18b. Project Tags
    this.importFile(
      path.join(ODOO_DATA_PATH, 'projects/project_tags.json'),
      'project_tags',
      {
        id: v => v,
        name: v => v,
        color: v => v
      }
    );

    // 19. CRM Stages
    this.importFile(
      path.join(ODOO_DATA_PATH, 'crm/crm_stage.json'),
      'crm_stage',
      {
        id: v => v,
        name: v => v,
        sequence: v => v,
        probability: v => v,
        fold: parseBoolean
      }
    );

    // 19b. CRM Lost Reasons
    this.importFile(
      path.join(ODOO_DATA_PATH, 'crm/crm_lost_reason.json'),
      'crm_lost_reason',
      {
        id: v => v,
        name: v => v,
        active: parseBoolean
      }
    );

    // 20. CRM Leads
    this.importFile(
      path.join(ODOO_DATA_PATH, 'crm/crm_lead.json'),
      'crm_lead',
      {
        id: v => v,
        name: v => v,
        partner_id: parseRelation,
        email: v => v,
        email_normalized: v => v,
        phone: v => v,
        phone_sanitized: v => v,
        stage_id: parseRelation,
        user_id: parseRelation,
        team_id: parseRelation,
        company_id: parseRelation,
        expected_revenue: v => v,
        probability: v => v,
        priority: v => v,
        type: v => v,
        date_deadline: parseDate,
        date_last_stage_update: parseDate,
        campaign_id: parseRelation,
        source_id: parseRelation,
        medium_id: parseRelation,
        color: v => v,
        active: parseBoolean,
        create_date: parseDate
      }
    );

    // 21. CRM Tags
    this.importFile(
      path.join(ODOO_DATA_PATH, 'crm/crm_tag.json'),
      'crm_tag',
      {
        id: v => v,
        name: v => v,
        color: v => v
      }
    );

    // 22. CRM Lead Tags (many-to-many)
    const crmLeadTags = JSON.parse(fs.readFileSync(path.join(ODOO_DATA_PATH, 'crm/crm_lead.json'), 'utf8'));
    let tagCount = 0;
    const insertTag = this.db.prepare('INSERT OR REPLACE INTO crm_lead_tag_rel (lead_id, tag_id) VALUES (?, ?)');
    const insertTags = this.db.transaction((records) => {
      for (const record of records) {
        if (record.tag_ids && Array.isArray(record.tag_ids)) {
          for (const tagId of record.tag_ids) {
            insertTag.run(record.id, tagId);
            tagCount++;
          }
        }
      }
    });
    insertTags(crmLeadTags);
    console.log(`✅ crm_lead_tag_rel: ${tagCount} relations`);

    // 23. Sales Orders
    this.importFile(
      path.join(ODOO_DATA_PATH, 'sales/sale_order.json'),
      'sale_order',
      {
        id: v => v,
        name: v => v,
        partner_id: parseRelation,
        user_id: parseRelation,
        company_id: parseRelation,
        currency_id: parseRelation,
        amount_untaxed: v => v,
        amount_tax: v => v,
        amount_total: v => v,
        state: v => v,
        date_order: parseDate,
        validity_date: parseDate,
        invoice_status: v => v,
        opportunity_id: parseRelation,
        create_date: parseDate
      }
    );

    // 24. Sales Order Lines
    this.importFile(
      path.join(ODOO_DATA_PATH, 'sales/sale_order_line.json'),
      'sale_order_line',
      {
        id: v => v,
        order_id: parseRelation,
        product_id: parseRelation,
        name: v => v,
        product_uom_qty: v => v,
        price_unit: v => v,
        discount: v => v,
        price_subtotal: v => v,
        state: v => v
      }
    );

    // 24b. Sales Order Templates
    this.importFile(
      path.join(ODOO_DATA_PATH, 'sales/sale_order_template.json'),
      'sale_order_template',
      {
        id: v => v,
        name: v => v,
        note: v => v,
        active: parseBoolean
      }
    );

    // 24c. Sales Order Template Lines
    this.importFile(
      path.join(ODOO_DATA_PATH, 'sales/sale_order_template_line.json'),
      'sale_order_template_line',
      {
        id: v => v,
        sale_order_template_id: parseRelation,
        name: v => v,
        product_id: parseRelation,
        product_uom_qty: v => v,
        display_type: v => v
      }
    );

    // 25. Product Catalog (must come before expenses)
    console.log('\n📦 Processing product catalog...');
    this.importFile(
      path.join(ODOO_DATA_PATH, 'expenses/product_product.json'),
      'product_product',
      {
        id: v => v,
        name: v => v,
        default_code: v => v,
        type: v => v,
        list_price: v => v,
        standard_price: v => v,
        categ_id: parseRelation,
        uom_id: parseRelation,
        active: parseBoolean,
        can_be_expensed: parseBoolean,
        description: v => v
      }
    );

    // 25b. Expenses
    this.importFile(
      path.join(ODOO_DATA_PATH, 'expenses/hr_expense.json'),
      'hr_expense',
      {
        id: v => v,
        name: v => v,
        employee_id: parseRelation,
        company_id: parseRelation,
        date: parseDate,
        total_amount: v => v,
        currency_id: parseRelation,
        state: v => v,
        product_id: parseRelation,
        sheet_id: parseRelation,
        description: v => v
      }
    );

    // 26. Expense Sheets
    this.importFile(
      path.join(ODOO_DATA_PATH, 'expenses/hr_expense_sheet.json'),
      'hr_expense_sheet',
      {
        id: v => v,
        name: v => v,
        employee_id: parseRelation,
        state: v => v,
        total_amount: v => v
      }
    );

    // 27. Planning Roles
    this.importFile(
      path.join(ODOO_DATA_PATH, 'planning/planning_role.json'),
      'planning_role',
      {
        id: v => v,
        name: v => v,
        color: v => v
      }
    );

    // 28. Planning Slots
    this.importFile(
      path.join(ODOO_DATA_PATH, 'planning/planning_slot.json'),
      'planning_slot',
      {
        id: v => v,
        name: v => v,
        resource_id: parseRelation,
        employee_id: parseRelation,
        role_id: parseRelation,
        start_datetime: parseDate,
        end_datetime: parseDate,
        color: v => v,
        was_copied: parseBoolean,
        access_token: v => v
      }
    );

    // 29. Recruitment Stages
    this.importFile(
      path.join(ODOO_DATA_PATH, 'recruitment/hr_recruitment_stage.json'),
      'hr_recruitment_stage',
      {
        id: v => v,
        name: v => v,
        sequence: v => v,
        fold: parseBoolean,
        template_id: parseRelation
      }
    );

    // 29b. Recruitment Sources
    this.importFile(
      path.join(ODOO_DATA_PATH, 'recruitment/hr_recruitment_source.json'),
      'hr_recruitment_source',
      {
        id: v => v,
        name: v => v,
        source_id: parseRelation
      }
    );

    // 29c. Recruitment Degrees
    this.importFile(
      path.join(ODOO_DATA_PATH, 'recruitment/hr_recruitment_degree.json'),
      'hr_recruitment_degree',
      {
        id: v => v,
        name: v => v,
        sequence: v => v
      }
    );

    // 30. Applicants
    this.importFile(
      path.join(ODOO_DATA_PATH, 'recruitment/hr_applicant.json'),
      'hr_applicant',
      {
        id: v => v,
        name: v => v || 'Applicant',
        partner_name: v => v,
        email: v => v,
        email_normalized: v => v,
        phone: v => v,
        phone_sanitized: v => v,
        job_id: parseRelation,
        stage_id: parseRelation,
        user_id: parseRelation,
        company_id: parseRelation,
        salary_expected: v => v,
        salary_proposed: v => v,
        availability: parseDate,
        date_last_stage_update: parseDate,
        application_count: v => v,
        priority: v => v,
        refuse_reason_id: parseRelation,
        source_id: parseRelation,
        degree_id: parseRelation,
        active: parseBoolean,
        create_date: parseDate
      }
    );

    // 31. Knowledge Article Stages
    this.importFile(
      path.join(ODOO_DATA_PATH, 'knowledge/knowledge_article_stage.json'),
      'knowledge_article_stage',
      {
        id: v => v,
        name: v => v,
        sequence: v => v,
        fold: parseBoolean
      }
    );

    // 31b. Knowledge Articles
    this.importFile(
      path.join(ODOO_DATA_PATH, 'knowledge/knowledge_article.json'),
      'knowledge_article',
      {
        id: v => v,
        name: v => v || 'Article',
        body: v => v,
        parent_id: parseRelation,
        is_locked: parseBoolean,
        stage_id: parseRelation,
        last_edited_by: parseRelation,
        last_edited_datetime: parseDate,
        active: parseBoolean
      }
    );

    // 31c. Knowledge Article Favorites
    this.importFile(
      path.join(ODOO_DATA_PATH, 'knowledge/knowledge_article_favorite.json'),
      'knowledge_article_favorite',
      {
        id: v => v,
        article_id: parseRelation,
        user_id: parseRelation,
        is_favorite: parseBoolean
      }
    );

    // 31d. Knowledge Article Members
    this.importFile(
      path.join(ODOO_DATA_PATH, 'knowledge/knowledge_article_member.json'),
      'knowledge_article_member',
      {
        id: v => v,
        article_id: parseRelation,
        partner_id: parseRelation,
        permission: v => v
      }
    );

    // 31e. Knowledge Covers
    this.importFile(
      path.join(ODOO_DATA_PATH, 'knowledge/knowledge_cover.json'),
      'knowledge_cover',
      {
        id: v => v,
        attachment_id: parseRelation,
        cover_image_url: v => v
      }
    );

    // 32. UTM Campaigns
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/utm_campaign.json'),
      'utm_campaign',
      {
        id: v => v,
        name: v => v,
        title: v => v
      }
    );

    // 32b. UTM Mediums
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/utm_medium.json'),
      'utm_medium',
      {
        id: v => v,
        name: v => v,
        active: parseBoolean
      }
    );

    // 32c. UTM Sources
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/utm_source.json'),
      'utm_source',
      {
        id: v => v,
        name: v => v
      }
    );

    // 32d. Mailing Lists
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/mailing_list.json'),
      'mailing_list',
      {
        id: v => v,
        name: v => v,
        active: parseBoolean,
        is_public: parseBoolean,
        contact_count: v => v
      }
    );

    // 32e. Mailing Campaigns
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/mailing_mailing.json'),
      'mailing_mailing',
      {
        id: v => v,
        subject: v => v,
        email_from: v => v,
        mailing_type: v => v,
        state: v => v,
        sent_date: parseDate,
        schedule_date: parseDate,
        mailing_model_id: parseRelation,
        contact_list_ids: v => Array.isArray(v) ? v.join(',') : v,
        campaign_id: parseRelation,
        source_id: parseRelation,
        medium_id: parseRelation
      }
    );

    // 33. Mailing Contacts
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/mailing_contact.json'),
      'mailing_contact',
      {
        id: v => v,
        name: v => v,
        email: v => v,
        email_normalized: v => v,
        is_blacklisted: parseBoolean,
        list_ids: v => Array.isArray(v) ? v.join(',') : v
      }
    );

    // 34. Mailing Traces (large)
    console.log('\n📧 Processing mailing traces...');
    this.importFile(
      path.join(ODOO_DATA_PATH, 'email_marketing/mailing_trace.json'),
      'mailing_trace',
      {
        id: v => v,
        mailing_id: parseRelation,
        contact_id: parseRelation,
        state: v => v,
        sent_datetime: parseDate,
        open_datetime: parseDate,
        click_datetime: parseDate,
        campaign_id: parseRelation,
        source_id: parseRelation,
        medium_id: parseRelation
      }
    );

    // 35. Documents System
    console.log('\n📄 Processing documents...');
    this.importFile(
      path.join(ODOO_DATA_PATH, 'documents/documents_document.json'),
      'documents_document',
      {
        id: v => v,
        name: v => v,
        type: v => v,
        url: v => v,
        datas_fname: v => v,
        mimetype: v => v,
        file_size: v => v,
        checksum: v => v,
        folder_id: parseRelation,
        owner_id: parseRelation,
        partner_id: parseRelation,
        create_date: parseDate,
        active: parseBoolean
      }
    );

    // 35b. Documents Tags
    this.importFile(
      path.join(ODOO_DATA_PATH, 'documents/documents_tag.json'),
      'documents_tag',
      {
        id: v => v,
        name: v => v,
        color: v => v,
        facet_id: parseRelation
      }
    );

    // ============================================================
    // NEW TABLES FROM GAP ANALYSIS
    // ============================================================

    // 36. Accounting
    console.log('\n💰 Processing accounting...');

    this.importFile(
      path.join(ODOO_DATA_PATH, 'accounting/account_account.json'),
      'account_account',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        account_type: v => v,
        reconcile: parseBoolean,
        deprecated: parseBoolean,
        currency_id: parseRelation,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'accounting/account_journal.json'),
      'account_journal',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        type: v => v,
        company_id: parseRelation,
        currency_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'accounting/account_move.json'),
      'account_move',
      {
        id: v => v,
        name: v => v,
        move_type: v => v,
        partner_id: parseRelation,
        date: parseDate,
        invoice_date: parseDate,
        invoice_date_due: parseDate,
        journal_id: parseRelation,
        currency_id: parseRelation,
        amount_untaxed: v => v,
        amount_tax: v => v,
        amount_total: v => v,
        amount_residual: v => v,
        state: v => v,
        payment_state: v => v,
        ref: v => v,
        invoice_origin: v => v,
        narration: v => v,
        company_id: parseRelation,
        create_date: parseDate
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'accounting/account_move_line.json'),
      'account_move_line',
      {
        id: v => v,
        move_id: parseRelation,
        account_id: parseRelation,
        journal_id: parseRelation,
        partner_id: parseRelation,
        product_id: parseRelation,
        name: v => v,
        date: parseDate,
        quantity: v => v,
        price_unit: v => v,
        price_subtotal: v => v,
        price_total: v => v,
        debit: v => v,
        credit: v => v,
        balance: v => v,
        amount_residual: v => v,
        currency_id: parseRelation,
        company_id: parseRelation
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'accounting/account_payment.json'),
      'account_payment',
      {
        id: v => v,
        name: v => v,
        partner_id: parseRelation,
        amount: v => v,
        currency_id: parseRelation,
        payment_type: v => v,
        partner_type: v => v,
        payment_method_id: parseRelation,
        journal_id: parseRelation,
        destination_journal_id: parseRelation,
        state: v => v,
        date: parseDate,
        ref: v => v,
        company_id: parseRelation
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'timesheets/account_analytic_account.json'),
      'account_analytic_account',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        company_id: parseRelation,
        partner_id: parseRelation,
        active: parseBoolean
      }
    );

    // 37. Time Off
    console.log('\n🏖️  Processing time off...');

    this.importFile(
      path.join(ODOO_DATA_PATH, 'time_off/hr_leave_type.json'),
      'hr_leave_type',
      {
        id: v => v,
        name: v => v,
        color: v => v,
        icon: v => v,
        allocation_type: v => v,
        validity_start: parseDate,
        validity_stop: parseDate,
        max_leaves: v => v,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'time_off/hr_leave.json'),
      'hr_leave',
      {
        id: v => v,
        name: v => v,
        employee_id: parseRelation,
        holiday_status_id: parseRelation,
        date_from: parseDate,
        date_to: parseDate,
        number_of_days: v => v,
        duration_display: v => v,
        state: v => v,
        request_date_from: parseDate,
        request_date_to: parseDate,
        approver_id: parseRelation,
        notes: v => v,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'time_off/hr_leave_allocation.json'),
      'hr_leave_allocation',
      {
        id: v => v,
        name: v => v,
        employee_id: parseRelation,
        holiday_status_id: parseRelation,
        number_of_days: v => v,
        state: v => v,
        date_from: parseDate,
        date_to: parseDate,
        approver_id: parseRelation,
        notes: v => v,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    // 38. Users
    console.log('\n👥 Processing users...');

    this.importFile(
      path.join(ODOO_DATA_PATH, 'users/res_users.json'),
      'res_users',
      {
        id: v => v,
        name: v => v,
        login: v => v,
        email: v => v,
        partner_id: parseRelation,
        company_id: parseRelation,
        signature: v => v,
        notification_type: v => v,
        odoobot_state: v => v,
        active: parseBoolean,
        create_date: parseDate
      }
    );

    // 39. Purchase (conditional - only if module installed)
    console.log('\n🛒 Processing purchase orders...');

    this.importFile(
      path.join(ODOO_DATA_PATH, 'purchase/purchase_order.json'),
      'purchase_order',
      {
        id: v => v,
        name: v => v,
        partner_id: parseRelation,
        partner_ref: v => v,
        user_id: parseRelation,
        company_id: parseRelation,
        currency_id: parseRelation,
        date_order: parseDate,
        date_planned: parseDate,
        date_approve: parseDate,
        amount_untaxed: v => v,
        amount_tax: v => v,
        amount_total: v => v,
        state: v => v,
        invoice_status: v => v,
        notes: v => v,
        create_date: parseDate
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'purchase/purchase_order_line.json'),
      'purchase_order_line',
      {
        id: v => v,
        order_id: parseRelation,
        product_id: parseRelation,
        name: v => v,
        product_qty: v => v,
        product_uom: parseRelation,
        price_unit: v => v,
        price_subtotal: v => v,
        price_total: v => v,
        date_planned: parseDate,
        state: v => v
      }
    );

    // 40. Inventory/Stock (conditional - only if module installed)
    console.log('\n📦 Processing inventory...');

    this.importFile(
      path.join(ODOO_DATA_PATH, 'inventory/stock_location.json'),
      'stock_location',
      {
        id: v => v,
        name: v => v,
        complete_name: v => v,
        usage: v => v,
        location_id: parseRelation,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'inventory/stock_warehouse.json'),
      'stock_warehouse',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        company_id: parseRelation,
        partner_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'inventory/stock_picking_type.json'),
      'stock_picking_type',
      {
        id: v => v,
        name: v => v,
        code: v => v,
        sequence_code: v => v,
        warehouse_id: parseRelation,
        default_location_src_id: parseRelation,
        default_location_dest_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'inventory/stock_picking.json'),
      'stock_picking',
      {
        id: v => v,
        name: v => v,
        picking_type_id: parseRelation,
        location_id: parseRelation,
        location_dest_id: parseRelation,
        partner_id: parseRelation,
        scheduled_date: parseDate,
        date_done: parseDate,
        origin: v => v,
        state: v => v,
        company_id: parseRelation
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'inventory/stock_move.json'),
      'stock_move',
      {
        id: v => v,
        name: v => v,
        picking_id: parseRelation,
        product_id: parseRelation,
        product_uom_qty: v => v,
        product_uom: parseRelation,
        location_id: parseRelation,
        location_dest_id: parseRelation,
        date: parseDate,
        date_deadline: parseDate,
        state: v => v,
        origin: v => v,
        company_id: parseRelation
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'inventory/stock_move_line.json'),
      'stock_move_line',
      {
        id: v => v,
        move_id: parseRelation,
        picking_id: parseRelation,
        product_id: parseRelation,
        product_uom_qty: v => v,
        qty_done: v => v,
        product_uom_id: parseRelation,
        location_id: parseRelation,
        location_dest_id: parseRelation,
        lot_id: parseRelation,
        state: v => v
      }
    );

    // 41. Helpdesk (conditional - only if module installed)
    console.log('\n🎫 Processing helpdesk...');

    this.importFile(
      path.join(ODOO_DATA_PATH, 'helpdesk/helpdesk_team.json'),
      'helpdesk_team',
      {
        id: v => v,
        name: v => v,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'helpdesk/helpdesk_stage.json'),
      'helpdesk_stage',
      {
        id: v => v,
        name: v => v,
        sequence: v => v,
        fold: parseBoolean,
        team_ids: v => v
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'helpdesk/helpdesk_tag.json'),
      'helpdesk_tag',
      {
        id: v => v,
        name: v => v,
        color: v => v
      }
    );

    this.importFile(
      path.join(ODOO_DATA_PATH, 'helpdesk/helpdesk_ticket.json'),
      'helpdesk_ticket',
      {
        id: v => v,
        name: v => v,
        team_id: parseRelation,
        stage_id: parseRelation,
        partner_id: parseRelation,
        user_id: parseRelation,
        priority: v => v,
        description: v => v,
        create_date: parseDate,
        close_date: parseDate,
        company_id: parseRelation,
        active: parseBoolean
      }
    );

    // Create summary tables for performance
    console.log('\n📊 Creating summary tables...');
    this.createSummaryTables();

    const duration = ((Date.now() - startTime) / 1000).toFixed(1);
    console.log(`\n✨ Import Complete!`);
    console.log(`   Files processed: ${this.stats.filesProcessed}`);
    console.log(`   Total records: ${this.stats.recordsInserted.toLocaleString()}`);
    console.log(`   Duration: ${duration}s`);
    
    if (this.stats.errors.length > 0) {
      console.log(`\n⚠️  Errors: ${this.stats.errors.length}`);
      this.stats.errors.forEach(e => console.log(`   - ${e.file}: ${e.error}`));
    }
  }

  createSummaryTables() {
    // Monthly timesheet summary
    this.db.exec(`
      INSERT INTO timesheet_summary (year, month, employee_id, project_id, total_hours, total_amount, entry_count)
      SELECT 
        strftime('%Y', date) as year,
        strftime('%m', date) as month,
        employee_id,
        project_id,
        SUM(unit_amount) as total_hours,
        SUM(amount) as total_amount,
        COUNT(*) as entry_count
      FROM account_analytic_line
      GROUP BY year, month, employee_id, project_id
    `);
    console.log('✅ Timesheet summary created');
  }

  close() {
    this.db.close();
  }
}

// Run import
const importer = new Importer();
importer.initSchema();
importer.importAll().then(() => {
  importer.close();
  process.exit(0);
}).catch(err => {
  console.error('Import failed:', err);
  importer.close();
  process.exit(1);
});
