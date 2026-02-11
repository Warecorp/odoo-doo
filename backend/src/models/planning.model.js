import db from '../database/db.js';

class PlanningModel {
  getSlots(options = {}) {
    const { 
      start_date, 
      end_date, 
      employee_id, 
      role_id,
      limit = 500
    } = options;

    let sql = `
      SELECT 
        s.*,
        e.name as employee_name,
        e.avatar_128 as employee_avatar,
        r.name as role_name
      FROM planning_slot s
      LEFT JOIN hr_employee e ON s.employee_id = e.id
      LEFT JOIN planning_role r ON s.role_id = r.id
      WHERE 1=1
    `;
    
    const params = [];

    if (start_date && end_date) {
      sql += ' AND s.start_datetime >= ? AND s.end_datetime <= ?';
      params.push(start_date, end_date);
    }

    if (employee_id) {
      sql += ' AND s.employee_id = ?';
      params.push(employee_id);
    }

    if (role_id) {
      sql += ' AND s.role_id = ?';
      params.push(role_id);
    }

    sql += ' ORDER BY s.start_datetime LIMIT ?';
    params.push(limit);

    return db.get().prepare(sql).all(...params);
  }

  getCalendarData(options = {}) {
    const { start_date, end_date, employee_id } = options;

    const slots = this.getSlots({ start_date, end_date, employee_id, limit: 1000 });
    
    // Transform to FullCalendar format
    return slots.map(slot => {
      // Build title with employee name and role
      const parts = [];
      if (slot.employee_name) parts.push(slot.employee_name);
      if (slot.role_name) parts.push(slot.role_name);
      const title = parts.length > 0 ? parts.join(' - ') : (slot.name || 'Shift');

      return {
        id: slot.id,
        title: title,
        start: slot.start_datetime,
        end: slot.end_datetime,
        extendedProps: {
          employee_id: slot.employee_id,
          employee_name: slot.employee_name,
          employee_avatar: slot.employee_avatar,
          role_id: slot.role_id,
          role_name: slot.role_name,
          was_copied: slot.was_copied
        },
        backgroundColor: slot.color ? `hsl(${slot.color * 30}, 70%, 50%)` : undefined
      };
    });
  }

  getRoles() {
    return db.get().prepare(`
      SELECT * FROM planning_role
      ORDER BY name
    `).all();
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM planning_slot) as total_slots,
        (SELECT COUNT(DISTINCT employee_id) FROM planning_slot) as unique_employees,
        (SELECT COUNT(*) FROM planning_role) as total_roles,
        (SELECT COUNT(*) FROM planning_slot WHERE was_copied = 1) as recurring_instances
    `).get();
  }
}

export default new PlanningModel();
