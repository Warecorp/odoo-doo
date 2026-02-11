import db from '../database/db.js';

class TimeOffModel {
  getLeaves(options = {}) {
    const { limit = 100, offset = 0, state, employee_id, date_from, date_to } = options;

    let sql = `
      SELECT
        l.*,
        emp.name as employee_name,
        lt.name as leave_type_name,
        lt.color as leave_type_color
      FROM hr_leave l
      LEFT JOIN hr_employee emp ON l.employee_id = emp.id
      LEFT JOIN hr_leave_type lt ON l.holiday_status_id = lt.id
      WHERE 1=1
    `;

    const params = [];

    if (state) {
      sql += ' AND l.state = ?';
      params.push(state);
    }

    if (employee_id) {
      sql += ' AND l.employee_id = ?';
      params.push(employee_id);
    }

    if (date_from) {
      sql += ' AND l.date_to >= ?';
      params.push(date_from);
    }

    if (date_to) {
      sql += ' AND l.date_from <= ?';
      params.push(date_to);
    }

    sql += ' ORDER BY l.date_from DESC, l.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getLeaveTypes() {
    return db.get().prepare(`
      SELECT * FROM hr_leave_type
      WHERE active = 1
      ORDER BY name
    `).all();
  }

  getCalendarData(options = {}) {
    const { date_from, date_to, employee_id } = options;

    let sql = `
      SELECT
        l.id,
        l.name as title,
        l.date_from as start,
        l.date_to as end,
        l.state,
        emp.name as employee_name,
        lt.name as leave_type_name,
        lt.color as backgroundColor
      FROM hr_leave l
      LEFT JOIN hr_employee emp ON l.employee_id = emp.id
      LEFT JOIN hr_leave_type lt ON l.holiday_status_id = lt.id
      WHERE l.state != 'refuse'
    `;

    const params = [];

    if (employee_id) {
      sql += ' AND l.employee_id = ?';
      params.push(employee_id);
    }

    if (date_from) {
      sql += ' AND l.date_to >= ?';
      params.push(date_from);
    }

    if (date_to) {
      sql += ' AND l.date_from <= ?';
      params.push(date_to);
    }

    sql += ' ORDER BY l.date_from';

    const leaves = db.get().prepare(sql).all(...params);

    // Format for FullCalendar
    return leaves.map(leave => ({
      ...leave,
      // Generate display title
      title: `${leave.employee_name} - ${leave.leave_type_name}`,
      // Map state to calendar event properties
      classNames: [`leave-${leave.state}`],
      // Convert color to hex if it's a number (Odoo uses integer colors)
      backgroundColor: leave.backgroundColor ? `hsl(${leave.backgroundColor * 360 / 12}, 70%, 60%)` : '#6366f1'
    }));
  }

  getAllocations(options = {}) {
    const { limit = 100, offset = 0, employee_id } = options;

    let sql = `
      SELECT
        a.*,
        emp.name as employee_name,
        lt.name as leave_type_name
      FROM hr_leave_allocation a
      LEFT JOIN hr_employee emp ON a.employee_id = emp.id
      LEFT JOIN hr_leave_type lt ON a.holiday_status_id = lt.id
      WHERE 1=1
    `;

    const params = [];

    if (employee_id) {
      sql += ' AND a.employee_id = ?';
      params.push(employee_id);
    }

    sql += ' ORDER BY a.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM hr_leave) as total_requests,
        (SELECT COUNT(*) FROM hr_leave WHERE state = 'validate') as approved,
        (SELECT COUNT(*) FROM hr_leave WHERE state = 'confirm') as pending,
        (SELECT COUNT(*) FROM hr_leave WHERE state = 'refuse') as rejected,
        (SELECT COALESCE(SUM(number_of_days), 0) FROM hr_leave WHERE state = 'validate') as total_days_taken,
        (SELECT COUNT(*) FROM hr_leave_allocation) as total_allocations,
        (SELECT COALESCE(SUM(number_of_days), 0) FROM hr_leave_allocation WHERE state = 'validate') as total_days_allocated,
        (SELECT COUNT(DISTINCT employee_id) FROM hr_leave_allocation) as employees_with_allocations
    `).get();
  }

  getEmployeeTimeOff(employeeId) {
    // Get employee info
    const employee = db.get().prepare(`
      SELECT * FROM hr_employee WHERE id = ?
    `).get(employeeId);

    if (!employee) return null;

    // Get allocations for this employee
    const allocations = db.get().prepare(`
      SELECT
        a.*,
        lt.name as leave_type_name,
        lt.color as leave_type_color
      FROM hr_leave_allocation a
      LEFT JOIN hr_leave_type lt ON a.holiday_status_id = lt.id
      WHERE a.employee_id = ?
      ORDER BY a.date_from DESC
    `).all(employeeId);

    // Get leave requests for this employee
    const leaves = db.get().prepare(`
      SELECT
        l.*,
        lt.name as leave_type_name,
        lt.color as leave_type_color
      FROM hr_leave l
      LEFT JOIN hr_leave_type lt ON l.holiday_status_id = lt.id
      WHERE l.employee_id = ?
      ORDER BY l.date_from DESC
    `).all(employeeId);

    // Calculate summary by leave type
    const summary = db.get().prepare(`
      SELECT
        lt.name as leave_type_name,
        lt.color,
        COALESCE(SUM(a.number_of_days), 0) as allocated_days,
        COALESCE((SELECT SUM(l.number_of_days)
                  FROM hr_leave l
                  WHERE l.employee_id = ?
                    AND l.holiday_status_id = lt.id
                    AND l.state = 'validate'), 0) as used_days
      FROM hr_leave_type lt
      LEFT JOIN hr_leave_allocation a ON a.holiday_status_id = lt.id AND a.employee_id = ?
      WHERE lt.active = 1
      GROUP BY lt.id, lt.name, lt.color
      HAVING allocated_days > 0 OR used_days > 0
      ORDER BY lt.name
    `).all(employeeId, employeeId);

    return {
      employee,
      allocations,
      leaves,
      summary
    };
  }

  getStatsByType() {
    return db.get().prepare(`
      SELECT
        lt.name as leave_type,
        lt.color,
        COUNT(l.id) as request_count,
        COALESCE(SUM(CASE WHEN l.state = 'validate' THEN l.number_of_days ELSE 0 END), 0) as days_taken
      FROM hr_leave_type lt
      LEFT JOIN hr_leave l ON l.holiday_status_id = lt.id
      WHERE lt.active = 1
      GROUP BY lt.id, lt.name, lt.color
      ORDER BY request_count DESC
    `).all();
  }
}

export default new TimeOffModel();
