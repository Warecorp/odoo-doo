import express from 'express';
import planningModel from '../models/planning.model.js';

const router = express.Router();

// Get planning slots
router.get('/slots', (req, res) => {
  try {
    const { start_date, end_date, employee_id, role_id, limit = 500 } = req.query;
    const slots = planningModel.getSlots({
      start_date,
      end_date,
      employee_id: employee_id ? parseInt(employee_id) : undefined,
      role_id: role_id ? parseInt(role_id) : undefined,
      limit: parseInt(limit)
    });
    
    res.json({
      data: slots,
      total: slots.length
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get calendar data
router.get('/calendar', (req, res) => {
  try {
    const { start_date, end_date, employee_id } = req.query;
    const events = planningModel.getCalendarData({
      start_date: start_date || new Date().toISOString().split('T')[0],
      end_date: end_date || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      employee_id: employee_id ? parseInt(employee_id) : undefined
    });
    
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get roles
router.get('/meta/roles', (req, res) => {
  try {
    const roles = planningModel.getRoles();
    res.json(roles);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get planning stats
router.get('/meta/stats', (req, res) => {
  try {
    const stats = planningModel.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
