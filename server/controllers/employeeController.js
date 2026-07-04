const Employee = require('../models/Employee');

// @desc    Get all employees
// @route   GET /api/employees
// @access  Private
exports.getEmployees = async (req, res, next) => {
  try {
    const { search, status, page = 1, limit = 10 } = req.query;
    const query = {};

    if (search) {
      query.$or = [
        { nama: { $regex: search, $options: 'i' } },
        { nip: { $regex: search, $options: 'i' } },
        { jabatan: { $regex: search, $options: 'i' } },
        { departemen: { $regex: search, $options: 'i' } }
      ];
    }

    if (status) {
      query.status = status;
    }

    const total = await Employee.countDocuments(query);
    const employees = await Employee.find(query)
      .populate('createdBy', 'nama email')
      .sort({ createdAt: -1 })
      .skip((parseInt(page) - 1) * parseInt(limit))
      .limit(parseInt(limit));

    res.json({
      success: true,
      data: employees,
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

// @desc    Get single employee
// @route   GET /api/employees/:id
// @access  Private
exports.getEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id).populate('createdBy', 'nama email');
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
    }
    res.json({ success: true, data: employee });
  } catch (error) {
    next(error);
  }
};

// @desc    Create employee
// @route   POST /api/employees
// @access  Private
exports.createEmployee = async (req, res, next) => {
  try {
    req.body.createdBy = req.user.id;
    const employee = await Employee.create(req.body);
    res.status(201).json({
      success: true,
      message: 'Karyawan berhasil ditambahkan',
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update employee
// @route   PUT /api/employees/:id
// @access  Private
exports.updateEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!employee) {
      return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
    }

    res.json({
      success: true,
      message: 'Karyawan berhasil diperbarui',
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete employee (soft delete via status)
// @route   DELETE /api/employees/:id
// @access  Private
exports.deleteEmployee = async (req, res, next) => {
  try {
    const employee = await Employee.findById(req.params.id);
    if (!employee) {
      return res.status(404).json({ success: false, message: 'Karyawan tidak ditemukan' });
    }

    // Soft delete — set status to nonaktif
    employee.status = 'nonaktif';
    await employee.save();

    res.json({
      success: true,
      message: 'Karyawan berhasil dinonaktifkan',
      data: employee
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get employee stats
// @route   GET /api/employees/stats/summary
// @access  Private
exports.getEmployeeStats = async (req, res, next) => {
  try {
    const total = await Employee.countDocuments();
    const aktif = await Employee.countDocuments({ status: 'aktif' });
    const nonaktif = await Employee.countDocuments({ status: 'nonaktif' });

    const byDepartemen = await Employee.aggregate([
      { $match: { status: 'aktif' } },
      { $group: { _id: '$departemen', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.json({
      success: true,
      data: { total, aktif, nonaktif, byDepartemen }
    });
  } catch (error) {
    next(error);
  }
};
