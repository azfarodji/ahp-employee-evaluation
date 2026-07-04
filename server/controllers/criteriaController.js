const Criteria = require('../models/Criteria');

// Default criteria untuk konteks ritel
const DEFAULT_CRITERIA = [
  {
    kode: 'C1',
    nama: 'Standar Display',
    deskripsi: 'Visual Merchandising — Penataan produk, kebersihan area display',
    urutan: 1,
    subKriteria: [
      { kode: 'C1.1', nama: 'Penataan Produk', deskripsi: 'Kerapian dan kesesuaian planogram' },
      { kode: 'C1.2', nama: 'Kebersihan Area', deskripsi: 'Kebersihan rak, lantai, dan area display' },
      { kode: 'C1.3', nama: 'Kelengkapan Label Harga', deskripsi: 'Ketersediaan dan akurasi price tag' }
    ]
  },
  {
    kode: 'C2',
    nama: 'Communication Excellence',
    deskripsi: 'Pelayanan — Kemampuan komunikasi, handling complaint',
    urutan: 2,
    subKriteria: [
      { kode: 'C2.1', nama: 'Komunikasi dengan Pelanggan', deskripsi: 'Keramahan dan kejelasan informasi' },
      { kode: 'C2.2', nama: 'Handling Complaint', deskripsi: 'Kemampuan menangani keluhan pelanggan' },
      { kode: 'C2.3', nama: 'Kerja Tim', deskripsi: 'Komunikasi dan kolaborasi antar rekan kerja' }
    ]
  },
  {
    kode: 'C3',
    nama: 'Material Handling',
    deskripsi: 'Manajemen Barang — Ketelitian stok, penerimaan barang',
    urutan: 3,
    subKriteria: [
      { kode: 'C3.1', nama: 'Ketelitian Stok', deskripsi: 'Akurasi pencatatan dan pengelolaan inventory' },
      { kode: 'C3.2', nama: 'Penerimaan Barang', deskripsi: 'Prosedur receiving dan quality check' },
      { kode: 'C3.3', nama: 'Perawatan Barang', deskripsi: 'Penanganan dan penyimpanan barang' }
    ]
  },
  {
    kode: 'C4',
    nama: 'Kedisiplinan & Kehadiran',
    deskripsi: 'Ketepatan waktu, kepatuhan SOP',
    urutan: 4,
    subKriteria: [
      { kode: 'C4.1', nama: 'Ketepatan Waktu', deskripsi: 'Kehadiran tepat waktu dan pulang sesuai jadwal' },
      { kode: 'C4.2', nama: 'Kepatuhan SOP', deskripsi: 'Mengikuti prosedur operasional standar' },
      { kode: 'C4.3', nama: 'Kehadiran', deskripsi: 'Tingkat kehadiran dan absensi' }
    ]
  }
];

// @desc    Get all criteria
// @route   GET /api/criteria
// @access  Private
exports.getCriteria = async (req, res, next) => {
  try {
    const criteria = await Criteria.find({ aktif: true })
      .sort({ urutan: 1 })
      .populate('createdBy', 'nama email');

    res.json({ success: true, data: criteria });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single criteria
// @route   GET /api/criteria/:id
// @access  Private
exports.getCriteriaById = async (req, res, next) => {
  try {
    const criteria = await Criteria.findById(req.params.id);
    if (!criteria) {
      return res.status(404).json({ success: false, message: 'Kriteria tidak ditemukan' });
    }
    res.json({ success: true, data: criteria });
  } catch (error) {
    next(error);
  }
};

// @desc    Create criteria
// @route   POST /api/criteria
// @access  Private
exports.createCriteria = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;
    const criteria = await Criteria.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Kriteria berhasil ditambahkan',
      data: criteria
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update criteria
// @route   PUT /api/criteria/:id
// @access  Private
exports.updateCriteria = async (req, res, next) => {
  try {
    const criteria = await Criteria.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!criteria) {
      return res.status(404).json({ success: false, message: 'Kriteria tidak ditemukan' });
    }

    res.json({
      success: true,
      message: 'Kriteria berhasil diperbarui',
      data: criteria
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete criteria (soft delete)
// @route   DELETE /api/criteria/:id
// @access  Private
exports.deleteCriteria = async (req, res, next) => {
  try {
    const criteria = await Criteria.findById(req.params.id);
    if (!criteria) {
      return res.status(404).json({ success: false, message: 'Kriteria tidak ditemukan' });
    }

    criteria.aktif = false;
    await criteria.save();

    res.json({
      success: true,
      message: 'Kriteria berhasil dihapus',
      data: criteria
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Seed default criteria
// @route   POST /api/criteria/seed
// @access  Private
exports.seedCriteria = async (req, res, next) => {
  try {
    // Check jika sudah ada criteria
    const existingCount = await Criteria.countDocuments();
    if (existingCount > 0) {
      return res.status(400).json({
        success: false,
        message: 'Kriteria default sudah ada. Hapus semua kriteria terlebih dahulu jika ingin reset.'
      });
    }

    const criteriaWithUser = DEFAULT_CRITERIA.map(c => ({
      ...c,
      createdBy: req.user.id
    }));

    const criteria = await Criteria.insertMany(criteriaWithUser);

    res.status(201).json({
      success: true,
      message: 'Kriteria default berhasil ditambahkan',
      data: criteria
    });
  } catch (error) {
    next(error);
  }
};
