import express from 'express';
import projectModel from '../models/project.model.js';

const router = express.Router();

// Get all projects
router.get('/', (req, res) => {
  try {
    const { limit = 50, offset = 0, search, user_id, active = 1 } = req.query;
    const projects = projectModel.getAll({
      limit: parseInt(limit),
      offset: parseInt(offset),
      search,
      user_id: user_id ? parseInt(user_id) : undefined,
      active: active === '1' || active === 'true' ? 1 : 0
    });
    
    res.json({
      data: projects,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: projects.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all tasks (without project filter)
router.get('/tasks', (req, res) => {
  try {
    const { limit = 100, offset = 0, stage_id, state, search } = req.query;
    const tasks = projectModel.getTasks({
      stage_id: stage_id ? parseInt(stage_id) : undefined,
      state,
      search,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });
    
    res.json({
      data: tasks,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: tasks.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get project by ID
router.get('/:id', (req, res) => {
  try {
    const project = projectModel.getById(parseInt(req.params.id));
    if (!project) {
      return res.status(404).json({ error: 'Project not found' });
    }
    res.json(project);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get project tasks
router.get('/:id/tasks', (req, res) => {
  try {
    const { limit = 100, offset = 0, stage_id, state } = req.query;
    const tasks = projectModel.getTasks({
      project_id: parseInt(req.params.id),
      stage_id: stage_id ? parseInt(stage_id) : undefined,
      state,
      limit: parseInt(limit),
      offset: parseInt(offset)
    });

    res.json({
      data: tasks,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: tasks.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get task by ID with timesheets
router.get('/:projectId/tasks/:taskId', (req, res) => {
  try {
    const task = projectModel.getTaskById(parseInt(req.params.taskId));
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    res.json(task);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get kanban data
router.get('/meta/kanban', (req, res) => {
  try {
    const { project_id } = req.query;
    const kanban = projectModel.getKanbanData(
      project_id ? parseInt(project_id) : undefined
    );
    res.json(kanban);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get task types
router.get('/meta/task-types', (req, res) => {
  try {
    const types = projectModel.getTaskTypes();
    res.json(types);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get project stats
router.get('/meta/stats', (req, res) => {
  try {
    const stats = projectModel.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
