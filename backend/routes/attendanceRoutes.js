const express = require('express');
const {
  getAttendance,
  markAttendance,
  bulkMarkAttendance,
  getAttendanceReport,
  deleteAttendance,
} = require('../controllers/attendanceController');
const { protect, authorize, authorizeStudentResource } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin', 'faculty'), getAttendance);
router.get('/report/:studentId', authorizeStudentResource('studentId'), getAttendanceReport);
router.post('/', authorize('admin', 'faculty'), markAttendance);
router.post('/bulk', authorize('admin', 'faculty'), bulkMarkAttendance);
router.delete('/:id', authorize('admin', 'faculty'), deleteAttendance);

module.exports = router;
