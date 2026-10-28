const express = require('express');
const router = express.Router();
const { generatePdfReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Require valid JWT for all report routes
router.use(protect);

// GET /api/report/pdf
router.get('/pdf', generatePdfReport);

module.exports = router;
