import db from '../database/db.js';

class ProjectModel {
  getAll(options = {}) {
    const { 
      limit = 50, 
      offset = 0,
      active = 1,
      search,
      user_id
    } = options;

    let sql = `
      SELECT 
        p.*,
        pr.name as partner_name,
        u.name as manager_name,
        s.name as stage_name
      FROM project_project p
      LEFT JOIN res_partner pr ON p.partner_id = pr.id
      LEFT JOIN hr_employee u ON p.user_id = u.id
      LEFT JOIN project_task_type s ON p.stage_id = s.id
      WHERE 1=1
    `;
    
    const params = [];

    if (active !== null) {
      sql += ' AND p.active = ?';
      params.push(active);
    }

    if (user_id) {
      sql += ' AND p.user_id = ?';
      params.push(user_id);
    }

    if (search) {
      sql += ` AND (p.name LIKE ? OR pr.name LIKE ?)`;
      const like = `%${search}%`;
      params.push(like, like);
    }

    sql += ' ORDER BY p.name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getById(id) {
    const project = db.get().prepare(`
      SELECT 
        p.*,
        pr.name as partner_name,
        u.name as manager_name,
        s.name as stage_name,
        a.name as account_name
      FROM project_project p
      LEFT JOIN res_partner pr ON p.partner_id = pr.id
      LEFT JOIN hr_employee u ON p.user_id = u.id
      LEFT JOIN project_task_type s ON p.stage_id = s.id
      LEFT JOIN account_analytic_account a ON p.account_id = a.id
      WHERE p.id = ?
    `).get(id);

    if (!project) return null;

    // Get milestones
    project.milestones = db.get().prepare(`
      SELECT * FROM project_milestone
      WHERE project_id = ?
      ORDER BY deadline
    `).all(id);

    return project;
  }

  getTaskById(id) {
    const task = db.get().prepare(`
      SELECT
        t.*,
        p.name as project_name,
        p.id as project_id,
        s.name as stage_name,
        pt.name as parent_task_name
      FROM project_task t
      LEFT JOIN project_project p ON t.project_id = p.id
      LEFT JOIN project_task_type s ON t.stage_id = s.id
      LEFT JOIN project_task pt ON t.parent_id = pt.id
      WHERE t.id = ?
    `).get(id);

    if (!task) return null;

    // Get timesheets for this task
    task.timesheets = db.get().prepare(`
      SELECT
        a.id,
        a.name as description,
        a.date,
        a.unit_amount as hours,
        e.name as employee_name,
        u.name as user_name,
        p.name as project_name
      FROM account_analytic_line a
      LEFT JOIN hr_employee e ON a.employee_id = e.id
      LEFT JOIN res_users u ON a.user_id = u.id
      LEFT JOIN project_project p ON a.project_id = p.id
      WHERE a.task_id = ?
      ORDER BY a.date DESC
    `).all(id);

    // Get timesheet summary
    const summary = db.get().prepare(`
      SELECT
        COUNT(DISTINCT a.employee_id) as unique_employees,
        SUM(a.unit_amount) as total_hours,
        COUNT(a.id) as entry_count
      FROM account_analytic_line a
      WHERE a.task_id = ?
    `).get(id);

    task.timesheet_summary = summary;

    // Get subtasks
    task.subtasks = db.get().prepare(`
      SELECT
        id,
        name,
        state,
        priority,
        progress
      FROM project_task
      WHERE parent_id = ? AND active = 1
      ORDER BY priority DESC, id
    `).all(id);

    return task;
  }

  getTasks(options = {}) {
    const {
      project_id,
      stage_id,
      state,
      search,
      limit = 100,
      offset = 0
    } = options;

    let sql = `
      SELECT
        t.*,
        p.name as project_name,
        s.name as stage_name,
        pt.name as parent_task_name
      FROM project_task t
      LEFT JOIN project_project p ON t.project_id = p.id
      LEFT JOIN project_task_type s ON t.stage_id = s.id
      LEFT JOIN project_task pt ON t.parent_id = pt.id
      WHERE 1=1
    `;

    const params = [];

    if (project_id) {
      sql += ' AND t.project_id = ?';
      params.push(project_id);
    }

    if (stage_id) {
      sql += ' AND t.stage_id = ?';
      params.push(stage_id);
    }

    if (state) {
      sql += ' AND t.state = ?';
      params.push(state);
    }

    if (search) {
      sql += ' AND (t.name LIKE ? OR p.name LIKE ? OR t.description LIKE ?)';
      const like = `%${search}%`;
      params.push(like, like, like);
    }

    sql += ' AND t.active = 1 ORDER BY t.priority DESC, t.date_deadline, t.id LIMIT ? OFFSET ?';
    params.push(limit, offset);

    return db.get().prepare(sql).all(...params);
  }

  getKanbanData(projectId = null) {
    // Get all stages
    const stages = db.get().prepare(`
      SELECT * FROM project_task_type
      WHERE fold = 0
      ORDER BY sequence
    `).all();

    // Get tasks for each stage
    const result = {};
    for (const stage of stages) {
      let sql = `
        SELECT 
          t.*,
          p.name as project_name,
          u.name as assignee_name,
          u.avatar_128 as assignee_avatar
        FROM project_task t
        LEFT JOIN project_project p ON t.project_id = p.id
        LEFT JOIN hr_employee u ON t.user_id = u.id
        WHERE t.stage_id = ? AND t.active = 1
      `;
      
      if (projectId) {
        sql += ' AND t.project_id = ?';
        result[stage.name] = db.get().prepare(sql).all(stage.id, projectId);
      } else {
        result[stage.name] = db.get().prepare(sql).all(stage.id);
      }
    }

    return { stages, tasks: result };
  }

  getTaskTypes() {
    return db.get().prepare(`
      SELECT * FROM project_task_type
      ORDER BY sequence
    `).all();
  }

  getStats() {
    return db.get().prepare(`
      SELECT
        (SELECT COUNT(*) FROM project_project WHERE active = 1) as total_projects,
        (SELECT COUNT(*) FROM project_task WHERE active = 1) as total_tasks,
        (SELECT COUNT(*) FROM project_task WHERE active = 1 AND state != 'done') as open_tasks,
        (SELECT COUNT(*) FROM project_task WHERE active = 1 AND date_deadline < date('now') AND state != 'done') as overdue_tasks,
        (SELECT SUM(analytic_account_balance) FROM project_project WHERE active = 1) as total_balance
    `).get();
  }
}

export default new ProjectModel();
