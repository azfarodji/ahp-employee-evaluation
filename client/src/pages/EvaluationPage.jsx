import React, { useState, useEffect } from 'react';
import { MdCheck, MdCalculate, MdPerson, MdSearch, MdWarning } from 'react-icons/md';
import api from '../services/api';

const EvaluationPage = () => {
  const [employees, setEmployees] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [loading, setLoading] = useState(true);
  
  // Selection state
  const [periode, setPeriode] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  
  // Scoring state
  const [scores, setScores] = useState({});
  const [saving, setSaving] = useState(false);
  const [calculating, setCalculating] = useState(false);

  // Initialize current period
  useEffect(() => {
    const today = new Date();
    const month = today.toLocaleString('id-ID', { month: 'long' });
    const year = today.getFullYear();
    setPeriode(`${month} ${year}`);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [empRes, critRes] = await Promise.all([
        api.get('/employees?status=aktif&limit=100'),
        api.get('/criteria')
      ]);

      if (empRes.data.success) setEmployees(empRes.data.data);
      if (critRes.data.success) setCriteria(critRes.data.data);
      
      // Fetch evaluations for current period if it exists
      if (periode) {
        fetchEvaluationsForPeriod(periode);
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchEvaluationsForPeriod = async (p) => {
    try {
      const res = await api.get(`/evaluations?periode=${p}&limit=100`);
      if (res.data.success) {
        setEvaluations(res.data.data);
      }
    } catch (error) {
      console.error('Error fetching evaluations:', error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (periode) {
      fetchEvaluationsForPeriod(periode);
    }
  }, [periode]);

  // Load scores when selecting an employee
  useEffect(() => {
    if (selectedEmployee) {
      const existingEval = evaluations.find(e => e.employee._id === selectedEmployee._id);
      
      if (existingEval) {
        // Load existing scores
        const currentScores = {};
        existingEval.scores.forEach(s => {
          currentScores[s.criteria._id || s.criteria] = s.nilai;
        });
        
        // Fill missing criteria with 0
        criteria.forEach(c => {
          if (currentScores[c._id] === undefined) {
            currentScores[c._id] = 0;
          }
        });
        
        setScores(currentScores);
      } else {
        // Initialize new scores with 0
        const initialScores = {};
        criteria.forEach(c => {
          initialScores[c._id] = 0;
        });
        setScores(initialScores);
      }
    }
  }, [selectedEmployee, evaluations, criteria]);

  const handleScoreChange = (criteriaId, value) => {
    const numValue = Math.min(100, Math.max(0, Number(value) || 0));
    setScores({
      ...scores,
      [criteriaId]: numValue
    });
  };

  const handleSaveEvaluation = async () => {
    if (!selectedEmployee || !periode) return;
    
    try {
      setSaving(true);
      
      const scoresArray = Object.keys(scores).map(criteriaId => ({
        criteria: criteriaId,
        nilai: scores[criteriaId]
      }));

      await api.post('/evaluations', {
        periode,
        employee: selectedEmployee._id,
        scores: scoresArray
      });
      
      // Refresh evaluations to update UI state
      await fetchEvaluationsForPeriod(periode);
      alert('Penilaian berhasil disimpan');
    } catch (error) {
      alert(error.response?.data?.message || 'Terjadi kesalahan saat menyimpan penilaian');
    } finally {
      setSaving(false);
    }
  };

  const handleCalculateRanking = async () => {
    if (!periode) return;
    
    if (window.confirm(`Apakah Anda yakin ingin menghitung ranking untuk periode ${periode}? Ini akan mengkalkulasi ulang total skor semua karyawan.`)) {
      try {
        setCalculating(true);
        const res = await api.post('/evaluations/calculate-ranking', { periode });
        
        if (res.data.success) {
          fetchEvaluationsForPeriod(periode);
          alert('Ranking berhasil dihitung dan diperbarui');
        }
      } catch (error) {
        alert(error.response?.data?.message || 'Terjadi kesalahan saat menghitung ranking');
      } finally {
        setCalculating(false);
      }
    }
  };

  // Helper to check if an employee has been evaluated in current period
  const isEvaluated = (empId) => {
    return evaluations.some(e => e.employee._id === empId);
  };

  // Calculate live weighted score for preview
  const liveWeightedScore = Object.keys(scores).reduce((total, criteriaId) => {
    const crit = criteria.find(c => c._id === criteriaId);
    if (crit && crit.bobot) {
      return total + (scores[criteriaId] * (crit.bobot / 100));
    }
    return total;
  }, 0);

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  // Check if AHP has been calculated (criteria have weights)
  const hasWeights = criteria.some(c => c.bobot > 0);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Penilaian Karyawan</h1>
          <p className="text-secondary text-sm">Input nilai kinerja untuk setiap kriteria</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-[var(--glass-hover)]/50 border border-[var(--glass-border)] rounded-md px-3 py-1.5 flex items-center gap-2">
            <span className="text-secondary text-sm">Periode:</span>
            <input 
              type="text" 
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="bg-transparent border-none p-0 text-primary font-bold w-32 focus:ring-0 text-sm"
              placeholder="Juli 2026"
            />
          </div>
          
          <button 
            onClick={handleCalculateRanking}
            disabled={calculating || evaluations.length === 0}
            className="bg-gradient text-primary px-4 py-2 rounded-md flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {calculating ? 'Menghitung...' : (
              <><MdCalculate className="text-xl" /> Hitung Ranking</>
            )}
          </button>
        </div>
      </div>

      {!hasWeights && (
        <div className="bg-[rgba(255,165,2,0.1)] border border-[rgba(255,165,2,0.2)] text-accent-warning p-4 rounded-lg flex items-center gap-3">
          <MdWarning className="text-2xl flex-shrink-0" />
          <p className="text-sm">
            <strong>Perhatian:</strong> Bobot kriteria belum dihitung. Anda dapat menginput nilai, tetapi kalkulasi Total Skor / Ranking tidak akan akurat sampai Anda menyelesaikan kalkulasi AHP di menu Matriks AHP.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
        {/* Left Col: Employee List */}
        <div className="glass-card p-0 flex flex-col h-[calc(100vh-220px)] min-h-[500px]">
          <div className="p-4 border-b border-[var(--glass-border)]">
            <h3 className="font-bold text-primary mb-3">Pilih Karyawan</h3>
            
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-secondary">
                Progress: {evaluations.length} / {employees.length} Dinilai
              </span>
              <div className="w-1/2 bg-[var(--glass-hover)] rounded-full h-1.5">
                <div 
                  className="bg-accent-success h-1.5 rounded-full transition-all" 
                  style={{ width: `${employees.length ? (evaluations.length / employees.length) * 100 : 0}%` }}
                ></div>
              </div>
            </div>
            
            <div className="relative">
              <MdSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary pointer-events-none z-10" />
              <input 
                type="text" 
                placeholder="Cari karyawan..." 
                className="!pl-9 py-2 text-sm"
                style={{ paddingLeft: '2.5rem' }}
              />
            </div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-2">
            {employees.map(emp => (
              <div 
                key={emp._id}
                onClick={() => setSelectedEmployee(emp)}
                className={`flex items-center justify-between p-3 rounded-lg cursor-pointer transition-colors mb-1 border ${
                  selectedEmployee?._id === emp._id 
                    ? 'bg-[var(--glass-hover)] border-[rgba(102,126,234,0.3)]' 
                    : 'bg-transparent border-transparent hover:bg-[var(--glass-hover)]/50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-primary text-xs font-bold">
                    {emp.nama.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-primary line-clamp-1">{emp.nama}</p>
                    <p className="text-xs text-secondary">{emp.jabatan}</p>
                  </div>
                </div>
                {isEvaluated(emp._id) && (
                  <MdCheck className="text-accent-success text-xl" title="Sudah dinilai" />
                )}
              </div>
            ))}
            {employees.length === 0 && (
              <p className="text-center text-secondary py-8 text-sm">Tidak ada karyawan aktif</p>
            )}
          </div>
        </div>

        {/* Right Col: Scoring Form */}
        <div className="lg:col-span-2 glass-card p-6 flex flex-col h-[calc(100vh-220px)] min-h-[500px]">
          {selectedEmployee ? (
            <>
              <div className="flex items-center justify-between mb-6 pb-6 border-b border-[var(--glass-border)]">
                <div className="flex items-center gap-4">
                  <div className="w-14 h-14 rounded-full bg-gradient flex items-center justify-center text-primary text-xl font-bold">
                    {selectedEmployee.nama.charAt(0)}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-primary">{selectedEmployee.nama}</h2>
                    <p className="text-secondary text-sm">{selectedEmployee.nip} — {selectedEmployee.jabatan}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-secondary mb-1">Skor Sementara (Tertimbang)</p>
                  <p className="text-2xl font-bold text-accent-primary">{liveWeightedScore.toFixed(2)}</p>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto pr-2">
                {criteria.map((c, idx) => (
                  <div key={c._id} className="mb-6 bg-[var(--glass-hover)]/20 p-4 rounded-lg border border-[var(--glass-border)]">
                    <div className="flex justify-between items-center mb-4">
                      <div>
                        <h4 className="font-bold text-primary text-md">
                          {c.kode} - {c.nama}
                        </h4>
                        <p className="text-xs text-secondary">{c.deskripsi}</p>
                      </div>
                      <div className="text-right">
                        <span className="text-xs text-secondary bg-[var(--glass-hover)]/50 px-2 py-1 rounded">
                          Bobot: {c.bobot}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-4">
                      <div className="flex-1">
                        <input 
                          type="range" 
                          min="0" 
                          max="100" 
                          value={scores[c._id] || 0}
                          onChange={(e) => handleScoreChange(c._id, e.target.value)}
                          className="w-full h-2 bg-[var(--glass-hover)] rounded-lg appearance-none cursor-pointer"
                        />
                      </div>
                      <div className="w-20">
                        <input 
                          type="number" 
                          min="0" 
                          max="100"
                          value={scores[c._id] || 0}
                          onChange={(e) => handleScoreChange(c._id, e.target.value)}
                          className="text-center font-bold text-lg p-2 bg-[rgba(0,0,0,0.2)]"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 pt-4 border-t border-[var(--glass-border)] flex justify-end">
                <button 
                  onClick={handleSaveEvaluation}
                  disabled={saving}
                  className="bg-[var(--glass-hover)] text-accent-primary border border-accent-primary px-6 py-2.5 rounded-md hover:bg-accent-primary hover:text-primary transition-all font-medium disabled:opacity-50"
                >
                  {saving ? 'Menyimpan...' : 'Simpan Penilaian'}
                </button>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center text-secondary">
              <div className="w-20 h-20 rounded-full bg-[var(--glass-hover)]/50 flex items-center justify-center mb-4">
                <MdPerson className="text-4xl" />
              </div>
              <h3 className="text-xl font-bold text-primary mb-2">Pilih Karyawan</h3>
              <p className="max-w-xs">Silakan pilih karyawan dari daftar di sebelah kiri untuk mulai memberikan penilaian kinerja.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default EvaluationPage;
