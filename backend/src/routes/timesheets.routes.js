import express from 'express';
import timesheetModel from '../models/timesheet.model.js';

const router = express.Router();

// Get all timesheets
router.get('/', (req, res) => {
  try {
    const { limit = 100, offset = 0, employee_id, project_id, start_date, end_date, search } = req.query;
    const timesheets = timesheetModel.getAll({
      limit: parseInt(limit),
      offset: parseInt(offset),
      employee_id: employee_id ? parseInt(employee_id) : undefined,
      project_id: project_id ? parseInt(project_id) : undefined,
      start_date,
      end_date,
      search
    });
    
    res.json({
      data: timesheets,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: timesheets.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get calendar data
router.get('/calendar', (req, res) => {
  try {
    const { start_date, end_date, employee_id, project_id } = req.query;
    const events = timesheetModel.getCalendarData({
      start_date: start_date || new Date().toISOString().split('T')[0],
      end_date: end_date || new Date().toISOString().split('T')[0],
      employee_id: employee_id ? parseInt(employee_id) : undefined,
      project_id: project_id ? parseInt(project_id) : undefined
    });
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get summary by employee
router.get('/summary/by-employee', (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const summary = timesheetModel.getSummaryByEmployee({
      start_date: start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end_date: end_date || new Date().toISOString().split('T')[0]
    });
    
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get summary by project
router.get('/summary/by-project', (req, res) => {
  try {
    const { start_date, end_date } = req.query;
    const summary = timesheetModel.getSummaryByProject({
      start_date: start_date || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      end_date: end_date || new Date().toISOString().split('T')[0]
    });
    
    res.json(summary);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get weekly trends
router.get('/trends/weekly', (req, res) => {
  try {
    const { weeks = 12 } = req.query;
    const trends = timesheetModel.getWeeklyTrends(parseInt(weeks));
    res.json(trends);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get timesheet stats
router.get('/meta/stats', (req, res) => {
  try {
    const stats = timesheetModel.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
