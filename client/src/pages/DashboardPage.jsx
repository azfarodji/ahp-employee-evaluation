import React, { useState, useEffect } from 'react';
import { MdPeople, MdAssignment, MdStar, MdAssessment, MdInsertChart } from 'react-icons/md';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../services/api';

const StatCard = ({ title, value, icon, color, delay }) => (
  <div 
    className="glass-card p-6 flex items-center gap-4 animate-fade-in"
    style={{ animationDelay: `${delay}ms` }}
  >
    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-primary ${color}`}>
      {icon}
    </div>
    <div>
      <p className="text-secondary text-sm font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-primary">{value}</h3>
    </div>
  </div>
);

const DashboardPage = () => {
  const [stats, setStats] = useState({
    totalEmployees: 0,
    totalCriteria: 0,
    totalEvaluations: 0,
    avgCR: 0,
    latestPeriod: null,
    top5: [],
    recentEvaluations: []
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchStats = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get('/evaluations/stats/dashboard');
      if (res.data.success) {
        setStats(res.data.data);
      }
    } catch (err) {
      console.error('Error fetching dashboard stats:', err);
      setError(err.response?.data?.message || 'Gagal memuat data dashboard');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4">
          <div className="loader"></div>
          <p className="text-secondary text-sm">Memuat dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="flex flex-col items-center gap-4 text-center">
          <div className="w-16 h-16 rounded-full bg-[var(--glass-hover)] flex items-center justify-center">
            <span className="text-3xl">⚠</span>
          </div>
          <h3 className="text-primary font-semibold text-lg">Gagal Memuat Dashboard</h3>
          <p className="text-secondary text-sm max-w-md">{error}</p>
          <button
            onClick={fetchStats}
            className="px-6 py-2.5 bg-[var(--accent-primary)] text-[var(--bg-primary)] font-semibold rounded-lg hover:shadow-[0_0_20px_var(--accent-primary)] transition-all duration-300 cursor-pointer"
          >
            Coba Lagi
          </button>
        </div>
      </div>
    );
  }

  // Format data for chart — safe with fallback
  const top5 = Array.isArray(stats.top5) ? stats.top5 : [];
  const recentEvals = Array.isArray(stats.recentEvaluations) ? stats.recentEvaluations : [];

  const chartData = top5.map(evalu => ({
    name: evalu?.employee?.nama?.split(' ')[0] || 'N/A',
    score: evalu?.totalSkor || 0
  }));

  const COLORS = ['#ffd400', '#fe5f00', '#00dbe8', '#ffa502', '#ff6b81'];

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-primary mb-1">Dashboard</h1>
          <p className="text-secondary text-sm">Ringkasan sistem evaluasi kinerja karyawan</p>
        </div>
        {stats.latestPeriod && (
          <div className="glass px-4 py-2 text-sm text-accent-primary font-medium">
            Periode Aktif: {stats.latestPeriod}
          </div>
        )}
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard 
          title="Total Karyawan" 
          value={stats.totalEmployees} 
          icon={<MdPeople className="text-2xl" />} 
          color="bg-gradient"
          delay={0}
        />
        <StatCard 
          title="Kriteria Aktif" 
          value={stats.totalCriteria} 
          icon={<MdAssignment className="text-2xl" />} 
          color="bg-gradient"
          delay={100}
        />
        <StatCard 
          title="Evaluasi Selesai" 
          value={stats.totalEvaluations} 
          icon={<MdStar className="text-2xl" />} 
          color="bg-gradient"
          delay={200}
        />
        <StatCard 
          title="Rata-rata CR AHP" 
          value={stats.avgCR > 0 ? stats.avgCR.toFixed(4) : '0.0000'} 
          icon={<MdAssessment className="text-2xl" />} 
          color={stats.avgCR <= 0.1 ? "bg-[var(--accent-success)]" : "bg-[var(--accent-danger)]"}
          delay={300}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="lg:col-span-2 glass-card p-6 animate-fade-in" style={{ animationDelay: '400ms' }}>
          <h3 className="text-lg font-bold text-primary mb-6">Top 5 Performer {stats.latestPeriod ? `(${stats.latestPeriod})` : ''}</h3>
          
          {chartData.length > 0 ? (
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={chartData}
                  margin={{ top: 5, right: 30, left: 0, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--glass-border)" vertical={false} />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} />
                  <YAxis stroke="var(--text-secondary)" tick={{fill: 'var(--text-secondary)'}} domain={[0, 100]} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--glass-border)', color: 'var(--text-primary)', borderRadius: '8px' }}
                    itemStyle={{ color: 'var(--accent-primary)' }}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-72 flex flex-col items-center justify-center text-secondary border border-dashed border-[var(--glass-border)] rounded-lg">
              <MdInsertChart className="text-4xl mb-2 opacity-50" />
              <p>Belum ada data evaluasi</p>
            </div>
          )}
        </div>

        {/* Recent Activity */}
        <div className="glass-card p-6 animate-fade-in" style={{ animationDelay: '500ms' }}>
          <h3 className="text-lg font-bold text-primary mb-6">Evaluasi Terbaru</h3>
          
          {recentEvals.length > 0 ? (
            <div className="flex flex-col gap-4">
              {recentEvals.map((evalu) => (
                <div key={evalu._id} className="flex items-center justify-between p-3 rounded-lg bg-[var(--glass-hover)]/20 hover:bg-[var(--glass-hover)]/50 transition-colors border border-[var(--glass-border)]">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[var(--bg-tertiary)] flex items-center justify-center text-primary font-medium">
                      {evalu.employee?.nama?.charAt(0) || 'U'}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-primary">{evalu.employee?.nama || 'Unknown'}</p>
                      <p className="text-xs text-secondary">{evalu.periode}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-accent-primary">{evalu.totalSkor || 0}</p>
                    <p className="text-xs text-secondary">{evalu.status}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-full min-h-[200px] flex flex-col items-center justify-center text-secondary border border-dashed border-[var(--glass-border)] rounded-lg">
              <MdAssignment className="text-4xl mb-2 opacity-50" />
              <p>Belum ada aktivitas</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;
