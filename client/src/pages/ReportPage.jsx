import React, { useState, useEffect } from 'react';
import { MdDownload, MdPictureAsPdf, MdFilterList, MdEmojiEvents, MdExpandMore, MdExpandLess, MdCheckCircle } from 'react-icons/md';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import api from '../services/api';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

const ReportPage = () => {
  const [periods, setPeriods] = useState([]);
  const [selectedPeriod, setSelectedPeriod] = useState('');
  const [evaluations, setEvaluations] = useState([]);
  const [criteria, setCriteria] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expandedRow, setExpandedRow] = useState(null);

  useEffect(() => {
    const initFetch = async () => {
      try {
        setLoading(true);
        const [periodRes, critRes] = await Promise.all([
          api.get('/evaluations/periods/list'),
          api.get('/criteria')
        ]);
        
        if (periodRes.data.success && periodRes.data.data.length > 0) {
          setPeriods(periodRes.data.data);
          setSelectedPeriod(periodRes.data.data[0]); // Select latest period by default
        }
        
        if (critRes.data.success) {
          setCriteria(critRes.data.data);
        }
      } catch (error) {
        console.error('Error fetching initial data:', error);
      } finally {
        setLoading(false);
      }
    };
    
    initFetch();
  }, []);

  useEffect(() => {
    if (selectedPeriod) {
      fetchEvaluations(selectedPeriod);
    }
  }, [selectedPeriod]);

  const fetchEvaluations = async (p) => {
    try {
      setLoading(true);
      const res = await api.get(`/evaluations?periode=${p}&limit=100`);
      if (res.data.success) {
        // Sort by totalSkor descending
        const sorted = res.data.data.sort((a, b) => b.totalSkor - a.totalSkor);
        setEvaluations(sorted);
      }
    } catch (error) {
      console.error('Error fetching evaluations:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleExpand = (id) => {
    if (expandedRow === id) {
      setExpandedRow(null);
    } else {
      setExpandedRow(id);
    }
  };

  // Export to PDF
  const exportPDF = () => {
    if (evaluations.length === 0) return;
    
    const doc = new jsPDF();
    
    // Header
    doc.setFontSize(18);
    doc.text('Laporan Evaluasi Kinerja Karyawan', 14, 22);
    
    doc.setFontSize(11);
    doc.text(`Periode: ${selectedPeriod}`, 14, 30);
    doc.text(`Tanggal Cetak: ${new Date().toLocaleDateString('id-ID')}`, 14, 36);
    
    // Table data
    const tableColumn = ["Peringkat", "NIP", "Nama", "Jabatan", "Total Skor"];
    const tableRows = [];
    
    evaluations.forEach((evalu, index) => {
      const rowData = [
        evalu.ranking || (index + 1),
        evalu.employee?.nip,
        evalu.employee?.nama,
        evalu.employee?.jabatan,
        evalu.totalSkor
      ];
      tableRows.push(rowData);
    });
    
    // Use jspdf-autotable
    doc.autoTable({
      head: [tableColumn],
      body: tableRows,
      startY: 45,
      theme: 'striped',
      headStyles: { fillColor: [102, 126, 234] }
    });
    
    // Signatures
    const finalY = doc.lastAutoTable.finalY || 45;
    doc.text('Mengetahui,', 14, finalY + 20);
    doc.text('Manager HRD', 14, finalY + 45);
    
    doc.save(`Laporan_Evaluasi_${selectedPeriod.replace(' ', '_')}.pdf`);
  };

  // Export to Excel
  const exportExcel = () => {
    if (evaluations.length === 0) return;
    
    const wb = XLSX.utils.book_new();
    
    // Sheet 1: Ranking
    const rankingData = evaluations.map((evalu, index) => ({
      'Peringkat': evalu.ranking || (index + 1),
      'NIP': evalu.employee?.nip,
      'Nama': evalu.employee?.nama,
      'Jabatan': evalu.employee?.jabatan,
      'Departemen': evalu.employee?.departemen,
      'Total Skor': evalu.totalSkor,
      'Status': evalu.status
    }));
    
    const wsRanking = XLSX.utils.json_to_sheet(rankingData);
    XLSX.utils.book_append_sheet(wb, wsRanking, "Ranking");
    
    // Sheet 2: Detail Nilai
    const detailData = evaluations.map((evalu) => {
      const row = {
        'NIP': evalu.employee?.nip,
        'Nama': evalu.employee?.nama,
        'Total Skor': evalu.totalSkor
      };
      
      // Add each criteria score
      evalu.scores.forEach(s => {
        row[`${s.criteria.kode} (${s.criteria.bobot}%)`] = s.nilai;
      });
      
      return row;
    });
    
    const wsDetail = XLSX.utils.json_to_sheet(detailData);
    XLSX.utils.book_append_sheet(wb, wsDetail, "Detail Nilai");
    
    // Save file
    XLSX.writeFile(wb, `Laporan_Evaluasi_${selectedPeriod.replace(' ', '_')}.xlsx`);
  };

  // Format data for Radar Chart (Top 1 employee)
  const getRadarData = (employeeEval) => {
    if (!employeeEval) return [];
    
    return employeeEval.scores.map(s => ({
      subject: s.criteria.kode,
      A: s.nilai,
      fullMark: 100,
      name: s.criteria.nama
    }));
  };

  // Format data for Bar Chart (Top 5)
  const getBarData = () => {
    return evaluations.slice(0, 5).map((evalu) => {
      const data = {
        name: evalu.employee?.nama.split(' ')[0]
      };
      
      evalu.scores.forEach(s => {
        data[s.criteria.kode] = s.nilai;
      });
      
      return data;
    });
  };

  const COLORS = ['#ffd400', '#fe5f00', '#00dbe8', '#ffa502', '#ff6b81', '#ffcc80', '#ffe57f'];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Laporan & Perangkingan</h1>
          <p className="text-secondary text-sm">Hasil evaluasi akhir dengan metode AHP</p>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="bg-[var(--glass-hover)]/50 border border-[var(--glass-border)] rounded-md px-3 py-1.5 flex items-center gap-2">
            <MdFilterList className="text-secondary" />
            <select 
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="bg-transparent border-none p-0 text-primary font-bold w-32 focus:ring-0 text-sm"
            >
              {periods.length === 0 ? (
                <option value="">Tidak ada periode</option>
              ) : (
                periods.map(p => (
                  <option key={p} value={p} className="bg-secondary">{p}</option>
                ))
              )}
            </select>
          </div>
          
          <button 
            onClick={exportPDF}
            disabled={evaluations.length === 0}
            className="bg-[rgba(255,71,87,0.1)] text-accent-danger border border-[rgba(255,71,87,0.3)] px-3 py-1.5 rounded-md flex items-center gap-2 hover:bg-accent-danger hover:text-primary transition-all disabled:opacity-50 text-sm"
            title="Download PDF"
          >
            <MdPictureAsPdf className="text-lg" /> PDF
          </button>
          
          <button 
            onClick={exportExcel}
            disabled={evaluations.length === 0}
            className="bg-[rgba(46,213,115,0.1)] text-accent-success border border-[rgba(46,213,115,0.3)] px-3 py-1.5 rounded-md flex items-center gap-2 hover:bg-accent-success hover:text-primary transition-all disabled:opacity-50 text-sm"
            title="Download Excel"
          >
            <MdDownload className="text-lg" /> Excel
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <div className="loader"></div>
        </div>
      ) : evaluations.length === 0 ? (
        <div className="glass-card p-12 flex flex-col items-center justify-center text-center">
          <MdEmojiEvents className="text-6xl text-secondary opacity-50 mb-4" />
          <h3 className="text-xl font-bold text-primary mb-2">Belum Ada Data Laporan</h3>
          <p className="text-secondary max-w-md mx-auto">
            Tidak ada data evaluasi untuk periode ini. Silakan lakukan penilaian di menu Evaluasi terlebih dahulu.
          </p>
        </div>
      ) : (
        <>
          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Top 1 Radar Chart */}
            <div className="glass-card p-6 flex flex-col animate-fade-in">
              <h3 className="text-lg font-bold text-primary mb-2 flex items-center gap-2">
                <MdEmojiEvents className="text-accent-warning" /> 
                Performa Karyawan Terbaik
              </h3>
              <p className="text-secondary text-sm mb-4">
                {evaluations[0]?.employee?.nama} (Skor: {evaluations[0]?.totalSkor})
              </p>
              
              <div className="flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="70%" data={getRadarData(evaluations[0])}>
                    <PolarGrid stroke="var(--glass-border)" />
                    <PolarAngleAxis dataKey="subject" tick={{ fill: 'var(--text-secondary)', fontSize: 12 }} />
                    <PolarRadiusAxis angle={30} domain={[0, 100]} tick={{ fill: 'var(--text-secondary)' }} />
                    <Radar 
                      name="Nilai" 
                      dataKey="A" 
                      stroke="var(--accent-primary)" 
                      fill="var(--accent-primary)" 
                      fillOpacity={0.5} 
                    />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--glass-border)' }}
                      itemStyle={{ color: 'var(--text-primary)' }}
                      formatter={(value, name, props) => [value, props.payload.name]}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top 5 Bar Chart Component Comparison */}
            <div className="glass-card p-6 flex flex-col animate-fade-in" style={{ animationDelay: '100ms' }}>
              <h3 className="text-lg font-bold text-primary mb-4">Perbandingan Komponen Nilai (Top 5)</h3>
              
              <div className="flex-1 min-h-[300px]">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={getBarData()}
                    margin={{ top: 20, right: 30, left: 0, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                    <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)', fontSize: 12}} />
                    <YAxis stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)', fontSize: 12}} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--glass-border)', color: 'white', borderRadius: '8px' }}
                    />
                    <Legend wrapperStyle={{ paddingTop: '20px' }} />
                    {criteria.map((c, idx) => (
                      <Bar key={c.kode} dataKey={c.kode} stackId="a" fill={COLORS[idx % COLORS.length]} name={c.nama} />
                    ))}
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>

          {/* Leaderboard Table */}
          <div className="glass-card p-0 overflow-hidden animate-fade-in" style={{ animationDelay: '200ms' }}>
            <div className="p-6 border-b border-[var(--glass-border)]">
              <h3 className="text-lg font-bold text-primary">Peringkat Karyawan (Leaderboard)</h3>
            </div>
            
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[var(--glass-hover)]/20 text-secondary text-sm">
                    <th className="py-4 px-6 font-medium w-24 text-center">Rank</th>
                    <th className="py-4 px-6 font-medium">Karyawan</th>
                    <th className="py-4 px-6 font-medium">Jabatan</th>
                    <th className="py-4 px-6 font-medium text-center">Total Skor</th>
                    <th className="py-4 px-6 font-medium">Status</th>
                    <th className="py-4 px-6 font-medium w-16"></th>
                  </tr>
                </thead>
                <tbody>
                  {evaluations.map((evalu, index) => {
                    const rank = evalu.ranking || (index + 1);
                    const isTop3 = rank <= 3;
                    
                    return (
                      <React.Fragment key={evalu._id}>
                        <tr 
                          className={`border-b border-[var(--glass-border)] transition-colors cursor-pointer ${
                            isTop3 ? 'bg-[rgba(102,126,234,0.05)] hover:bg-[rgba(102,126,234,0.1)]' : 'hover:bg-[var(--glass-hover)]/20'
                          }`}
                          onClick={() => toggleExpand(evalu._id)}
                        >
                          <td className="py-4 px-6 text-center">
                            {rank === 1 ? (
                              <div className="w-8 h-8 rounded-full bg-[rgba(255,165,2,0.2)] text-accent-warning mx-auto flex items-center justify-center font-bold">1</div>
                            ) : rank === 2 ? (
                              <div className="w-8 h-8 rounded-full bg-[rgba(200,214,229,0.2)] text-[#c8d6e5] mx-auto flex items-center justify-center font-bold">2</div>
                            ) : rank === 3 ? (
                              <div className="w-8 h-8 rounded-full bg-[rgba(205,127,50,0.2)] text-[#cd7f32] mx-auto flex items-center justify-center font-bold">3</div>
                            ) : (
                              <span className="text-secondary font-bold">{rank}</span>
                            )}
                          </td>
                          <td className="py-4 px-6">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-primary text-xs font-bold ${
                                isTop3 ? 'bg-gradient' : 'bg-[var(--bg-tertiary)]'
                              }`}>
                                {evalu.employee?.nama?.charAt(0)}
                              </div>
                              <div>
                                <p className="font-bold text-primary">{evalu.employee?.nama}</p>
                                <p className="text-xs text-secondary">{evalu.employee?.nip}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-6 text-secondary text-sm">{evalu.employee?.jabatan}</td>
                          <td className="py-4 px-6 text-center font-bold text-accent-primary">{evalu.totalSkor}</td>
                          <td className="py-4 px-6">
                            {isTop3 ? (
                              <span className="px-2 py-1 text-xs rounded-full bg-[rgba(46,213,115,0.1)] text-accent-success flex items-center gap-1 w-max">
                                <MdCheckCircle className="text-sm" /> Direkomendasikan
                              </span>
                            ) : (
                              <span className="text-secondary text-xs">-</span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-secondary text-center">
                            {expandedRow === evalu._id ? <MdExpandLess className="text-xl" /> : <MdExpandMore className="text-xl" />}
                          </td>
                        </tr>
                        
                        {/* Expandable Detail */}
                        {expandedRow === evalu._id && (
                          <tr className="bg-[rgba(0,0,0,0.2)]">
                            <td colSpan="6" className="p-0 border-b border-[var(--glass-border)]">
                              <div className="p-6">
                                <h4 className="text-sm font-bold text-primary mb-4">Breakdown Nilai Kriteria</h4>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                                  {evalu.scores.map((s, i) => (
                                    <div key={i} className="bg-[var(--glass)] border border-[var(--glass-border)] rounded-lg p-3">
                                      <div className="flex justify-between items-center mb-1">
                                        <span className="text-xs text-secondary">{s.criteria?.kode} ({s.criteria?.bobot}%)</span>
                                        <span className="font-bold text-primary text-sm">{s.nilai}</span>
                                      </div>
                                      <p className="text-xs text-primary font-medium mb-2">{s.criteria?.nama}</p>
                                      
                                      <div className="w-full bg-[var(--glass-hover)] rounded-full h-1.5">
                                        <div 
                                          className="bg-accent-primary h-1.5 rounded-full" 
                                          style={{ width: `${s.nilai}%` }}
                                        ></div>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </td>
                          </tr>
                        )}
                      </React.Fragment>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ReportPage;
