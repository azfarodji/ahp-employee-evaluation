const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  nip: {
    type: String,
    required: [true, 'NIP harus diisi'],
    unique: true,
    trim: true
  },
  nama: {
    type: String,
    required: [true, 'Nama harus diisi'],
    trim: true
  },
  jabatan: {
    type: String,
    required: [true, 'Jabatan harus diisi'],
    trim: true
  },
  departemen: {
    type: String,
    trim: true,
    default: ''
  },
  tanggalMasuk: {
    type: Date,
    default: Date.now
  },
  status: {
    type: String,
    enum: ['aktif', 'nonaktif'],
    default: 'aktif'
  },
  foto: {
    type: String,
    default: ''
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Employee', employeeSchema);
