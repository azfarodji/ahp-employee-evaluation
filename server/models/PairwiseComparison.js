const mongoose = require('mongoose');

const pairwiseComparisonSchema = new mongoose.Schema({
  matrix: {
    type: [[Number]],
    required: [true, 'Matriks perbandingan harus diisi']
  },
  criteriaIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Criteria'
  }],
  criteriaLabels: [{
    type: String
  }],
  eigenVector: {
    type: [Number],
    default: []
  },
  eigenValue: {
    type: Number,
    default: 0
  },
  consistencyIndex: {
    type: Number,
    default: 0
  },
  consistencyRatio: {
    type: Number,
    default: 0
  },
  isConsistent: {
    type: Boolean,
    default: false
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('PairwiseComparison', pairwiseComparisonSchema);
