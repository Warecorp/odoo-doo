import db from '../database/db.js';

class PartnerModel {
  getAll(options = {}) {
    const { 
      limit = 50, 
      offset = 0, 
      is_company,
      active = 1,
      search 
    } = options;

    let sql = `
      SELECT 
        p.*,
        c.name as company_name,
        co.name as country_name
      FROM res_partner p
      LEFT JOIN res_partner c ON p.parent_id = c.id AND c.is_company = 1
      LEFT JOIN res_country co ON p.country_id = co.id
      WHERE 1=1
    `;
    
    const params = [];

    if (active !== null) {
      sql += ' AND p.active = ?';
      params.push(active);
    }

    if (is_company !== undefined) {
      sql += ' AND p.is_company = ?';
      params.push(is_company);
    }

    if (search) {
      sql += ` AND (p.name LIKE ? OR p.email LIKE ? OR p.phone LIKE ? OR p.mobile LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like, like);
    }

    sql += ' ORDER BY p.name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    const partner = db.get().prepare(`
      SELECT
        p.*,
        c.name as company_name,
        co.name as country_name,
        s.name as state_name
      FROM res_partner p
      LEFT JOIN res_partner c ON p.parent_id = c.id AND c.is_company = 1
      LEFT JOIN res_country co ON p.country_id = co.id
      LEFT JOIN res_country_state s ON p.state_id = s.id
      WHERE p.id = ?
    `).get(id);

    if (!partner) return null;

    // Get contacts (if this is a company)
    if (partner.is_company) {
      partner.contacts = db.get().prepare(`
        SELECT id, name, email, phone, mobile, type, image_128
        FROM res_partner
        WHERE parent_id = ? AND active = 1
        ORDER BY name
      `).all(id);
    }

    return partner;
  }

  getCompanies(options = {}) {
    const { limit = 50, offset = 0, search, active = 1 } = options;
    
    let sql = `
      SELECT 
        p.*,
        COUNT(c.id) as contact_count
      FROM res_partner p
      LEFT JOIN res_partner c ON c.parent_id = p.id AND c.active = 1
      WHERE p.is_company = 1
    `;
    
    const params = [];

    if (active !== null) {
      sql += ' AND p.active = ?';
      params.push(active);
    }

    if (search) {
      sql += ` AND (p.name LIKE ? OR p.email LIKE ? OR p.phone LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' GROUP BY p.id ORDER BY p.name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM res_partner WHERE active = 1) as total_partners,
        (SELECT COUNT(*) FROM res_partner WHERE active = 1 AND is_company = 1) as total_companies,
        (SELECT COUNT(*) FROM res_partner WHERE active = 1 AND is_company = 0) as total_contacts,
        (SELECT COUNT(*) FROM res_partner WHERE active = 1 AND email IS NOT NULL AND email != '') as with_email,
        (SELECT COUNT(*) FROM res_partner WHERE active = 1 AND phone IS NOT NULL AND phone != '') as with_phone,
        (SELECT COUNT(DISTINCT country_id) FROM res_partner WHERE active = 1 AND country_id IS NOT NULL) as countries
    `).get();
  }
}

export default new PartnerModel();
