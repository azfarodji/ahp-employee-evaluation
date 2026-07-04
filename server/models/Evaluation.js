const mongoose = require('mongoose');

const scoreSchema = new mongoose.Schema({
  criteria: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Criteria',
    required: true
  },
  nilai: {
    type: Number,
    required: [true, 'Nilai harus diisi'],
    min: [0, 'Nilai minimal 0'],
    max: [100, 'Nilai maksimal 100']
  },
  catatan: {
    type: String,
    default: ''
  }
}, { _id: false });

const evaluationSchema = new mongoose.Schema({
  periode: {
    type: String,
    required: [true, 'Periode evaluasi harus diisi'],
    trim: true
  },
  employee: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Employee',
    required: [true, 'Karyawan harus dipilih']
  },
  scores: [scoreSchema],
  totalSkor: {
    type: Number,
    default: 0
  },
  ranking: {
    type: Number,
    default: 0
  },
  status: {
    type: String,
    enum: ['draft', 'final'],
    default: 'draft'
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

// Compound index: satu karyawan hanya boleh punya satu evaluasi per periode
evaluationSchema.index({ employee: 1, periode: 1 }, { unique: true });

module.exports = mongoose.model('Evaluation', evaluationSchema);
