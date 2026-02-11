import express from 'express';
import TimeOffModel from '../models/timeoff.model.js';

const router = express.Router();

// Get all leave requests
router.get('/', (req, res) => {
  try {
    const { limit, offset, state, employee_id, date_from, date_to } = req.query;
    const leaves = TimeOffModel.getLeaves({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      state,
      employee_id: employee_id ? parseInt(employee_id) : undefined,
      date_from,
      date_to
    });
    res.json({ data: leaves });
  } catch (error) {
    console.error('Error fetching leaves:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get leave types
router.get('/types', (req, res) => {
  try {
    const types = TimeOffModel.getLeaveTypes();
    res.json({ data: types });
  } catch (error) {
    console.error('Error fetching leave types:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get calendar data (for FullCalendar)
router.get('/calendar', (req, res) => {
  try {
    const { date_from, date_to, employee_id } = req.query;
    const events = TimeOffModel.getCalendarData({
      date_from,
      date_to,
      employee_id: employee_id ? parseInt(employee_id) : undefined
    });
    res.json(events);
  } catch (error) {
    console.error('Error fetching calendar data:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get allocations
router.get('/allocations', (req, res) => {
  try {
    const { limit, offset, employee_id } = req.query;
    const allocations = TimeOffModel.getAllocations({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      employee_id: employee_id ? parseInt(employee_id) : undefined
    });
    res.json({ data: allocations });
  } catch (error) {
    console.error('Error fetching allocations:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = TimeOffModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching time-off stats:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats by type
router.get('/stats/by-type', (req, res) => {
  try {
    const stats = TimeOffModel.getStatsByType();
    res.json({ data: stats });
  } catch (error) {
    console.error('Error fetching stats by type:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get employee time off details
router.get('/employee/:id', (req, res) => {
  try {
    const employeeData = TimeOffModel.getEmployeeTimeOff(parseInt(req.params.id));
    if (!employeeData) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(employeeData);
  } catch (error) {
    console.error('Error fetching employee time off:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
