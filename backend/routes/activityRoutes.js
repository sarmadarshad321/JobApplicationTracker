const express = require('express');
const router = express.Router();
const { getActivityTimeline } = require('../controllers/activityController');
const { protect } = require('../middleware/authMiddleware');

// All activity routes require authentication
router.use(protect);

// Get activity timeline for a specific job
router.get('/:jobId', getActivityTimeline);

module.exports = router;
