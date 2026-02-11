import db from '../database/db.js';

class MarketingModel {
  getMailings(options = {}) {
    const { limit = 50, offset = 0, state } = options;

    let sql = `
      SELECT
        m.*,
        ml.name as mailing_list_name,
        (SELECT COUNT(*) FROM mailing_trace WHERE mailing_id = m.id) as total_sent,
        (SELECT COUNT(*) FROM mailing_trace WHERE mailing_id = m.id AND open_datetime IS NOT NULL) as opened,
        (SELECT COUNT(*) FROM mailing_trace WHERE mailing_id = m.id AND click_datetime IS NOT NULL) as clicked
      FROM mailing_mailing m
      LEFT JOIN mailing_list ml ON m.contact_list_ids = ml.id
      WHERE 1=1
    `;

    const params = [];

    if (state) {
      sql += ' AND m.state = ?';
      params.push(state);
    }

    sql += ' ORDER BY m.sent_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    const mailing = db.get().prepare(`
      SELECT
        m.*,
        ml.name as mailing_list_name,
        c.name as campaign_name,
        s.name as source_name,
        med.name as medium_name,
        (SELECT COUNT(*) FROM mailing_trace WHERE mailing_id = m.id) as total_sent,
        (SELECT COUNT(*) FROM mailing_trace WHERE mailing_id = m.id AND open_datetime IS NOT NULL) as opened,
        (SELECT COUNT(*) FROM mailing_trace WHERE mailing_id = m.id AND click_datetime IS NOT NULL) as clicked
      FROM mailing_mailing m
      LEFT JOIN mailing_list ml ON m.contact_list_ids = ml.id
      LEFT JOIN utm_campaign c ON m.campaign_id = c.id
      LEFT JOIN utm_source s ON m.source_id = s.id
      LEFT JOIN utm_medium med ON m.medium_id = med.id
      WHERE m.id = ?
    `).get(id);

    if (!mailing) return null;

    // Get recent recipients
    mailing.recipients = db.get().prepare(`
      SELECT
        t.*,
        mc.email,
        mc.name as contact_name
      FROM mailing_trace t
      LEFT JOIN mailing_contact mc ON t.contact_id = mc.id
      WHERE t.mailing_id = ?
      ORDER BY t.id DESC
      LIMIT 100
    `).all(id);

    return mailing;
  }

  getLists(options = {}) {
    const { limit = 50, offset = 0 } = options;

    const sql = `
      SELECT
        ml.*,
        (SELECT COUNT(*) FROM mailing_contact_list_rel WHERE list_id = ml.id) as contact_count
      FROM mailing_list ml
      WHERE ml.active = 1
      ORDER BY ml.name
      LIMIT ? OFFSET ?
    `;

    return db.get().prepare(sql).all(limit, offset);
  }

  getContacts(options = {}) {
    const { limit = 100, offset = 0, list_id } = options;

    let sql = `
      SELECT DISTINCT
        mc.*
      FROM mailing_contact mc
      LEFT JOIN mailing_contact_list_rel rel ON mc.id = rel.contact_id
      WHERE 1=1
    `;

    const params = [];

    if (list_id) {
      sql += ' AND rel.list_id = ?';
      params.push(list_id);
    }

    sql += ' ORDER BY mc.id DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM mailing_mailing) as total_mailings,
        (SELECT COUNT(*) FROM mailing_mailing WHERE state = 'done') as sent_mailings,
        (SELECT COUNT(*) FROM mailing_trace) as total_sent,
        (SELECT COUNT(*) FROM mailing_trace WHERE open_datetime IS NOT NULL) as total_opened,
        (SELECT COUNT(*) FROM mailing_trace WHERE click_datetime IS NOT NULL) as total_clicked,
        (SELECT COUNT(*) FROM mailing_list) as total_lists,
        (SELECT COUNT(*) FROM mailing_contact) as total_contacts
    `).get();
  }
}

export default new MarketingModel();
