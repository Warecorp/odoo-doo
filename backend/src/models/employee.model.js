import db from '../database/db.js';

class EmployeeModel {
  getAll(options = {}) {
    const { 
      limit = 50, 
      offset = 0, 
      department_id, 
      active = 1,
      search 
    } = options;

    let sql = `
      SELECT 
        e.*,
        d.name as department_name,
        d.complete_name as department_full_name,
        j.name as job_title,
        w.name as work_location,
        p.name as manager_name
      FROM hr_employee e
      LEFT JOIN hr_department d ON e.department_id = d.id
      LEFT JOIN hr_job j ON e.job_id = j.id
      LEFT JOIN hr_work_location w ON e.work_location_id = w.id
      LEFT JOIN hr_employee p ON e.parent_id = p.id
      WHERE 1=1
    `;
    
    const params = [];

    if (active !== null) {
      sql += ' AND e.active = ?';
      params.push(active);
    }

    if (department_id) {
      sql += ' AND e.department_id = ?';
      params.push(department_id);
    }

    if (search) {
      sql += ` AND (e.name LIKE ? OR e.work_email LIKE ? OR j.name LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' ORDER BY e.name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    const employee = db.get().prepare(`
      SELECT
        e.*,
        d.name as department_name,
        d.complete_name as department_full_name,
        j.name as job_title,
        w.name as work_location,
        p.name as manager_name,
        c.name as coach_name,
        comp.name as company_name
      FROM hr_employee e
      LEFT JOIN hr_department d ON e.department_id = d.id
      LEFT JOIN hr_job j ON e.job_id = j.id
      LEFT JOIN hr_work_location w ON e.work_location_id = w.id
      LEFT JOIN hr_employee p ON e.parent_id = p.id
      LEFT JOIN hr_employee c ON e.coach_id = c.id
      LEFT JOIN res_company comp ON e.company_id = comp.id
      WHERE e.id = ?
    `).get(id);

    if (!employee) return null;

    // Get skills
    employee.skills = db.get().prepare(`
      SELECT s.name, s.skill_type_id, st.name as skill_type, es.level_progress
      FROM hr_employee_skill es
      JOIN hr_skill s ON es.skill_id = s.id
      JOIN hr_skill_type st ON s.skill_type_id = st.id
      WHERE es.employee_id = ?
      ORDER BY st.name, s.name
    `).all(id);

    // Get direct reports
    employee.direct_reports = db.get().prepare(`
      SELECT id, name, job_id, work_email, avatar_128
      FROM hr_employee
      WHERE parent_id = ? AND active = 1
      ORDER BY name
    `).all(id);

    // Get timesheet summary (last 30 days)
    employee.timesheet_summary = db.get().prepare(`
      SELECT 
        SUM(unit_amount) as total_hours,
        COUNT(DISTINCT date) as days_logged,
        COUNT(*) as entry_count
      FROM account_analytic_line
      WHERE employee_id = ?
      AND date >= date('now', '-30 days')
    `).get(id);

    // Get contracts
    employee.contracts = db.get().prepare(`
      SELECT * FROM hr_contract
      WHERE employee_id = ?
      ORDER BY date_start DESC
    `).all(id);

    // Get expense sheets
    employee.expense_sheets = db.get().prepare(`
      SELECT * FROM hr_expense_sheet
      WHERE employee_id = ?
      ORDER BY id DESC
      LIMIT 10
    `).all(id);

    // Get planning slots (recent and upcoming)
    employee.planning_slots = db.get().prepare(`
      SELECT
        ps.*,
        pr.name as role_name
      FROM planning_slot ps
      LEFT JOIN planning_role pr ON ps.role_id = pr.id
      WHERE ps.employee_id = ?
      AND (ps.start_datetime >= date('now', '-30 days') OR ps.end_datetime >= date('now'))
      ORDER BY ps.start_datetime DESC
      LIMIT 20
    `).all(id);

    return employee;
  }

  getDepartments() {
    return db.get().prepare(`
      SELECT 
        d.*,
        e.name as manager_name,
        COUNT(emp.id) as employee_count
      FROM hr_department d
      LEFT JOIN hr_employee e ON d.manager_id = e.id
      LEFT JOIN hr_employee emp ON emp.department_id = d.id AND emp.active = 1
      WHERE d.active = 1
      GROUP BY d.id
      ORDER BY d.complete_name
    `).all();
  }

  getOrgChart() {
    const employees = db.get().prepare(`
      SELECT 
        e.id, 
        e.name, 
        e.parent_id,
        e.avatar_128,
        d.name as department_name,
        j.name as job_title
      FROM hr_employee e
      LEFT JOIN hr_department d ON e.department_id = d.id
      LEFT JOIN hr_job j ON e.job_id = j.id
      WHERE e.active = 1
      ORDER BY e.parent_id, e.name
    `).all();

    // Create a set of valid employee IDs to check parent references
    const validIds = new Set(employees.map(e => e.id));

    // Build tree structure - handle null, 0, self-reference, or invalid parent_id as root
    const buildTree = (parentId, visited = new Set()) => {
      // Prevent infinite loops
      if (parentId !== null && visited.has(parentId)) {
        return [];
      }
      
      const newVisited = new Set(visited);
      if (parentId !== null) {
        newVisited.add(parentId);
      }

      return employees
        .filter(e => {
          if (parentId === null) {
            // Root level: null parent, 0 parent, self-reference, or parent doesn't exist
            return e.parent_id === null || 
                   e.parent_id === 0 || 
                   !e.parent_id ||
                   e.parent_id === e.id ||
                   !validIds.has(e.parent_id);
          }
          // Child level: parent matches and is not self
          return e.parent_id === parentId && e.parent_id !== e.id;
        })
        .map(e => ({
          ...e,
          children: buildTree(e.id, newVisited)
        }));
    };

    return buildTree(null);
  }

  getSkillsMatrix() {
    return db.get().prepare(`
      SELECT 
        e.id,
        e.name,
        e.avatar_128,
        d.name as department,
        s.name as skill,
        st.name as skill_type,
        es.level_progress
      FROM hr_employee e
      JOIN hr_employee_skill es ON e.id = es.employee_id
      JOIN hr_skill s ON es.skill_id = s.id
      JOIN hr_skill_type st ON s.skill_type_id = st.id
      LEFT JOIN hr_department d ON e.department_id = d.id
      WHERE e.active = 1
      ORDER BY d.name, e.name, st.name, s.name
    `).all();
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM hr_employee WHERE active = 1) as total_employees,
        (SELECT COUNT(*) FROM hr_department WHERE active = 1) as total_departments,
        (SELECT COUNT(*) FROM hr_job WHERE active = 1) as total_jobs,
        (SELECT COUNT(*) FROM hr_job WHERE no_of_recruitment > 0) as open_positions,
        (SELECT COUNT(DISTINCT work_location_id) FROM hr_employee WHERE active = 1) as locations,
        (SELECT COUNT(*) FROM hr_employee_skill) as total_skill_assignments
    `).get();
  }
}

export default new EmployeeModel();
