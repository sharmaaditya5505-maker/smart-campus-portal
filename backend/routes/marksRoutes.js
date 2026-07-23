const express = require('express');
const {
  getMarks,
  createMarks,
  updateMarks,
  deleteMarks,
  getStudentResult,
} = require('../controllers/marksController');
const { protect, authorize, authorizeStudentResource } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin', 'faculty'), getMarks);
router.get('/result/:studentId', authorizeStudentResource('studentId'), getStudentResult);
router.post('/', authorize('admin', 'faculty'), createMarks);
router.put('/:id', authorize('admin', 'faculty'), updateMarks);
router.delete('/:id', authorize('admin', 'faculty'), deleteMarks);

module.exports = router;
