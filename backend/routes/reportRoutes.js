const express = require('express');
const router = express.Router();
const { generatePdfReport, generateCsvReport } = require('../controllers/reportController');
const { protect } = require('../middleware/authMiddleware');

// Require valid JWT for all report routes
router.use(protect);

// GET /api/report/pdf
router.get('/pdf', generatePdfReport);

// GET /api/report/csv
router.get('/csv', generateCsvReport);

module.exports = router;
