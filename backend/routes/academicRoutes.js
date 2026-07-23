const express = require('express');
const {
  getSubjects,
  createSubject,
  updateSubject,
  deleteSubject,
  getTimetable,
  createTimetable,
  updateTimetable,
  deleteTimetable,
  getFaculty,
} = require('../controllers/academicController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/faculty', getFaculty);
router.get('/subjects', getSubjects);
router.post('/subjects', authorize('admin'), createSubject);
router.put('/subjects/:id', authorize('admin'), updateSubject);
router.delete('/subjects/:id', authorize('admin'), deleteSubject);
router.get('/timetable', getTimetable);
router.post('/timetable', authorize('admin'), createTimetable);
router.put('/timetable/:id', authorize('admin'), updateTimetable);
router.delete('/timetable/:id', authorize('admin'), deleteTimetable);

module.exports = router;
