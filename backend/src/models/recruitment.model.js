import db from '../database/db.js';

class RecruitmentModel {
  getApplicants(options = {}) {
    const { limit = 100, offset = 0, stage_id, job_id } = options;

    let sql = `
      SELECT
        a.*,
        j.name as job_name,
        s.name as stage_name,
        s.sequence as stage_sequence,
        d.name as department_name,
        emp.name as recruiter_name
      FROM hr_applicant a
      LEFT JOIN hr_job j ON a.job_id = j.id
      LEFT JOIN hr_recruitment_stage s ON a.stage_id = s.id
      LEFT JOIN hr_department d ON a.department_id = d.id
      LEFT JOIN hr_employee emp ON a.user_id = emp.id
      WHERE 1=1
    `;

    const params = [];

    if (stage_id) {
      sql += ' AND a.stage_id = ?';
      params.push(stage_id);
    }

    if (job_id) {
      sql += ' AND a.job_id = ?';
      params.push(job_id);
    }

    sql += ' ORDER BY a.priority DESC, a.create_date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getStages() {
    return db.get().prepare(`
      SELECT * FROM hr_recruitment_stage
      WHERE fold = 0
      ORDER BY sequence
    `).all();
  }

  getPipelineData() {
    const stages = this.getStages();
    const result = {};

    for (const stage of stages) {
      const applicants = db.get().prepare(`
        SELECT
          a.*,
          j.name as job_name,
          emp.name as recruiter_name
        FROM hr_applicant a
        LEFT JOIN hr_job j ON a.job_id = j.id
        LEFT JOIN hr_employee emp ON a.user_id = emp.id
        WHERE a.stage_id = ?
        ORDER BY a.priority DESC, a.create_date DESC
      `).all(stage.id);

      result[stage.name] = {
        stage,
        applicants
      };
    }

    return result;
  }

  getApplicantById(id) {
    const applicant = db.get().prepare(`
      SELECT
        a.*,
        j.name as job_name,
        s.name as stage_name,
        s.sequence as stage_sequence,
        emp.name as recruiter_name,
        emp.work_email as recruiter_email
      FROM hr_applicant a
      LEFT JOIN hr_job j ON a.job_id = j.id
      LEFT JOIN hr_recruitment_stage s ON a.stage_id = s.id
      LEFT JOIN hr_employee emp ON a.user_id = emp.id
      WHERE a.id = ?
    `).get(id);

    return applicant;
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM hr_applicant) as total_applicants,
        (SELECT COUNT(*) FROM hr_applicant WHERE active = 1) as active_applicants,
        (SELECT COUNT(DISTINCT job_id) FROM hr_applicant) as positions,
        (SELECT COUNT(*) FROM hr_recruitment_stage) as total_stages,
        (SELECT AVG(priority) FROM hr_applicant) as avg_priority
    `).get();
  }
}

export default new RecruitmentModel();
