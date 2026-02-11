import db from '../database/db.js';

class ExpenseModel {
  getAll(options = {}) {
    const { limit = 100, offset = 0, state, employee_id } = options;

    let sql = `
      SELECT
        e.*,
        emp.name as employee_name,
        prod.name as product_name,
        sheet.name as sheet_name,
        sheet.state as sheet_state
      FROM hr_expense e
      LEFT JOIN hr_employee emp ON e.employee_id = emp.id
      LEFT JOIN product_product prod ON e.product_id = prod.id
      LEFT JOIN hr_expense_sheet sheet ON e.sheet_id = sheet.id
      WHERE 1=1
    `;

    const params = [];

    if (state) {
      sql += ' AND sheet.state = ?';
      params.push(state);
    }

    if (employee_id) {
      sql += ' AND e.employee_id = ?';
      params.push(employee_id);
    }

    sql += ' ORDER BY e.date DESC, e.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getSheets(options = {}) {
    const { limit = 50, offset = 0, state } = options;

    let sql = `
      SELECT
        s.*,
        emp.name as employee_name,
        COUNT(e.id) as expense_count
      FROM hr_expense_sheet s
      LEFT JOIN hr_employee emp ON s.employee_id = emp.id
      LEFT JOIN hr_expense e ON e.sheet_id = s.id
      WHERE 1=1
    `;

    const params = [];

    if (state) {
      sql += ' AND s.state = ?';
      params.push(state);
    }

    sql += ' GROUP BY s.id ORDER BY s.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM hr_expense) as total_expenses,
        (SELECT COUNT(*) FROM hr_expense_sheet) as total_sheets,
        (SELECT COUNT(*) FROM hr_expense_sheet WHERE state = 'approve') as approved_sheets,
        (SELECT COUNT(*) FROM hr_expense_sheet WHERE state = 'post') as posted_sheets,
        (SELECT SUM(total_amount) FROM hr_expense) as total_amount,
        (SELECT SUM(total_amount) FROM hr_expense_sheet WHERE state = 'approve') as approved_amount
    `).get();
  }
}

export default new ExpenseModel();
