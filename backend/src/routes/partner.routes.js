import express from 'express';
import partnerModel from '../models/partner.model.js';

const router = express.Router();

router.get('/', (req, res) => {
  try {
    const options = {
      limit: parseInt(req.query.limit) || 50,
      offset: parseInt(req.query.offset) || 0,
      is_company: req.query.is_company !== undefined ? parseInt(req.query.is_company) : undefined,
      active: req.query.active !== undefined ? parseInt(req.query.active) : 1,
      search: req.query.search
    };

    const partners = partnerModel.getAll(options);
    res.json(partners);
  } catch (error) {
    console.error('Error fetching partners:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/companies', (req, res) => {
  try {
    const options = {
      limit: parseInt(req.query.limit) || 50,
      offset: parseInt(req.query.offset) || 0,
      search: req.query.search,
      active: req.query.active !== undefined ? parseInt(req.query.active) : 1
    };

    const companies = partnerModel.getCompanies(options);
    res.json(companies);
  } catch (error) {
    console.error('Error fetching companies:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/meta/stats', (req, res) => {
  try {
    const stats = partnerModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching stats:', error);
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', (req, res) => {
  try {
    const partner = partnerModel.getById(req.params.id);
    if (!partner) {
      return res.status(404).json({ error: 'Partner not found' });
    }
    res.json(partner);
  } catch (error) {
    console.error('Error fetching partner:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
