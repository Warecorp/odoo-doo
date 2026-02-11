import express from 'express';
import employeeModel from '../models/employee.model.js';

const router = express.Router();

// Get all employees
router.get('/', (req, res) => {
  try {
    const { limit = 50, offset = 0, department_id, search, active = 1 } = req.query;
    const employees = employeeModel.getAll({
      limit: parseInt(limit),
      offset: parseInt(offset),
      department_id: department_id ? parseInt(department_id) : undefined,
      search,
      active: active === '1' || active === 'true' ? 1 : 0
    });
    
    res.json({
      data: employees,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: employees.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get employee by ID
router.get('/:id', (req, res) => {
  try {
    const employee = employeeModel.getById(parseInt(req.params.id));
    if (!employee) {
      return res.status(404).json({ error: 'Employee not found' });
    }
    res.json(employee);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get departments
router.get('/meta/departments', (req, res) => {
  try {
    const departments = employeeModel.getDepartments();
    res.json(departments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get org chart
router.get('/meta/org-chart', (req, res) => {
  try {
    const orgChart = employeeModel.getOrgChart();
    res.json(orgChart);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get skills matrix
router.get('/meta/skills-matrix', (req, res) => {
  try {
    const matrix = employeeModel.getSkillsMatrix();
    res.json(matrix);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get employee stats
router.get('/meta/stats', (req, res) => {
  try {
    const stats = employeeModel.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
