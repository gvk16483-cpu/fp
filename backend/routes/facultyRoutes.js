const express = require('express');
const { markVisit, facultyVisits, earningsSummary } = require('../controllers/facultyController');
const { protect, requireFaculty } = require('../middleware/authMiddleware');

const router = express.Router();

router.post('/faculty/mark-visit', protect, requireFaculty, markVisit);
router.get('/faculty/visits', protect, requireFaculty, facultyVisits);
router.get('/faculty/earnings-summary', protect, requireFaculty, earningsSummary);

module.exports = router;
