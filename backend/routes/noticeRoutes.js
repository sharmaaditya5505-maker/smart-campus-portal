const express = require('express');
const { getNotices, createNotice, updateNotice, deleteNotice } = require('../controllers/noticeController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);
router.get('/', getNotices);
router.post('/', authorize('admin', 'faculty'), createNotice);
router.put('/:id', authorize('admin', 'faculty'), updateNotice);
router.delete('/:id', authorize('admin', 'faculty'), deleteNotice);

module.exports = router;
