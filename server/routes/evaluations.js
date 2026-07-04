const express = require('express');
const {
  createEvaluation,
  getEvaluations,
  getEvaluation,
  calculateRanking,
  finalizeEvaluation,
  getPeriods,
  getDashboardStats,
  deleteEvaluation
} = require('../controllers/evaluationController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/periods/list', getPeriods);
router.get('/stats/dashboard', getDashboardStats);
router.post('/calculate-ranking', calculateRanking);

router.route('/')
  .get(getEvaluations)
  .post(createEvaluation);

router.route('/:id')
  .get(getEvaluation)
  .delete(deleteEvaluation);

router.put('/:id/finalize', finalizeEvaluation);

module.exports = router;
