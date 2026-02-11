import express from 'express';
import RecruitmentModel from '../models/recruitment.model.js';

const router = express.Router();

// Get all applicants
router.get('/applicants', (req, res) => {
  try {
    const { limit, offset, stage_id, job_id } = req.query;
    const applicants = RecruitmentModel.getApplicants({
      limit: limit ? parseInt(limit) : undefined,
      offset: offset ? parseInt(offset) : undefined,
      stage_id: stage_id ? parseInt(stage_id) : undefined,
      job_id: job_id ? parseInt(job_id) : undefined
    });
    res.json({ data: applicants });
  } catch (error) {
    console.error('Error fetching applicants:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get single applicant
router.get('/applicants/:id', (req, res) => {
  try {
    const applicant = RecruitmentModel.getApplicantById(parseInt(req.params.id));
    if (!applicant) {
      return res.status(404).json({ error: 'Applicant not found' });
    }
    res.json(applicant);
  } catch (error) {
    console.error('Error fetching applicant:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stages
router.get('/stages', (req, res) => {
  try {
    const stages = RecruitmentModel.getStages();
    res.json({ data: stages });
  } catch (error) {
    console.error('Error fetching recruitment stages:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get pipeline data
router.get('/pipeline', (req, res) => {
  try {
    const pipeline = RecruitmentModel.getPipelineData();
    res.json(pipeline);
  } catch (error) {
    console.error('Error fetching recruitment pipeline:', error);
    res.status(500).json({ error: error.message });
  }
});

// Get stats
router.get('/stats', (req, res) => {
  try {
    const stats = RecruitmentModel.getStats();
    res.json(stats);
  } catch (error) {
    console.error('Error fetching recruitment stats:', error);
    res.status(500).json({ error: error.message });
  }
});

export default router;
