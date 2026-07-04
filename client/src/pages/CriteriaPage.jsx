import React, { useState, useEffect } from 'react';
import { MdAdd, MdEdit, MdDelete, MdExpandMore, MdExpandLess, MdWarning, MdClose } from 'react-icons/md';
import api from '../services/api';

const CriteriaPage = () => {
  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedId, setExpandedId] = useState(null);
  
  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState('add');
  const [currentCriteria, setCurrentCriteria] = useState(null);
  const [formData, setFormData] = useState({
    kode: '',
    nama: '',
    deskripsi: '',
    urutan: 0,
    subKriteria: []
  });

  const fetchCriteria = async () => {
    try {
      setLoading(true);
      const res = await api.get('/criteria');
      if (res.data.success) {
        setCriteria(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching criteria:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCriteria();
  }, []);

  const handleSeedDefault = async () => {
    if (window.confirm('Apakah Anda yakin ingin menggunakan kriteria default? (Pastikan belum ada kriteria sebelumnya)')) {
      try {
        const res = await api.post('/criteria/seed');
        if (res.data.success) {
          fetchCriteria();
          alert('Kriteria default berhasil ditambahkan');
        }
      } catch (error) {
        alert(error.response?.data?.message || 'Gagal menambahkan kriteria default');
      }
    }
  };

  const handleOpenModal = (mode, item = null) => {
    setModalMode(mode);
    if (item) {
      setCurrentCriteria(item);
      setFormData({
        kode: item.kode,
        nama: item.nama,
        deskripsi: item.deskripsi,
        urutan: item.urutan,
        subKriteria: item.subKriteria || []
      });
    } else {
      setCurrentCriteria(null);
      setFormData({
        kode: '',
        nama: '',
        deskripsi: '',
        urutan: criteria.length + 1,
        subKriteria: []
      });
    }
    setIsModalOpen(true);
  };

  const handleAddSub = () => {
    setFormData({
      ...formData,
      subKriteria: [
        ...formData.subKriteria,
        { kode: '', nama: '', deskripsi: '' }
      ]
    });
  };

  const handleRemoveSub = (index) => {
    const newSubs = [...formData.subKriteria];
    newSubs.splice(index, 1);
    setFormData({ ...formData, subKriteria: newSubs });
  };

  const handleSubChange = (index, field, value) => {
    const newSubs = [...formData.subKriteria];
    newSubs[index][field] = value;
    setFormData({ ...formData, subKriteria: newSubs });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (modalMode === 'add') {
        await api.post('/criteria', formData);
      } else {
        await api.put(`/criteria/${currentCriteria._id}`, formData);
      }
      setIsModalOpen(false);
      fetchCriteria();
    } catch (error) {
      console.error('Error saving criteria:', error);
      alert(error.response?.data?.message || 'Terjadi kesalahan saat menyimpan data');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus kriteria ini?')) {
      try {
        await api.delete(`/criteria/${id}`);
        fetchCriteria();
      } catch (error) {
        console.error('Error deleting criteria:', error);
      }
    }
  };

  const toggleExpand = (id) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Kriteria Penilaian</h1>
          <p className="text-secondary text-sm">Kelola kriteria dan sub-kriteria untuk metode AHP</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSeedDefault}
            className="bg-[var(--glass-hover)]/50 border border-[var(--glass-border)] text-primary px-4 py-2 rounded-md hover:bg-[var(--glass-hover)] transition-colors"
          >
            Gunakan Default
          </button>
          <button 
            onClick={() => handleOpenModal('add')}
            className="bg-gradient text-primary px-4 py-2 rounded-md flex items-center gap-2 hover:opacity-90 transition-opacity"
          >
            <MdAdd className="text-xl" /> Tambah Kriteria
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="loader"></div>
        </div>
      ) : criteria.length === 0 ? (
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--glass-hover)] text-accent-warning flex items-center justify-center mb-4">
            <MdWarning className="text-3xl" />
          </div>
          <h3 className="text-xl font-bold text-primary mb-2">Belum Ada Kriteria</h3>
          <p className="text-secondary max-w-md mx-auto mb-6">
            Anda belum memiliki kriteria penilaian. Anda dapat menambahkannya secara manual atau menggunakan template kriteria default.
          </p>
          <button 
            onClick={handleSeedDefault}
            className="bg-gradient text-primary px-6 py-2 rounded-md hover:opacity-90 transition-opacity"
          >
            Gunakan Kriteria Default
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {criteria.map((item) => (
            <div key={item._id} className="glass-card overflow-hidden">
              <div 
                className="p-5 flex items-center justify-between cursor-pointer hover:bg-[var(--glass-hover)]/20 transition-colors"
                onClick={() => toggleExpand(item._id)}
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-lg bg-[rgba(102,126,234,0.1)] text-accent-primary flex items-center justify-center font-bold text-lg border border-[rgba(102,126,234,0.2)]">
                    {item.kode}
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-primary">{item.nama}</h3>
                    <p className="text-sm text-secondary">{item.deskripsi}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-6">
                  <div className="text-right hidden md:block">
                    <p className="text-xs text-secondary mb-1">Bobot Global</p>
                    <p className={`font-bold ${item.bobot > 0 ? 'text-accent-success' : 'text-accent-warning'}`}>
                      {item.bobot > 0 ? `${item.bobot}%` : 'Belum Dihitung'}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                    <button 
                      onClick={() => handleOpenModal('edit', item)}
                      className="p-2 text-secondary hover:text-primary bg-[var(--glass-hover)]/50 rounded-md transition-colors"
                    >
                      <MdEdit />
                    </button>
                    <button 
                      onClick={() => handleDelete(item._id)}
                      className="p-2 text-secondary hover:text-accent-danger bg-[var(--glass-hover)]/50 rounded-md transition-colors"
                    >
                      <MdDelete />
                    </button>
                  </div>
                  
                  <div className="text-secondary">
                    {expandedId === item._id ? <MdExpandLess className="text-2xl" /> : <MdExpandMore className="text-2xl" />}
                  </div>
                </div>
              </div>
              
              {/* Expandable Sub Criteria */}
              <div 
                className={`transition-all duration-300 ease-in-out border-t border-[var(--glass-border)] bg-[var(--glass)]/20
                  ${expandedId === item._id ? 'max-h-[500px] opacity-100 p-5' : 'max-h-0 opacity-0 overflow-hidden'}`}
              >
                <h4 className="text-sm font-bold text-primary mb-3">Sub-Kriteria ({item.subKriteria?.length || 0})</h4>
                
                {item.subKriteria && item.subKriteria.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {item.subKriteria.map((sub, idx) => (
                      <div key={idx} className="bg-[var(--glass)] border border-[var(--glass-border)] rounded-lg p-4 relative hover:border-[var(--glass-hover)] transition-colors">
                        <div className="absolute top-0 right-0 bg-[var(--bg-tertiary)] text-xs px-2 py-1 rounded-bl-lg rounded-tr-lg border-b border-l border-[var(--glass-border)]">
                          {sub.kode}
                        </div>
                        <h5 className="font-bold text-primary text-sm mb-1 mt-2">{sub.nama}</h5>
                        <p className="text-xs text-secondary line-clamp-2">{sub.deskripsi}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-secondary italic">Tidak ada sub-kriteria. Klik tombol Edit untuk menambahkan.</p>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Modal CRUD */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-2xl p-6 relative max-h-[90vh] overflow-y-auto animate-slide-up">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 text-secondary hover:text-primary"
            >
              <MdClose className="text-xl" />
            </button>
            
            <h2 className="text-xl font-bold text-primary mb-6">
              {modalMode === 'add' ? 'Tambah Kriteria' : 'Edit Kriteria'}
            </h2>
            
            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1 text-secondary">Kode Kriteria</label>
                  <input 
                    type="text" 
                    value={formData.kode}
                    onChange={(e) => setFormData({...formData, kode: e.target.value})}
                    placeholder="Contoh: C1"
                    required
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium mb-1 text-secondary">Nama Kriteria</label>
                  <input 
                    type="text" 
                    value={formData.nama}
                    onChange={(e) => setFormData({...formData, nama: e.target.value})}
                    placeholder="Contoh: Kedisiplinan"
                    required
                  />
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-medium mb-1 text-secondary">Deskripsi Singkat</label>
                <textarea 
                  value={formData.deskripsi}
                  onChange={(e) => setFormData({...formData, deskripsi: e.target.value})}
                  rows="2"
                  className="resize-none"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-3">
                  <label className="block text-sm font-medium text-secondary">Sub-Kriteria</label>
                  <button 
                    type="button" 
                    onClick={handleAddSub}
                    className="text-xs bg-[var(--glass-hover)]/50 px-3 py-1 rounded hover:bg-[var(--glass-hover)] transition-colors"
                  >
                    + Tambah Sub
                  </button>
                </div>
                
                {formData.subKriteria.length === 0 ? (
                  <div className="text-center p-4 border border-dashed border-[var(--glass-border)] rounded-md text-sm text-secondary">
                    Belum ada sub-kriteria ditambahkan
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {formData.subKriteria.map((sub, idx) => (
                      <div key={idx} className="flex gap-2 items-start bg-[var(--glass)]/20 p-3 rounded-md border border-[var(--glass-border)]">
                        <div className="flex-1 grid grid-cols-12 gap-2">
                          <div className="col-span-3">
                            <input 
                              type="text" 
                              placeholder="Kode (C1.1)" 
                              value={sub.kode}
                              onChange={(e) => handleSubChange(idx, 'kode', e.target.value)}
                              className="text-sm py-1"
                              required
                            />
                          </div>
                          <div className="col-span-9">
                            <input 
                              type="text" 
                              placeholder="Nama Sub-Kriteria" 
                              value={sub.nama}
                              onChange={(e) => handleSubChange(idx, 'nama', e.target.value)}
                              className="text-sm py-1"
                              required
                            />
                          </div>
                          <div className="col-span-12">
                            <input 
                              type="text" 
                              placeholder="Deskripsi singkat" 
                              value={sub.deskripsi}
                              onChange={(e) => handleSubChange(idx, 'deskripsi', e.target.value)}
                              className="text-sm py-1"
                            />
                          </div>
                        </div>
                        <button 
                          type="button" 
                          onClick={() => handleRemoveSub(idx)}
                          className="p-2 text-secondary hover:text-accent-danger bg-[var(--glass-hover)]/50 rounded hover:bg-[var(--glass-hover)] transition-colors"
                        >
                          <MdDelete />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex gap-3 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-2.5 bg-[var(--glass-hover)]/50 rounded-md hover:bg-[var(--glass-hover)] transition-colors"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-2.5 bg-gradient text-primary rounded-md hover:opacity-90 transition-opacity"
                >
                  Simpan Kriteria
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default CriteriaPage;
