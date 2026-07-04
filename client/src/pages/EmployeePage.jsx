import React, { useState, useEffect } from 'react';
import { MdAdd, MdEdit, MdDelete, MdSearch, MdFilterList, MdClose } from 'react-icons/md';
import api from '../services/api';

const EmployeePage = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add'); // 'add' or 'edit'
  const [currentEmployee, setCurrentEmployee] = useState(null);
  const [formData, setFormData] = useState({
    nip: '',
    nama: '',
    jabatan: '',
    departemen: '',
    status: 'aktif'
  });

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.get('/employees', {
        params: { search, status, page, limit: 10 }
      });
      if (res.data.success) {
        setEmployees(res.data.data);
        setTotalPages(res.data.pagination.pages);
      }
    } catch (error) {
      console.error('Error fetching employees:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, [page, search, status]); // Debounce search in a real app

  const handleOpenModal = (mode, employee = null) => {
    setModalMode(mode);
    if (employee) {
      setCurrentEmployee(employee);
      setFormData({
        nip: employee.nip,
        nama: employee.nama,
        jabatan: employee.jabatan,
        departemen: employee.departemen,
        status: employee.status
      });
    } else {
      setCurrentEmployee(null);
      setFormData({
        nip: '',
        nama: '',
        jabatan: '',
        departemen: '',
        status: 'aktif'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === 'add') {
        await api.post('/employees', formData);
      } else {
        await api.put(`/employees/${currentEmployee._id}`, formData);
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (error) {
      console.error('Error saving employee:', error);
      alert(error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menonaktifkan karyawan ini?')) {
      try {
        await api.delete(`/employees/${id}`);
        fetchEmployees();
      } catch (error) {
        console.error('Error deleting employee:', error);
      }
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Data Karyawan</h1>
          <p className="text-secondary text-sm">Kelola data karyawan yang akan dievaluasi</p>
        </div>
        <button 
          onClick={() => handleOpenModal('add')}
          className="bg-gradient text-primary px-4 py-2 rounded-md flex items-center gap-2 hover:opacity-90 transition-opacity"
        >
          <MdAdd className="text-xl" /> Tambah Karyawan
        </button>
      </div>

      <div className="glass-card p-6">
        <div className="flex flex-col md:flex-row justify-between items-center gap-4 mb-6">
          <div className="relative w-full md:w-96">
            <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary text-xl pointer-events-none z-10" />
            <input 
              type="text" 
              placeholder="Cari NIP, nama, jabatan..." 
              className="!pl-10"
              style={{ paddingLeft: '2.75rem' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex items-center gap-2 w-full md:w-auto">
            <MdFilterList className="text-secondary text-xl" />
            <select 
              className="w-full md:w-auto"
              value={status}
              onChange={(e) => setStatus(e.target.value)}
            >
              <option value="">Semua Status</option>
              <option value="aktif">Aktif</option>
              <option value="nonaktif">Nonaktif</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--glass-border)] text-secondary text-sm">
                <th className="pb-3 px-4 font-medium">NIP</th>
                <th className="pb-3 px-4 font-medium">Nama Lengkap</th>
                <th className="pb-3 px-4 font-medium">Jabatan</th>
                <th className="pb-3 px-4 font-medium">Departemen</th>
                <th className="pb-3 px-4 font-medium">Status</th>
                <th className="pb-3 px-4 font-medium text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-secondary">
                    Loading data...
                  </td>
                </tr>
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan="6" className="py-8 text-center text-secondary">
                    Tidak ada data karyawan ditemukan
                  </td>
                </tr>
              ) : (
                employees.map((emp) => (
                  <tr key={emp._id} className="border-b border-[var(--glass-border)] hover:bg-[var(--glass-hover)]/20 transition-colors">
                    <td className="py-4 px-4 font-medium text-primary">{emp.nip}</td>
                    <td className="py-4 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-primary text-xs font-bold">
                          {emp.nama.charAt(0)}
                        </div>
                        {emp.nama}
                      </div>
                    </td>
                    <td className="py-4 px-4">{emp.jabatan}</td>
                    <td className="py-4 px-4">{emp.departemen || '-'}</td>
                    <td className="py-4 px-4">
                      <span className={`px-2 py-1 text-xs rounded-full ${emp.status === 'aktif' ? 'bg-[var(--glass-hover)] text-[var(--accent-success)]' : 'bg-[var(--glass-hover)] text-[var(--accent-danger)]'}`}>
                        {emp.status === 'aktif' ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-center">
                      <div className="flex items-center justify-center gap-2">
                        <button 
                          onClick={() => handleOpenModal('edit', emp)}
                          className="p-1 text-secondary hover:text-primary transition-colors"
                          title="Edit"
                        >
                          <MdEdit className="text-lg" />
                        </button>
                        <button 
                          onClick={() => handleDelete(emp._id)}
                          className="p-1 text-secondary hover:text-[var(--accent-danger)] transition-colors"
                          title="Nonaktifkan"
                          disabled={emp.status === 'nonaktif'}
                        >
                          <MdDelete className="text-lg" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Placeholder - can be extracted to a separate component later */}
        {totalPages > 1 && (
          <div className="flex justify-between items-center mt-6">
            <span className="text-sm text-secondary">Halaman {page} dari {totalPages}</span>
            <div className="flex gap-2">
              <button 
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
                className="px-3 py-1 bg-[var(--glass-hover)]/50 rounded hover:bg-[var(--glass-hover)] disabled:opacity-50 text-sm"
              >
                Prev
              </button>
              <button 
                disabled={page === totalPages}
                onClick={() => setPage(p => p + 1)}
                className="px-3 py-1 bg-[var(--glass-hover)]/50 rounded hover:bg-[var(--glass-hover)] disabled:opacity-50 text-sm"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-md p-6 relative animate-slide-up">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-secondary hover:text-primary"
            >
              <MdClose className="text-xl" />
            </button>
            
            <h2 className="text-xl font-bold text-primary mb-6">
              {modalMode === 'add' ? 'Tambah Karyawan' : 'Edit Karyawan'}
            </h2>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-4">
              <div>
                <label className="block text-sm font-medium mb-1 text-secondary">NIP</label>
                <input 
                  type="text" 
                  value={formData.nip}
                  onChange={(e) => setFormData({...formData, nip: e.target.value})}
                  required
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-secondary">Nama Lengkap</label>
                <input 
                  type="text" 
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary">Jabatan</label>
                <input 
                  type="text" 
                  value={formData.jabatan}
                  onChange={(e) => setFormData({...formData, jabatan: e.target.value})}
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1 text-secondary">Departemen</label>
                <input 
                  type="text" 
                  value={formData.departemen}
                  onChange={(e) => setFormData({...formData, departemen: e.target.value})}
                />
              </div>

              {modalMode === 'edit' && (
                <div>
                  <label className="block text-sm font-medium mb-1 text-secondary">Status</label>
                  <select 
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                  >
                    <option value="aktif">Aktif</option>
                    <option value="nonaktif">Nonaktif</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 mt-4">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2 bg-[var(--glass-hover)]/50 rounded-md hover:bg-[var(--glass-hover)] transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2 bg-gradient text-primary rounded-md hover:opacity-90 transition-opacity"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmployeePage;
