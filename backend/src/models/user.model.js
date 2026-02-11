import db from '../database/db.js';

class UserModel {
  getAll(options = {}) {
    const { limit = 100, offset = 0, active } = options;

    let sql = `
      SELECT
        u.*,
        p.name as partner_name,
        p.email as partner_email,
        emp.name as employee_name,
        emp.id as employee_id
      FROM res_users u
      LEFT JOIN res_partner p ON u.partner_id = p.id
      LEFT JOIN hr_employee emp ON emp.user_id = u.id
      WHERE 1=1
    `;

    const params = [];

    if (active !== undefined) {
      sql += ' AND u.active = ?';
      params.push(active ? 1 : 0);
    }

    sql += ' ORDER BY u.name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    return db.get().prepare(`
      SELECT
        u.*,
        p.name as partner_name,
        p.email as partner_email,
        p.phone as partner_phone,
        p.mobile as partner_mobile,
        emp.name as employee_name,
        emp.id as employee_id,
        emp.department_id,
        emp.job_id,
        dept.name as department_name,
        job.name as job_name
      FROM res_users u
      LEFT JOIN res_partner p ON u.partner_id = p.id
      LEFT JOIN hr_employee emp ON emp.user_id = u.id
      LEFT JOIN hr_department dept ON emp.department_id = dept.id
      LEFT JOIN hr_job job ON emp.job_id = job.id
      WHERE u.id = ?
    `).get(id);
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM res_users) as total_users,
        (SELECT COUNT(*) FROM res_users WHERE active = 1) as active_users,
        (SELECT COUNT(*) FROM res_users WHERE active = 0) as inactive_users,
        (SELECT COUNT(DISTINCT u.id) FROM res_users u INNER JOIN hr_employee e ON e.user_id = u.id WHERE u.active = 1) as users_with_employee
    `).get();
  }
}

export default new UserModel();
