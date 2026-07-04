const PairwiseComparison = require('../models/PairwiseComparison');
const Criteria = require('../models/Criteria');
const { calculateAHP } = require('../utils/ahpEngine');

// @desc    Calculate AHP from pairwise comparison matrix
// @route   POST /api/ahp/calculate
// @access  Private
exports.calculate = async (req, res, next) => {
  try {
    const { matrix, criteriaIds } = req.body;

    if (!matrix || !Array.isArray(matrix)) {
      return res.status(400).json({
        success: false,
        message: 'Matriks perbandingan harus diisi'
      });
    }

    // Run AHP calculation
    const result = calculateAHP(matrix);

    if (!result.success) {
      return res.status(400).json({
        success: false,
        message: result.message
      });
    }

    // Get criteria labels
    let criteriaLabels = [];
    if (criteriaIds && criteriaIds.length > 0) {
      const criteria = await Criteria.find({ _id: { $in: criteriaIds } }).sort({ urutan: 1 });
      criteriaLabels = criteria.map(c => `${c.kode} - ${c.nama}`);
    }

    // Save to database
    const pairwise = await PairwiseComparison.create({
      matrix,
      criteriaIds: criteriaIds || [],
      criteriaLabels,
      eigenVector: result.data.eigenVector,
      eigenValue: result.data.eigenValue,
      consistencyIndex: result.data.consistencyIndex,
      consistencyRatio: result.data.consistencyRatio,
      isConsistent: result.data.isConsistent,
      createdBy: req.user.id
    });

    // If consistent, update criteria weights
    if (result.data.isConsistent && criteriaIds && criteriaIds.length > 0) {
      const criteria = await Criteria.find({ _id: { $in: criteriaIds } }).sort({ urutan: 1 });
      for (let i = 0; i < criteria.length; i++) {
        criteria[i].bobot = parseFloat((result.data.eigenVector[i] * 100).toFixed(4));
        await criteria[i].save();
      }
    }

    res.status(201).json({
      success: true,
      message: result.data.isConsistent 
        ? 'Kalkulasi AHP berhasil! Matriks konsisten.' 
        : 'Kalkulasi AHP selesai, namun matriks TIDAK konsisten (CR > 0.1). Silakan revisi nilai perbandingan.',
      data: {
        ...result.data,
        pairwiseId: pairwise._id,
        criteriaLabels
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get latest AHP calculation
// @route   GET /api/ahp/latest
// @access  Private
exports.getLatest = async (req, res, next) => {
  try {
    const latest = await PairwiseComparison.findOne()
      .sort({ createdAt: -1 })
      .populate('criteriaIds', 'kode nama bobot')
      .populate('createdBy', 'nama email');

    if (!latest) {
      return res.status(404).json({
        success: false,
        message: 'Belum ada kalkulasi AHP'
      });
    }

    res.json({ success: true, data: latest });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AHP calculation history
// @route   GET /api/ahp/history
// @access  Private
exports.getHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 10 } = req.query;

    const total = await PairwiseComparison.countDocuments();
    const history = await PairwiseComparison.find()
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .populate('criteriaIds', 'kode nama')
      .populate('createdBy', 'nama email');

    res.json({
      success: true,
      data: history,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / parseInt(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get AHP calculation by ID
// @route   GET /api/ahp/:id
// @access  Private
exports.getById = async (req, res, next) => {
  try {
    const pairwise = await PairwiseComparison.findById(req.params.id)
      .populate('criteriaIds', 'kode nama bobot')
      .populate('createdBy', 'nama email');

    if (!pairwise) {
      return res.status(404).json({
        success: false,
        message: 'Data AHP tidak ditemukan'
      });
    }

    res.json({ success: true, data: pairwise });
  } catch (error) {
    next(error);
  }
};
