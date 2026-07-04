const Evaluation = require('../models/Evaluation');
const Employee = require('../models/Employee');
const Criteria = require('../models/Criteria');

// @desc    Create or update evaluation
// @route   POST /api/evaluations
// @access  Private
exports.createEvaluation = async (req, res, next) => {
  try {
    const { periode, employee, scores } = req.body;

    // Check if evaluation already exists for this employee and period
    let evaluation = await Evaluation.findOne({ employee, periode });

    if (evaluation) {
      // Update existing
      evaluation.scores = scores;
      evaluation.status = 'draft';
      await evaluation.save();
    } else {
      // Create new
      evaluation = await Evaluation.create({
        periode,
        employee,
        scores,
        createdBy: req.user.id
      });
    }

    // Populate for response
    await evaluation.populate('employee', 'nip nama jabatan departemen');
    await evaluation.populate('scores.criteria', 'kode nama bobot');

    res.status(201).json({
      success: true,
      message: 'Evaluasi berhasil disimpan',
      data: evaluation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get evaluations by period
// @route   GET /api/evaluations
// @access  Private
exports.getEvaluations = async (req, res, next) => {
  try {
    const { periode, status, page = 1, limit = 50 } = req.query;
    const query = {};

    if (periode) query.periode = periode;
    if (status) query.status = status;

    const total = await Evaluation.countDocuments(query);
    const evaluations = await Evaluation.find(query)
      .populate('employee', 'nip nama jabatan departemen status')
      .populate('scores.criteria', 'kode nama bobot')
      .populate('createdBy', 'nama email')
      .sort({ totalSkor: -1, createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: evaluations,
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

// @desc    Get single evaluation
// @route   GET /api/evaluations/:id
// @access  Private
exports.getEvaluation = async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id)
      .populate('employee', 'nip nama jabatan departemen')
      .populate('scores.criteria', 'kode nama bobot');

    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluasi tidak ditemukan' });
    }

    res.json({ success: true, data: evaluation });
  } catch (error) {
    next(error);
  }
};

// @desc    Calculate ranking for a period
// @route   POST /api/evaluations/calculate-ranking
// @access  Private
exports.calculateRanking = async (req, res, next) => {
  try {
    const { periode } = req.body;

    if (!periode) {
      return res.status(400).json({
        success: false,
        message: 'Periode harus diisi'
      });
    }

    // Get all criteria with weights
    const criteria = await Criteria.find({ aktif: true }).sort({ urutan: 1 });

    if (criteria.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada kriteria aktif. Silakan tambahkan kriteria terlebih dahulu.'
      });
    }

    // Check if all criteria have weights
    const totalBobot = criteria.reduce((sum, c) => sum + c.bobot, 0);
    if (totalBobot === 0) {
      return res.status(400).json({
        success: false,
        message: 'Bobot kriteria belum dihitung. Silakan lakukan kalkulasi AHP terlebih dahulu.'
      });
    }

    // Get all evaluations for the period
    const evaluations = await Evaluation.find({ periode })
      .populate('employee', 'nip nama jabatan departemen')
      .populate('scores.criteria', 'kode nama bobot');

    if (evaluations.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Tidak ada evaluasi untuk periode ini'
      });
    }

    // Calculate weighted total score for each evaluation
    for (const evaluation of evaluations) {
      let totalSkor = 0;

      for (const score of evaluation.scores) {
        if (score.criteria && score.criteria.bobot) {
          // totalSkor = Σ(bobot_kriteria_persen/100 × nilai_karyawan)
          totalSkor += (score.criteria.bobot / 100) * score.nilai;
        }
      }

      evaluation.totalSkor = parseFloat(totalSkor.toFixed(4));
      await evaluation.save();
    }

    // Sort by totalSkor descending and assign ranking
    const sorted = evaluations.sort((a, b) => b.totalSkor - a.totalSkor);
    for (let i = 0; i < sorted.length; i++) {
      sorted[i].ranking = i + 1;
      await sorted[i].save();
    }

    // Re-fetch with populated data
    const rankedEvaluations = await Evaluation.find({ periode })
      .populate('employee', 'nip nama jabatan departemen')
      .populate('scores.criteria', 'kode nama bobot')
      .sort({ ranking: 1 });

    res.json({
      success: true,
      message: `Ranking berhasil dihitung untuk periode ${periode}`,
      data: rankedEvaluations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Finalize evaluation
// @route   PUT /api/evaluations/:id/finalize
// @access  Private
exports.finalizeEvaluation = async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluasi tidak ditemukan' });
    }

    evaluation.status = 'final';
    await evaluation.save();

    res.json({
      success: true,
      message: 'Evaluasi berhasil difinalisasi',
      data: evaluation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available periods
// @route   GET /api/evaluations/periods/list
// @access  Private
exports.getPeriods = async (req, res, next) => {
  try {
    const periods = await Evaluation.distinct('periode');
    res.json({ success: true, data: periods.sort().reverse() });
  } catch (error) {
    next(error);
  }
};

// @desc    Get dashboard stats
// @route   GET /api/evaluations/stats/dashboard
// @access  Private
exports.getDashboardStats = async (req, res, next) => {
  try {
    const totalEmployees = await Employee.countDocuments({ status: 'aktif' });
    const totalCriteria = await Criteria.countDocuments({ aktif: true });
    const totalEvaluations = await Evaluation.countDocuments({ status: 'final' });

    // Average CR from latest pairwise
    const PairwiseComparison = require('../models/PairwiseComparison');
    const latestPairwise = await PairwiseComparison.findOne().sort({ createdAt: -1 });
    const avgCR = latestPairwise ? latestPairwise.consistencyRatio : 0;

    // Top 5 performers from latest period
    const latestPeriod = await Evaluation.findOne().sort({ createdAt: -1 });
    let top5 = [];
    if (latestPeriod) {
      top5 = await Evaluation.find({ periode: latestPeriod.periode, ranking: { $lte: 5 } })
        .populate('employee', 'nip nama jabatan departemen')
        .sort({ ranking: 1 })
        .limit(5);
    }

    // Recent evaluations
    const recentEvaluations = await Evaluation.find()
      .populate('employee', 'nip nama jabatan')
      .sort({ updatedAt: -1 })
      .limit(5);

    res.json({
      success: true,
      data: {
        totalEmployees,
        totalCriteria,
        totalEvaluations,
        avgCR,
        latestPeriod: latestPeriod ? latestPeriod.periode : null,
        top5,
        recentEvaluations
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete evaluation
// @route   DELETE /api/evaluations/:id
// @access  Private
exports.deleteEvaluation = async (req, res, next) => {
  try {
    const evaluation = await Evaluation.findByIdAndDelete(req.params.id);
    if (!evaluation) {
      return res.status(404).json({ success: false, message: 'Evaluasi tidak ditemukan' });
    }

    res.json({
      success: true,
      message: 'Evaluasi berhasil dihapus'
    });
  } catch (error) {
    next(error);
  }
};
