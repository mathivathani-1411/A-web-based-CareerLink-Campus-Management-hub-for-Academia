import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend
} from 'recharts';
import './AnalyticsDashboard.css';

const STATUS_COLORS = ['#10b981', '#f59e0b', '#ef4444'];

// ── DS: Monthly application trend ────────────────────────────
function monthlyTrend(applications) {
  const map = {};
  applications.forEach(a => {
    const d = a.applicationDate || a.date;
    if (!d) return;
    const key = d.slice(0, 7);
    if (!map[key]) map[key] = { month: key, total: 0, approved: 0, rejected: 0 };
    map[key].total++;
    if (a.status === 'Approved') map[key].approved++;
    if (a.status === 'Rejected') map[key].rejected++;
  });
  return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
}

// ── DS: Student rankings ──────────────────────────────────────
function rankStudents(applications) {
  const map = {};
  applications.forEach(a => {
    if (!a.studentName) return;
    if (!map[a.studentName]) map[a.studentName] = { total: 0, approved: 0, year: a.year };
    map[a.studentName].total++;
    if (a.status === 'Approved') map[a.studentName].approved++;
  });
  return Object.entries(map)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([name, d], i) => ({
      rank: i + 1, name, year: d.year, total: d.total, approved: d.approved,
      rate: d.total > 0 ? Math.round((d.approved / d.total) * 100) : 0,
    }));
}

// ── DS: Rejection rate per company ───────────────────────────
function rejectionByCompany(applications) {
  const map = {};
  applications.forEach(a => {
    if (!a.company) return;
    if (!map[a.company]) map[a.company] = { total: 0, rejected: 0 };
    map[a.company].total++;
    if (a.status === 'Rejected') map[a.company].rejected++;
  });
  return Object.entries(map)
    .map(([company, d]) => ({
      company, total: d.total,
      rejRate: Math.round((d.rejected / d.total) * 100),
    }))
    .sort((a, b) => b.rejRate - a.rejRate);
}

export default function AnalyticsDashboard() {
  const { applications, myInternships, myHackathons } = useApp();

  const total    = applications.length;
  const approved = applications.filter(a => a.status === 'Approved').length;
  const pending  = applications.filter(a => a.status === 'Pending').length;
  const rejected = applications.filter(a => a.status === 'Rejected').length;
  const rate     = total > 0 ? +((approved / total) * 100).toFixed(1) : 0;

  // ── DS computations ──────────────────────────────────────────
  const trend    = useMemo(() => monthlyTrend(applications),    [applications]);
  const rankings = useMemo(() => rankStudents(applications),    [applications]);
  const rejRates = useMemo(() => rejectionByCompany(applications), [applications]);

  const pieData = [
    { name: 'Approved', value: approved },
    { name: 'Pending',  value: pending  },
    { name: 'Rejected', value: rejected },
  ].filter(d => d.value > 0);

  const yearMap = { I: 0, II: 0, III: 0, IV: 0 };
  applications.forEach(a => { if (a.year in yearMap) yearMap[a.year]++; });
  const yearData = Object.entries(yearMap).map(([y, c]) => ({ year: `${y} Year`, count: c }));

  const companyMap = {};
  applications.forEach(a => {
    if (a.company) companyMap[a.company] = (companyMap[a.company] || 0) + 1;
  });
  const companyData = Object.entries(companyMap)
    .sort((a, b) => b[1] - a[1]).slice(0, 6)
    .map(([company, count]) => ({ company, count }));

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <h1 style={{ fontSize: '2.5rem' }}>Faculty Analytics</h1>
        <p>Data science insights from all student applications to your posted opportunities.</p>
      </div>

      {/* Stat Cards */}
      <div className="stats-row animate-fade" style={{ animationDelay: '0.1s' }}>
        {[
          { label: 'Total Applications', value: total,           icon: '📊', color: 'indigo' },
          { label: 'Approved',           value: approved,        icon: '', color: 'teal'   },
          { label: 'Pending',            value: pending,         icon: '', color: 'amber'  },
          { label: 'Approval Rate',      value: `${rate}%`,      icon: '📈', color: 'rose'   },
          { label: 'My Internships',     value: myInternships.length, icon: '💼', color: 'indigo' },
          { label: 'My Hackathons',      value: myHackathons.length,  icon: '', color: 'teal'   },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon icon-${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Row 1: Pie + Year Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
        gap: 24, marginTop: 24 }}>

        <div className="card animate-fade" style={{ animationDelay: '0.2s' }}>
          <div className="card-header">
            <h3 className="card-title">Status Distribution</h3>
            <span className="badge badge-indigo">Pie Chart</span>
          </div>
          <div className="card-padded" style={{ height: 300 }}>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name"
                    cx="50%" cy="50%" innerRadius={70} outerRadius={95} paddingAngle={4}>
                    {pieData.map((e, i) => (
                      <Cell key={e.name} fill={STATUS_COLORS[i]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100%', color: 'var(--text-muted)' }}>No data yet</div>
            )}
          </div>
        </div>

        <div className="card animate-fade" style={{ animationDelay: '0.3s' }}>
          <div className="card-header">
            <h3 className="card-title">Applications by Year</h3>
            <span className="badge badge-teal">Bar Chart</span>
          </div>
          <div className="card-padded" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearData} margin={{ top: 20, right: 20, left: 0, bottom: 0 }}>
                <XAxis dataKey="year" axisLine={false} tickLine={false}
                  tick={{ fill: 'var(--text-soft)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false}
                  tick={{ fill: 'var(--text-soft)', fontSize: 12 }} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                <Bar dataKey="count" fill="var(--primary)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Monthly Trend + Company Popularity */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
        gap: 24, marginTop: 24 }}>

        {/* ── DS: Monthly Trend ── */}
        <div className="card animate-fade" style={{ animationDelay: '0.4s' }}>
          <div className="card-header">
            <h3 className="card-title">Monthly Application Trend</h3>
            <span className="badge badge-indigo">Line Chart</span>
          </div>
          <div className="card-padded" style={{ height: 280 }}>
            {trend.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trend} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text-soft)', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text-soft)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="total"    stroke="#2563eb" strokeWidth={2} dot={{ r: 4 }} name="Total" />
                  <Line type="monotone" dataKey="approved" stroke="#10b981" strokeWidth={2} dot={{ r: 4 }} name="Approved" />
                  <Line type="monotone" dataKey="rejected" stroke="#ef4444" strokeWidth={2} dot={{ r: 4 }} name="Rejected" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📈</div>
                <p>Not enough data for trend</p>
              </div>
            )}
          </div>
        </div>

        {/* ── DS: Company Popularity ── */}
        <div className="card animate-fade" style={{ animationDelay: '0.5s' }}>
          <div className="card-header">
            <h3 className="card-title">Company Popularity</h3>
            <span className="badge badge-amber">Subquery</span>
          </div>
          <div className="card-padded" style={{ height: 280 }}>
            {companyData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={companyData} layout="vertical"
                  margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="company" axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text)', fontSize: 12, fontWeight: 500 }} width={90} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                  <Bar dataKey="count" fill="#7c3aed" radius={[0, 6, 6, 0]} barSize={18} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center',
                height: '100%', color: 'var(--text-muted)' }}>No data yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Row 3: Student Rankings + Rejection Rates */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(380px, 1fr))',
        gap: 24, marginTop: 24 }}>

        {/* ── DS: Student Rankings (Window Function) ── */}
        <div className="card animate-fade" style={{ animationDelay: '0.6s' }}>
          <div className="card-header">
            <h3 className="card-title">Student Rankings</h3>
            <span className="badge badge-teal">Window Function</span>
          </div>
          <div className="card-padded">
            {rankings.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: 20 }}>
                No student data yet
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {rankings.slice(0, 6).map(r => (
                  <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 10,
                    padding: '10px 14px', background: 'var(--bg-alt)',
                    borderRadius: 10, border: '1px solid var(--border)' }}>
                    <span style={{ fontWeight: 800, color: 'var(--primary)', width: 24,
                      textAlign: 'center', fontSize: '0.9rem' }}>#{r.rank}</span>
                    <span style={{ flex: 1, fontWeight: 600, fontSize: '0.88rem' }}>{r.name}</span>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{r.year} Yr</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px',
                      borderRadius: 20,
                      background: r.rate >= 50 ? '#dcfce7' : r.rate > 0 ? '#fef9c3' : '#f1f5f9',
                      color:      r.rate >= 50 ? '#15803d' : r.rate > 0 ? '#854d0e' : '#64748b' }}>
                      {r.rate}% ✓
                    </span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                      {r.total} apps
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ── DS: Rejection Rate Analysis ── */}
        <div className="card animate-fade" style={{ animationDelay: '0.7s' }}>
          <div className="card-header">
            <h3 className="card-title">Rejection Rate by Company</h3>
            <span className="badge badge-rose">Probability</span>
          </div>
          <div className="card-padded">
            {rejRates.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: 20 }}>
                No rejection data yet
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {rejRates.map(r => (
                  <div key={r.company}>
                    <div style={{ display: 'flex', justifyContent: 'space-between',
                      marginBottom: 4, fontSize: '0.82rem' }}>
                      <span style={{ fontWeight: 600 }}>{r.company}</span>
                      <span style={{ fontWeight: 700,
                        color: r.rejRate > 60 ? '#dc2626' : r.rejRate > 30 ? '#d97706' : '#059669' }}>
                        {r.rejRate}% rejected
                      </span>
                    </div>
                    <div style={{ height: 6, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 4,
                        width: `${r.rejRate}%`,
                        background: r.rejRate > 60 ? '#ef4444' : r.rejRate > 30 ? '#f59e0b' : '#10b981',
                        transition: 'width 0.6s ease' }} />
                    </div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: 2 }}>
                      {r.total} total applications
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

