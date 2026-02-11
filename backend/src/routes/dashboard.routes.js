import express from 'express';
import dashboardModel from '../models/dashboard.model.js';

const router = express.Router();

// Get dashboard overview
router.get('/overview', (req, res) => {
  try {
    const overview = dashboardModel.getOverview();
    res.json(overview);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get recent activity
router.get('/activity', (req, res) => {
  try {
    const activity = dashboardModel.getRecentActivity();
    res.json(activity);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get top employees by hours
router.get('/top-employees', (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const employees = dashboardModel.getTopEmployeesByHours(parseInt(limit));
    res.json(employees);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get top projects by hours
router.get('/top-projects', (req, res) => {
  try {
    const { limit = 5 } = req.query;
    const projects = dashboardModel.getTopProjectsByHours(parseInt(limit));
    res.json(projects);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get pipeline summary
router.get('/pipeline', (req, res) => {
  try {
    const pipeline = dashboardModel.getPipelineSummary();
    res.json(pipeline);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get department distribution
router.get('/departments', (req, res) => {
  try {
    const departments = dashboardModel.getDepartmentDistribution();
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
