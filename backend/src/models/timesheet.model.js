import db from '../database/db.js';

class TimesheetModel {
  getAll(options = {}) {
    const { 
      limit = 100, 
      offset = 0,
      employee_id,
      project_id,
      task_id,
      start_date,
      end_date,
      search
    } = options;

    let sql = `
      SELECT 
        t.*,
        e.name as employee_name,
        e.avatar_128 as employee_avatar,
        p.name as project_name,
        pt.name as task_name,
        pr.name as partner_name
      FROM account_analytic_line t
      LEFT JOIN hr_employee e ON t.employee_id = e.id
      LEFT JOIN project_project p ON t.project_id = p.id
      LEFT JOIN project_task pt ON t.task_id = pt.id
      LEFT JOIN res_partner pr ON t.partner_id = pr.id
      WHERE t.unit_amount > 0
    `;
    
    const params = [];

    if (employee_id) {
      sql += ' AND t.employee_id = ?';
      params.push(employee_id);
    }

    if (project_id) {
      sql += ' AND t.project_id = ?';
      params.push(project_id);
    }

    if (task_id) {
      sql += ' AND t.task_id = ?';
      params.push(task_id);
    }

    if (start_date) {
      sql += ' AND t.date >= ?';
      params.push(start_date);
    }

    if (end_date) {
      sql += ' AND t.date <= ?';
      params.push(end_date);
    }

    if (search) {
      sql += ` AND (t.name LIKE ? OR e.name LIKE ? OR p.name LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' ORDER BY t.date DESC, t.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getCalendarData(options = {}) {
    const { start_date, end_date, employee_id, project_id } = options;

    let sql = `
      SELECT
        t.id,
        t.name as title,
        t.date,
        t.unit_amount,
        t.amount,
        t.employee_id,
        e.name as employee_name,
        e.avatar_128 as employee_avatar,
        t.project_id,
        p.name as project_name,
        t.task_id,
        pt.name as task_name,
        t.partner_id,
        pr.name as partner_name
      FROM account_analytic_line t
      LEFT JOIN hr_employee e ON t.employee_id = e.id
      LEFT JOIN project_project p ON t.project_id = p.id
      LEFT JOIN project_task pt ON t.task_id = pt.id
      LEFT JOIN res_partner pr ON t.partner_id = pr.id
      WHERE t.date BETWEEN ? AND ?
        AND t.unit_amount > 0
    `;
    
    const params = [start_date, end_date];

    if (employee_id) {
      sql += ' AND t.employee_id = ?';
      params.push(employee_id);
    }

    if (project_id) {
      sql += ' AND t.project_id = ?';
      params.push(project_id);
    }

    return db.get().prepare(sql).all(...params);
  }

  getSummaryByEmployee(options = {}) {
    const { start_date, end_date } = options;
    
    return db.get().prepare(`
      SELECT 
        e.id as employee_id,
        e.name as employee_name,
        e.avatar_128,
        d.name as department,
        SUM(t.unit_amount) as total_hours,
        SUM(t.amount) as total_amount,
        COUNT(DISTINCT t.date) as days_logged,
        COUNT(*) as entry_count
      FROM hr_employee e
      LEFT JOIN account_analytic_line t ON e.id = t.employee_id
        AND t.date BETWEEN ? AND ?
      LEFT JOIN hr_department d ON e.department_id = d.id
      WHERE e.active = 1
      GROUP BY e.id
      ORDER BY total_hours DESC
    `).all(start_date, end_date);
  }

  getSummaryByProject(options = {}) {
    const { start_date, end_date } = options;
    
    return db.get().prepare(`
      SELECT 
        p.id as project_id,
        p.name as project_name,
        pr.name as partner_name,
        SUM(t.unit_amount) as total_hours,
        SUM(t.amount) as total_amount,
        COUNT(DISTINCT t.employee_id) as employee_count,
        COUNT(*) as entry_count
      FROM project_project p
      LEFT JOIN account_analytic_line t ON p.id = t.project_id
        AND t.date BETWEEN ? AND ?
      LEFT JOIN res_partner pr ON p.partner_id = pr.id
      WHERE p.active = 1
      GROUP BY p.id
      HAVING total_hours > 0
      ORDER BY total_hours DESC
    `).all(start_date, end_date);
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM account_analytic_line) as total_entries,
        (SELECT SUM(unit_amount) FROM account_analytic_line) as total_hours,
        (SELECT SUM(amount) FROM account_analytic_line) as total_amount,
        (SELECT COUNT(DISTINCT employee_id) FROM account_analytic_line) as unique_employees,
        (SELECT COUNT(DISTINCT project_id) FROM account_analytic_line WHERE project_id IS NOT NULL) as unique_projects,
        (SELECT MIN(date) FROM account_analytic_line) as earliest_date,
        (SELECT MAX(date) FROM account_analytic_line) as latest_date
    `).get();
  }

  getWeeklyTrends(weeks = 12) {
    return db.get().prepare(`
      SELECT 
        strftime('%Y-%W', date) as week,
        strftime('%Y', date) || '-W' || strftime('%W', date) as week_label,
        SUM(unit_amount) as total_hours,
        COUNT(DISTINCT employee_id) as active_employees,
        COUNT(*) as entry_count
      FROM account_analytic_line
      WHERE date >= date('now', '-${weeks} weeks')
      GROUP BY week
      ORDER BY week
    `).all();
  }
}

export default new TimesheetModel();
