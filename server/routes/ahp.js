const express = require('express');
const { calculate, getLatest, getHistory, getById } = require('../controllers/ahpController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/calculate', calculate);
router.get('/latest', getLatest);
router.get('/history', getHistory);
router.get('/:id', getById);

module.exports = router;
