import express from 'express';
import crmModel from '../models/crm.model.js';

const router = express.Router();

// Get leads/opportunities
router.get('/leads', (req, res) => {
  try {
    const { limit = 50, offset = 0, stage_id, user_id, type = 'opportunity', search } = req.query;
    const leads = crmModel.getLeads({
      limit: parseInt(limit),
      offset: parseInt(offset),
      stage_id: stage_id ? parseInt(stage_id) : undefined,
      user_id: user_id ? parseInt(user_id) : undefined,
      type,
      search
    });
    
    res.json({
      data: leads,
      pagination: {
        limit: parseInt(limit),
        offset: parseInt(offset),
        total: leads.length
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get lead by ID
router.get('/leads/:id', (req, res) => {
  try {
    const lead = crmModel.getLeadById(parseInt(req.params.id));
    if (!lead) {
      return res.status(404).json({ error: 'Lead not found' });
    }
    res.json(lead);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get pipeline data
router.get('/pipeline', (req, res) => {
  try {
    const { active = 1 } = req.query;
    const pipeline = crmModel.getPipelineData(active === '1' || active === 'true' ? 1 : 0);
    res.json(pipeline);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get stages
router.get('/meta/stages', (req, res) => {
  try {
    const stages = crmModel.getStages();
    res.json(stages);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get CRM stats
router.get('/meta/stats', (req, res) => {
  try {
    const stats = crmModel.getStats();
    res.json(stats);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get revenue by stage
router.get('/analytics/revenue-by-stage', (req, res) => {
  try {
    const data = crmModel.getRevenueByStage();
    res.json(data);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get top deals
router.get('/analytics/top-deals', (req, res) => {
  try {
    const { limit = 10 } = req.query;
    const deals = crmModel.getTopDeals(parseInt(limit));
    res.json(deals);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
