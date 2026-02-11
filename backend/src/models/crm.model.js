import db from '../database/db.js';

class CRMModel {
  getLeads(options = {}) {
    const { 
      limit = 50, 
      offset = 0,
      stage_id,
      user_id,
      type = 'opportunity',
      active = 1,
      search
    } = options;

    let sql = `
      SELECT
        l.*,
        p.name as partner_name,
        u.name as user_name,
        s.name as stage_name,
        s.probability as stage_probability
      FROM crm_lead l
      LEFT JOIN res_partner p ON l.partner_id = p.id
      LEFT JOIN res_users u ON l.user_id = u.id
      LEFT JOIN crm_stage s ON l.stage_id = s.id
      WHERE 1=1
    `;
    
    const params = [];

    if (type) {
      sql += ' AND l.type = ?';
      params.push(type);
    }

    if (active !== null) {
      sql += ' AND l.active = ?';
      params.push(active);
    }

    if (stage_id) {
      sql += ' AND l.stage_id = ?';
      params.push(stage_id);
    }

    if (user_id) {
      sql += ' AND l.user_id = ?';
      params.push(user_id);
    }

    if (search) {
      sql += ` AND (l.name LIKE ? OR p.name LIKE ? OR l.email_normalized LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' ORDER BY l.priority DESC, l.expected_revenue DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getLeadById(id) {
    const lead = db.get().prepare(`
      SELECT
        l.*,
        p.name as partner_name,
        p.email as partner_email,
        p.phone as partner_phone,
        u.name as user_name,
        s.name as stage_name,
        uc.name as campaign_name,
        us.name as source_name,
        um.name as medium_name
      FROM crm_lead l
      LEFT JOIN res_partner p ON l.partner_id = p.id
      LEFT JOIN res_users u ON l.user_id = u.id
      LEFT JOIN crm_stage s ON l.stage_id = s.id
      LEFT JOIN utm_campaign uc ON l.campaign_id = uc.id
      LEFT JOIN utm_source us ON l.source_id = us.id
      LEFT JOIN utm_medium um ON l.medium_id = um.id
      WHERE l.id = ?
    `).get(id);

    if (!lead) return null;

    // Get tags
    lead.tags = db.get().prepare(`
      SELECT t.name, t.color
      FROM crm_lead_tag_rel rel
      JOIN crm_tag t ON rel.tag_id = t.id
      WHERE rel.lead_id = ?
    `).all(id);

    return lead;
  }

  getPipelineData(active = 1) {
    const stages = db.get().prepare(`
      SELECT * FROM crm_stage
      ORDER BY sequence
    `).all();

    const result = {};
    for (const stage of stages) {
      result[stage.name] = db.get().prepare(`
        SELECT
          l.*,
          p.name as partner_name,
          u.name as user_name
        FROM crm_lead l
        LEFT JOIN res_partner p ON l.partner_id = p.id
        LEFT JOIN res_users u ON l.user_id = u.id
        WHERE l.stage_id = ?
        AND l.type = 'opportunity'
        AND l.active = ?
        ORDER BY l.priority DESC, l.expected_revenue DESC
      `).all(stage.id, active);
    }

    return { stages, leads: result };
  }

  getStages() {
    return db.get().prepare(`
      SELECT * FROM crm_stage
      ORDER BY sequence
    `).all();
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM crm_lead WHERE type = 'opportunity' AND active = 1) as total_opportunities,
        (SELECT COUNT(*) FROM crm_lead WHERE type = 'lead' AND active = 1) as total_leads,
        (SELECT SUM(expected_revenue * probability / 100) FROM crm_lead WHERE type = 'opportunity' AND active = 1) as weighted_revenue,
        (SELECT SUM(expected_revenue) FROM crm_lead WHERE type = 'opportunity' AND active = 1) as total_pipeline,
        (SELECT COUNT(*) FROM crm_lead WHERE date_deadline < date('now') AND type = 'opportunity' AND active = 1) as overdue_opportunities
    `).get();
  }

  getRevenueByStage() {
    return db.get().prepare(`
      SELECT 
        s.name as stage,
        COUNT(l.id) as count,
        SUM(l.expected_revenue) as total_revenue,
        AVG(l.probability) as avg_probability
      FROM crm_stage s
      LEFT JOIN crm_lead l ON s.id = l.stage_id AND l.type = 'opportunity' AND l.active = 1
      GROUP BY s.id
      ORDER BY s.sequence
    `).all();
  }

  getTopDeals(limit = 10) {
    return db.get().prepare(`
      SELECT
        l.id,
        l.name,
        l.expected_revenue,
        l.probability,
        p.name as partner_name,
        u.name as user_name,
        s.name as stage_name
      FROM crm_lead l
      LEFT JOIN res_partner p ON l.partner_id = p.id
      LEFT JOIN res_users u ON l.user_id = u.id
      LEFT JOIN crm_stage s ON l.stage_id = s.id
      WHERE l.type = 'opportunity' AND l.active = 1
      ORDER BY l.expected_revenue DESC
      LIMIT ?
    `).all(limit);
  }
}

export default new CRMModel();
