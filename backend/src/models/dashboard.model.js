import db from '../database/db.js';

class DashboardModel {
  getOverview() {
    return db.get().prepare(`
      SELECT
        -- HR Stats
        (SELECT COUNT(*) FROM hr_employee WHERE active = 1) as total_employees,
        (SELECT COUNT(*) FROM hr_department WHERE active = 1) as total_departments,
        (SELECT COUNT(*) FROM hr_job WHERE no_of_recruitment > 0) as open_positions,
        
        -- Project Stats
        (SELECT COUNT(*) FROM project_project WHERE active = 1) as active_projects,
        (SELECT COUNT(*) FROM project_task WHERE active = 1 AND state != 'done') as open_tasks,
        (SELECT COUNT(*) FROM project_task WHERE active = 1 AND date_deadline < date('now') AND state != 'done') as overdue_tasks,
        
        -- Timesheet Stats (this month)
        (SELECT COALESCE(SUM(unit_amount), 0) FROM account_analytic_line 
         WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')) as hours_this_month,
        (SELECT COUNT(DISTINCT employee_id) FROM account_analytic_line 
         WHERE strftime('%Y-%m', date) = strftime('%Y-%m', 'now')) as active_timesheet_employees,
        
        -- CRM Stats
        (SELECT COUNT(*) FROM crm_lead WHERE type = 'opportunity' AND active = 1) as open_opportunities,
        (SELECT COALESCE(SUM(expected_revenue), 0) FROM crm_lead WHERE type = 'opportunity' AND active = 1) as total_pipeline,
        
        -- Recent Activity
        (SELECT COUNT(*) FROM account_analytic_line WHERE date >= date('now', '-7 days')) as entries_this_week,
        (SELECT COUNT(*) FROM project_task WHERE create_date >= datetime('now', '-7 days')) as tasks_created_this_week
    `).get();
  }

  getRecentActivity() {
    const timesheets = db.get().prepare(`
      SELECT 
        'timesheet' as type,
        t.id,
        t.name as description,
        t.date,
        e.name as user,
        t.unit_amount as value,
        'hours' as unit
      FROM account_analytic_line t
      JOIN hr_employee e ON t.employee_id = e.id
      ORDER BY t.date DESC, t.id DESC
      LIMIT 10
    `).all();

    const tasks = db.get().prepare(`
      SELECT 
        'task' as type,
        t.id,
        t.name as description,
        date(t.create_date) as date,
        e.name as user,
        p.name as context,
        'created' as action
      FROM project_task t
      JOIN hr_employee e ON t.user_id = e.id
      JOIN project_project p ON t.project_id = p.id
      ORDER BY t.create_date DESC
      LIMIT 10
    `).all();

    return [...timesheets, ...tasks].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 10);
  }

  getTopEmployeesByHours(limit = 5) {
    return db.get().prepare(`
      SELECT 
        e.id,
        e.name,
        e.avatar_128,
        d.name as department,
        SUM(t.unit_amount) as hours
      FROM hr_employee e
      JOIN account_analytic_line t ON e.id = t.employee_id
      LEFT JOIN hr_department d ON e.department_id = d.id
      WHERE t.date >= date('now', '-30 days')
      AND e.active = 1
      GROUP BY e.id
      ORDER BY hours DESC
      LIMIT ?
    `).all(limit);
  }

  getTopProjectsByHours(limit = 5) {
    return db.get().prepare(`
      SELECT 
        p.id,
        p.name,
        pr.name as partner,
        SUM(t.unit_amount) as hours,
        p.task_count,
        p.open_task_count
      FROM project_project p
      JOIN account_analytic_line t ON p.id = t.project_id
      LEFT JOIN res_partner pr ON p.partner_id = pr.id
      WHERE t.date >= date('now', '-30 days')
      AND p.active = 1
      GROUP BY p.id
      ORDER BY hours DESC
      LIMIT ?
    `).all(limit);
  }

  getPipelineSummary() {
    return db.get().prepare(`
      SELECT
        s.name as stage,
        COUNT(l.id) as count,
        SUM(l.expected_revenue) as revenue
      FROM crm_stage s
      LEFT JOIN crm_lead l ON s.id = l.stage_id
        AND l.type = 'opportunity'
        AND l.active = 1
      GROUP BY s.id
      ORDER BY s.sequence
    `).all();
  }

  getDepartmentDistribution() {
    return db.get().prepare(`
      SELECT
        d.name,
        COUNT(e.id) as count,
        COUNT(CASE WHEN e.active = 1 THEN 1 END) as active_count
      FROM hr_department d
      LEFT JOIN hr_employee e ON d.id = e.department_id
      GROUP BY d.id
      HAVING count > 0
      ORDER BY count DESC
    `).all();
  }
}

export default new DashboardModel();
