const express = require('express');
const router = express.Router();
const lipsyncController = require('../controllers/lipsync.controller');

// Create a new lip sync job for a twin
router.post('/twins/:twinId/lipsync/jobs', lipsyncController.createLipsyncJob);

// List all lip sync jobs for a twin
router.get('/twins/:twinId/lipsync/jobs', lipsyncController.listJobsForTwin);

// Get the status/result of a specific job (used for polling)
router.get('/lipsync/jobs/:jobId', lipsyncController.getJobStatus);

module.exports = router;
