const express = require('express');
const {
  getCriteria,
  getCriteriaById,
  createCriteria,
  updateCriteria,
  deleteCriteria,
  seedCriteria
} = require('../controllers/criteriaController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.post('/seed', seedCriteria);
router.route('/')
  .get(getCriteria)
  .post(createCriteria);

router.route('/:id')
  .get(getCriteriaById)
  .put(updateCriteria)
  .delete(deleteCriteria);

module.exports = router;
