import React, { useState, useEffect } from 'react';
import { MdCalculate, MdHistory, MdCheckCircle, MdWarning, MdClose } from 'react-icons/md';
import api from '../services/api';

const PairwisePage = () => {
  const [criteria, setCriteria] = useState([]);
  const [matrix, setMatrix] = useState([]);
  const [loading, setLoading] = useState(true);
  const [calculating, setCalculating] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);

  // Initialize matrix when criteria loads
  useEffect(() => {
    const fetchCriteria = async () => {
      try {
        setLoading(true);
        const res = await api.get('/criteria');
        if (res.data.success && res.data.data.length > 0) {
          const crit = res.data.data;
          setCriteria(crit);
          
          // Initialize n x n matrix with 1s
          const n = crit.length;
          const initialMatrix = Array(n).fill().map(() => Array(n).fill(1));
          setMatrix(initialMatrix);
        }
      } catch (error) {
        console.error('Error fetching criteria:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCriteria();
  }, []);

  const handleMatrixChange = (row, col, value) => {
    const newMatrix = [...matrix.map(r => [...r])];
    const val = parseFloat(value);
    
    // Set value and its reciprocal
    newMatrix[row][col] = val;
    newMatrix[col][row] = 1 / val;
    
    setMatrix(newMatrix);
    // Clear previous result when matrix changes
    setResult(null);
  };

  const handleCalculate = async () => {
    try {
      setCalculating(true);
      const criteriaIds = criteria.map(c => c._id);
      
      const res = await api.post('/ahp/calculate', {
        matrix,
        criteriaIds
      });
      
      if (res.data.success) {
        setResult(res.data);
      }
    } catch (error) {
      if (error.response?.data?.message) {
        // Validation error from server (e.g. not consistent)
        setResult(error.response.data);
      } else {
        alert('Terjadi kesalahan saat menghitung AHP');
      }
    } finally {
      setCalculating(false);
    }
  };

  const fetchHistory = async () => {
    try {
      const res = await api.get('/ahp/history?limit=5');
      if (res.data.success) {
        setHistory(res.data.data);
        setShowHistory(true);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  if (loading) {
    return (
      <div className="flex h-full items-center justify-center">
        <div className="loader"></div>
      </div>
    );
  }

  if (criteria.length < 2) {
    return (
      <div className="glass-card p-8 flex flex-col items-center justify-center text-center">
        <MdWarning className="text-4xl text-accent-warning mb-4" />
        <h3 className="text-xl font-bold text-primary mb-2">Kriteria Kurang</h3>
        <p className="text-secondary">Anda membutuhkan minimal 2 kriteria untuk melakukan perbandingan berpasangan (AHP).</p>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Matriks Perbandingan Berpasangan</h1>
          <p className="text-secondary text-sm">Tentukan tingkat kepentingan antar kriteria</p>
        </div>
        <button 
          onClick={fetchHistory}
          className="bg-[var(--glass-hover)]/50 border border-[var(--glass-border)] text-primary px-4 py-2 rounded-md flex items-center gap-2 hover:bg-[var(--glass-hover)] transition-colors"
        >
          <MdHistory className="text-xl" /> Riwayat Kalkulasi
        </button>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 flex flex-col gap-6">
          <div className="glass-card p-6 overflow-x-auto">
            <h3 className="text-lg font-bold text-primary mb-4">Input Matriks</h3>
            
            <table className="w-full text-center border-collapse min-w-max">
              <thead>
                <tr>
                  <th className="p-3 border border-[var(--glass-border)] bg-[var(--glass-hover)]/20 text-secondary">Kriteria</th>
                  {criteria.map((c) => (
                    <th key={c._id} className="p-3 border border-[var(--glass-border)] bg-[var(--glass-hover)]/20 text-primary font-bold" title={c.nama}>
                      {c.kode}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {matrix.map((row, i) => (
                  <tr key={`row-${i}`}>
                    <td className="p-3 border border-[var(--glass-border)] bg-[var(--glass-hover)]/20 text-primary font-bold text-left" title={criteria[i].nama}>
                      {criteria[i].kode} - {criteria[i].nama}
                    </td>
                    {row.map((val, j) => (
                      <td key={`cell-${i}-${j}`} className={`p-3 border border-[var(--glass-border)] ${i === j ? 'bg-[var(--glass-hover)]/50' : ''}`}>
                        {i === j ? (
                          <span className="text-secondary">1</span>
                        ) : i < j ? (
                          <select 
                            value={val}
                            onChange={(e) => handleMatrixChange(i, j, e.target.value)}
                            className="w-full p-2 bg-[rgba(0,0,0,0.2)] border border-[var(--glass-border)] rounded text-primary"
                          >
                            <option value="9">9 - Mutlak lebih penting (Kiri)</option>
                            <option value="8">8 - Mendekati mutlak (Kiri)</option>
                            <option value="7">7 - Sangat lebih penting (Kiri)</option>
                            <option value="6">6 - Mendekati sangat penting (Kiri)</option>
                            <option value="5">5 - Lebih penting (Kiri)</option>
                            <option value="4">4 - Mendekati lebih penting (Kiri)</option>
                            <option value="3">3 - Sedikit lebih penting (Kiri)</option>
                            <option value="2">2 - Mendekati sedikit penting (Kiri)</option>
                            <option value="1">1 - Sama penting</option>
                            <option value={(1/2).toString()}>1/2 - Mendekati sedikit penting (Atas)</option>
                            <option value={(1/3).toString()}>1/3 - Sedikit lebih penting (Atas)</option>
                            <option value={(1/4).toString()}>1/4 - Mendekati lebih penting (Atas)</option>
                            <option value={(1/5).toString()}>1/5 - Lebih penting (Atas)</option>
                            <option value={(1/6).toString()}>1/6 - Mendekati sangat penting (Atas)</option>
                            <option value={(1/7).toString()}>1/7 - Sangat lebih penting (Atas)</option>
                            <option value={(1/8).toString()}>1/8 - Mendekati mutlak (Atas)</option>
                            <option value={(1/9).toString()}>1/9 - Mutlak lebih penting (Atas)</option>
                          </select>
                        ) : (
                          <span className="text-secondary">{val < 1 ? `1/${Math.round(1/val)}` : val.toFixed(2)}</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            
            <div className="mt-6 flex justify-end">
              <button 
                onClick={handleCalculate}
                disabled={calculating}
                className="bg-gradient text-primary px-6 py-3 rounded-md flex items-center gap-2 hover:opacity-90 transition-opacity disabled:opacity-50"
              >
                {calculating ? 'Menghitung...' : (
                  <><MdCalculate className="text-xl" /> Hitung Bobot AHP</>
                )}
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          {/* Legend / Info */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-primary mb-4">Skala Penilaian Saaty</h3>
            <ul className="text-sm text-secondary space-y-2">
              <li className="flex justify-between"><span className="text-primary font-bold">1</span> <span>Sama penting</span></li>
              <li className="flex justify-between"><span className="text-primary font-bold">3</span> <span>Sedikit lebih penting</span></li>
              <li className="flex justify-between"><span className="text-primary font-bold">5</span> <span>Lebih penting</span></li>
              <li className="flex justify-between"><span className="text-primary font-bold">7</span> <span>Sangat lebih penting</span></li>
              <li className="flex justify-between"><span className="text-primary font-bold">9</span> <span>Mutlak lebih penting</span></li>
              <li className="pt-2 mt-2 border-t border-[var(--glass-border)] text-xs italic">
                *Nilai 2, 4, 6, 8 adalah nilai tengah (kompromi)
              </li>
            </ul>
          </div>

          {/* Result Card */}
          {result && (
            <div className="glass-card p-6 animate-fade-in">
              <h3 className="text-lg font-bold text-primary mb-4">Hasil Kalkulasi</h3>
              
              <div className={`p-4 rounded-lg border mb-6 flex items-start gap-3 ${
                result.data.isConsistent 
                  ? 'bg-[rgba(46,213,115,0.1)] border-[rgba(46,213,115,0.2)] text-accent-success' 
                  : 'bg-[rgba(255,71,87,0.1)] border-[rgba(255,71,87,0.2)] text-accent-danger'
              }`}>
                {result.data.isConsistent ? <MdCheckCircle className="text-2xl flex-shrink-0" /> : <MdWarning className="text-2xl flex-shrink-0" />}
                <div>
                  <h4 className="font-bold text-primary">{result.data.isConsistent ? 'Matriks Konsisten' : 'Matriks TIDAK Konsisten'}</h4>
                  <p className="text-sm mt-1">{result.message}</p>
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-[var(--glass-hover)]/20 border border-[var(--glass-border)] p-3 rounded-lg text-center">
                  <p className="text-xs text-secondary mb-1">Consistency Ratio (CR)</p>
                  <p className={`text-xl font-bold ${result.data.isConsistent ? 'text-accent-success' : 'text-accent-danger'}`}>
                    {result.data.consistencyRatio}
                  </p>
                </div>
                <div className="bg-[var(--glass-hover)]/20 border border-[var(--glass-border)] p-3 rounded-lg text-center">
                  <p className="text-xs text-secondary mb-1">Lambda Max (λmax)</p>
                  <p className="text-xl font-bold text-primary">{result.data.eigenValue}</p>
                </div>
              </div>

              <h4 className="text-sm font-bold text-primary mb-3">Bobot Prioritas (Eigen Vector)</h4>
              <div className="space-y-3">
                {criteria.map((c, i) => {
                  const weight = result.data.eigenVector[i] * 100;
                  return (
                    <div key={c._id}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-secondary">{c.kode}</span>
                        <span className="text-primary font-bold">{weight.toFixed(2)}%</span>
                      </div>
                      <div className="w-full bg-[var(--glass-hover)] rounded-full h-2">
                        <div 
                          className="bg-gradient h-2 rounded-full" 
                          style={{ width: `${weight}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="glass-card w-full max-w-2xl p-6 relative animate-slide-up">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-primary">Riwayat Kalkulasi AHP</h2>
              <button onClick={() => setShowHistory(false)} className="text-secondary hover:text-primary">
                <MdClose className="text-xl" />
              </button>
            </div>
            
            {history.length === 0 ? (
              <p className="text-center text-secondary py-8">Belum ada riwayat kalkulasi</p>
            ) : (
              <div className="space-y-4">
                {history.map((item) => (
                  <div key={item._id} className="bg-[var(--glass-hover)]/20 border border-[var(--glass-border)] p-4 rounded-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[var(--glass-hover)]/50 transition-colors">
                    <div>
                      <p className="text-sm text-secondary mb-1">
                        {new Date(item.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute:'2-digit'
                        })}
                      </p>
                      <p className="text-sm text-primary">Oleh: {item.createdBy?.nama || 'Unknown'}</p>
                    </div>
                    <div className="text-left sm:text-right">
                      <div className="flex items-center sm:justify-end gap-2 mb-1">
                        <span className={`px-2 py-0.5 text-xs rounded-full ${item.isConsistent ? 'bg-[rgba(46,213,115,0.1)] text-accent-success' : 'bg-[rgba(255,71,87,0.1)] text-accent-danger'}`}>
                          {item.isConsistent ? 'Konsisten' : 'Tidak Konsisten'}
                        </span>
                      </div>
                      <p className="text-sm font-bold text-primary">CR: {item.consistencyRatio}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default PairwisePage;
