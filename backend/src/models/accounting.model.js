import db from '../database/db.js';

class AccountingModel {
  getInvoices(options = {}) {
    const { limit = 100, offset = 0, move_type, state, date_from, date_to, partner_id } = options;

    let sql = `
      SELECT
        m.*,
        p.name as partner_name,
        j.name as journal_name,
        j.type as journal_type
      FROM account_move m
      LEFT JOIN res_partner p ON m.partner_id = p.id
      LEFT JOIN account_journal j ON m.journal_id = j.id
      WHERE 1=1
    `;

    const params = [];

    if (move_type) {
      sql += ' AND m.move_type = ?';
      params.push(move_type);
    }

    if (state) {
      sql += ' AND m.state = ?';
      params.push(state);
    }

    if (partner_id) {
      sql += ' AND m.partner_id = ?';
      params.push(partner_id);
    }

    if (date_from) {
      sql += ' AND m.date >= ?';
      params.push(date_from);
    }

    if (date_to) {
      sql += ' AND m.date <= ?';
      params.push(date_to);
    }

    sql += ' ORDER BY m.date DESC, m.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getInvoiceById(id) {
    const invoice = db.get().prepare(`
      SELECT
        m.*,
        p.name as partner_name,
        p.email as partner_email,
        j.name as journal_name,
        j.type as journal_type
      FROM account_move m
      LEFT JOIN res_partner p ON m.partner_id = p.id
      LEFT JOIN account_journal j ON m.journal_id = j.id
      WHERE m.id = ?
    `).get(id);

    if (!invoice) return null;

    // Get invoice lines
    const lines = db.get().prepare(`
      SELECT
        l.*,
        a.name as account_name,
        a.code as account_code,
        prod.name as product_name
      FROM account_move_line l
      LEFT JOIN account_account a ON l.account_id = a.id
      LEFT JOIN product_product prod ON l.product_id = prod.id
      WHERE l.move_id = ?
      ORDER BY l.id
    `).all(id);

    invoice.lines = lines;
    return invoice;
  }

  getPayments(options = {}) {
    const { limit = 100, offset = 0, state, payment_type, date_from, date_to } = options;

    let sql = `
      SELECT
        pay.*,
        p.name as partner_name,
        j.name as journal_name
      FROM account_payment pay
      LEFT JOIN res_partner p ON pay.partner_id = p.id
      LEFT JOIN account_journal j ON pay.journal_id = j.id
      WHERE 1=1
    `;

    const params = [];

    if (state) {
      sql += ' AND pay.state = ?';
      params.push(state);
    }

    if (payment_type) {
      sql += ' AND pay.payment_type = ?';
      params.push(payment_type);
    }

    if (date_from) {
      sql += ' AND pay.date >= ?';
      params.push(date_from);
    }

    if (date_to) {
      sql += ' AND pay.date <= ?';
      params.push(date_to);
    }

    sql += ' ORDER BY pay.date DESC, pay.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getPaymentById(id) {
    const payment = db.get().prepare(`
      SELECT
        pay.*,
        p.name as partner_name,
        p.email as partner_email,
        p.phone as partner_phone,
        j.name as journal_name,
        j.type as journal_type
      FROM account_payment pay
      LEFT JOIN res_partner p ON pay.partner_id = p.id
      LEFT JOIN account_journal j ON pay.journal_id = pay.journal_id
      WHERE pay.id = ?
    `).get(id);

    return payment;
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM account_move WHERE move_type IN ('out_invoice', 'out_refund')) as invoice_count,
        (SELECT COUNT(*) FROM account_move WHERE move_type IN ('in_invoice', 'in_refund')) as bill_count,
        (SELECT COALESCE(SUM(amount_total), 0) FROM account_move WHERE move_type = 'out_invoice' AND state = 'posted') as total_invoiced,
        (SELECT COALESCE(SUM(amount_total), 0) FROM account_move WHERE move_type = 'in_invoice' AND state = 'posted') as total_bills,
        (SELECT COALESCE(SUM(amount_residual), 0) FROM account_move WHERE move_type IN ('out_invoice', 'in_invoice') AND state = 'posted') as total_outstanding,
        (SELECT COALESCE(SUM(amount), 0) FROM account_payment WHERE state = 'posted') as total_paid
    `).get();
  }

  getJournals() {
    return db.get().prepare(`
      SELECT * FROM account_journal
      WHERE active = 1
      ORDER BY name
    `).all();
  }

  getAccounts(options = {}) {
    const { account_type } = options;

    let sql = `
      SELECT * FROM account_account
      WHERE active = 1
    `;

    const params = [];

    if (account_type) {
      sql += ' AND account_type = ?';
      params.push(account_type);
    }

    sql += ' ORDER BY code, name';

    return db.get().prepare(sql).all(...params);
  }
}

export default new AccountingModel();
