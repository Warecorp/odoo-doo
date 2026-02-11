import db from '../database/db.js';

class SaleModel {
  getAll(options = {}) {
    const { limit = 50, offset = 0, state, search } = options;

    let sql = `
      SELECT
        s.*,
        p.name as partner_name,
        l.name as opportunity_name,
        u.name as user_name
      FROM sale_order s
      LEFT JOIN res_partner p ON s.partner_id = p.id
      LEFT JOIN crm_lead l ON s.opportunity_id = l.id
      LEFT JOIN hr_employee u ON s.user_id = u.id
      WHERE 1=1
    `;
    
    const params = [];

    if (state) {
      sql += ' AND s.state = ?';
      params.push(state);
    }

    if (search) {
      sql += ' AND (s.name LIKE ? OR p.name LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like);
    }

    sql += ' ORDER BY s.date_order DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    const order = db.get().prepare(`
      SELECT
        s.*,
        p.name as partner_name,
        p.email as partner_email,
        p.phone as partner_phone,
        l.name as opportunity_name,
        u.name as salesperson_name
      FROM sale_order s
      LEFT JOIN res_partner p ON s.partner_id = p.id
      LEFT JOIN crm_lead l ON s.opportunity_id = l.id
      LEFT JOIN hr_employee u ON s.user_id = u.id
      WHERE s.id = ?
    `).get(id);

    if (!order) return null;

    order.lines = db.get().prepare(`
      SELECT
        sol.*,
        pp.name as product_name
      FROM sale_order_line sol
      LEFT JOIN product_product pp ON sol.product_id = pp.id
      WHERE sol.order_id = ?
      ORDER BY sol.id
    `).all(id);

    return order;
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM sale_order) as total_orders,
        (SELECT COUNT(*) FROM sale_order WHERE state = 'sale') as confirmed_orders,
        (SELECT COUNT(*) FROM sale_order WHERE state = 'draft') as draft_orders,
        (SELECT SUM(amount_total) FROM sale_order WHERE state != 'cancel') as total_revenue,
        (SELECT COUNT(DISTINCT partner_id) FROM sale_order) as unique_customers
    `).get();
  }
}

export default new SaleModel();
