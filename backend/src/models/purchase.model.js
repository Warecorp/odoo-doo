import db from '../database/db.js';

class PurchaseModel {
  getAll(options = {}) {
    const { limit = 100, offset = 0, state, partner_id, date_from, date_to } = options;

    let sql = `
      SELECT
        po.*,
        p.name as partner_name
      FROM purchase_order po
      LEFT JOIN res_partner p ON po.partner_id = p.id
      WHERE 1=1
    `;

    const params = [];

    if (state) {
      sql += ' AND po.state = ?';
      params.push(state);
    }

    if (partner_id) {
      sql += ' AND po.partner_id = ?';
      params.push(partner_id);
    }

    if (date_from) {
      sql += ' AND po.date_order >= ?';
      params.push(date_from);
    }

    if (date_to) {
      sql += ' AND po.date_order <= ?';
      params.push(date_to);
    }

    sql += ' ORDER BY po.date_order DESC, po.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    const order = db.get().prepare(`
      SELECT
        po.*,
        p.name as partner_name,
        p.email as partner_email
      FROM purchase_order po
      LEFT JOIN res_partner p ON po.partner_id = p.id
      WHERE po.id = ?
    `).get(id);

    if (!order) return null;

    // Get order lines
    const lines = db.get().prepare(`
      SELECT
        l.*,
        prod.name as product_name,
        prod.default_code as product_code
      FROM purchase_order_line l
      LEFT JOIN product_product prod ON l.product_id = prod.id
      WHERE l.order_id = ?
      ORDER BY l.id
    `).all(id);

    order.lines = lines;
    return order;
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM purchase_order) as total_orders,
        (SELECT COUNT(*) FROM purchase_order WHERE state = 'draft') as draft_orders,
        (SELECT COUNT(*) FROM purchase_order WHERE state = 'purchase') as confirmed_orders,
        (SELECT COALESCE(SUM(amount_total), 0) FROM purchase_order WHERE state IN ('purchase', 'done')) as total_amount
    `).get();
  }
}

export default new PurchaseModel();
