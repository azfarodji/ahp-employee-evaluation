const mongoose = require('mongoose');

const subKriteriaSchema = new mongoose.Schema({
  kode: {
    type: String,
    required: true,
    trim: true
  },
  nama: {
    type: String,
    required: true,
    trim: true
  },
  deskripsi: {
    type: String,
    default: ''
  },
  bobot: {
    type: Number,
    default: 0
  }
}, { _id: true });

const criteriaSchema = new mongoose.Schema({
  kode: {
    type: String,
    required: [true, 'Kode kriteria harus diisi'],
    unique: true,
    trim: true
  },
  nama: {
    type: String,
    required: [true, 'Nama kriteria harus diisi'],
    trim: true
  },
  deskripsi: {
    type: String,
    default: ''
  },
  bobot: {
    type: Number,
    default: 0
  },
  subKriteria: [subKriteriaSchema],
  urutan: {
    type: Number,
    default: 0
  },
  aktif: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Criteria', criteriaSchema);
