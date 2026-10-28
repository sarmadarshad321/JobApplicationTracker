const express = require('express');
const router = express.Router();
const {
  getJobs,
  getJobById,
  createJob,
  updateJob,
  deleteJob,
  getJobStats
} = require('../controllers/jobController');
const { protect } = require('../middleware/authMiddleware');

// All job routes require valid JWT authentication
router.use(protect);

// Specific routes must come before generic parameterized routes like /:id
router.get('/stats', getJobStats);

router.route('/')
  .get(getJobs)
  .post(createJob);

router.route('/:id')
  .get(getJobById)
  .put(updateJob)
  .delete(deleteJob);

module.exports = router;
