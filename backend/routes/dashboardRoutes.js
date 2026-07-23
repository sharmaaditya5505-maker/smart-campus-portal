const express = require('express');
const { getDashboardStats, getStudentDashboard, getFacultyDashboard } = require('../controllers/dashboardController');
const { protect, authorize, authorizeStudentResource } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/stats', authorize('admin'), getDashboardStats);
router.get('/faculty', authorize('faculty'), getFacultyDashboard);
router.get('/student/:studentId', authorizeStudentResource('studentId'), getStudentDashboard);

module.exports = router;
