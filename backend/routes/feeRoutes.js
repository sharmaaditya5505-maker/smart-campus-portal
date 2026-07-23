const express = require('express');
const {
  getFees,
  getFeeByStudent,
  createFee,
  updateFee,
  recordPayment,
  deleteFee,
} = require('../controllers/feeController');
const { protect, authorize, authorizeStudentResource } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', authorize('admin'), getFees);
router.get('/student/:studentId', authorizeStudentResource('studentId'), getFeeByStudent);
router.post('/', authorize('admin'), createFee);
router.put('/:id', authorize('admin'), updateFee);
router.post('/:id/pay', authorize('admin'), recordPayment);
router.delete('/:id', authorize('admin'), deleteFee);

module.exports = router;
