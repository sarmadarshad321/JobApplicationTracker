const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getJobStats,
  archiveJob,
  restoreJob,
  getAdvancedAnalytics
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

// All job routes require valid JWT authentication
router.use(protect);

// Specific routes must come before generic parameterized routes like /:id
router.get('/stats', getJobStats);
router.get('/analytics', getAdvancedAnalytics);

router.route('/')
  .get(getJobs)
  .post(createJob);

// Archive and restore routes (must be before /:id route)
router.patch('/:id/archive', archiveJob);
router.patch('/:id/restore', restoreJob);

router.route('/:id')
  .get(getJobById)
  .put(updateJob)
  .delete(deleteJob);

module.exports = router;
