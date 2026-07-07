import { useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import {
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, Tooltip, ResponsiveContainer, Legend, RadarChart,
  Radar, PolarGrid, PolarAngleAxis
} from 'recharts';
import './StudentAnalytics.css';

const STATUS_COLORS = { Approved: '#10b981', Pending: '#f59e0b', Rejected: '#ef4444' };
const YEAR_COLORS   = ['#2563eb', '#7c3aed', '#0891b2', '#059669'];

// ── DS: Performance Score (weighted) ─────────────────────────
function calcPerformanceScore(approved, pending, rejected, total) {
  if (!total) return 0;
  return Math.round(((approved * 3 + pending * 1 - rejected * 1) / (total * 3)) * 100);
}

// ── DS: Monthly trend from applicationDate ───────────────────
function buildMonthlyTrend(applications) {
  const map = {};
  applications.forEach(a => {
    const d = a.applicationDate || a.date;
    if (!d) return;
    const key = d.slice(0, 7);
    if (!map[key]) map[key] = { month: key, total: 0, approved: 0 };
    map[key].total++;
    if (a.status === 'Approved') map[key].approved++;
  });
  return Object.values(map).sort((a, b) => a.month.localeCompare(b.month));
}

// ── DS: Skill coverage radar data ────────────────────────────
function buildSkillRadar(studentSkills, internships) {
  const categories = {
    'Frontend':  ['react', 'vue', 'html', 'css', 'javascript', 'typescript'],
    'Backend':   ['java', 'spring', 'node', 'python', 'django', 'flask'],
    'Database':  ['sql', 'mysql', 'mongodb', 'postgresql', 'redis'],
    'ML/AI':     ['tensorflow', 'pytorch', 'scikit', 'pandas', 'numpy', 'ml'],
    'DevOps':    ['docker', 'kubernetes', 'aws', 'azure', 'linux', 'ci/cd'],
    'Design':    ['figma', 'css', 'prototyping', 'ux', 'ui', 'adobe'],
  };
  const studentSet = new Set(
    (studentSkills || '').toLowerCase().split(/[,\s]+/).filter(Boolean)
  );
  return Object.entries(categories).map(([cat, keywords]) => {
    const matched = keywords.filter(k => studentSet.has(k)).length;
    return { category: cat, score: Math.round((matched / keywords.length) * 100) };
  });
}

export default function StudentAnalytics() {
  const { myApplications, user, internships } = useApp();

  const applications = myApplications || [];
  const total    = applications.length;
  const approved = applications.filter(a => a.status === 'Approved').length;
  const pending  = applications.filter(a => a.status === 'Pending').length;
  const rejected = applications.filter(a => a.status === 'Rejected').length;
  const rate     = total > 0 ? +((approved / total) * 100).toFixed(1) : 0;

  // ── DS: Performance Score ────────────────────────────────────
  const perfScore = calcPerformanceScore(approved, pending, rejected, total);

  // ── DS: Monthly Trend ────────────────────────────────────────
  const monthlyTrend = useMemo(() => buildMonthlyTrend(applications), [applications]);

  // ── DS: Skill Radar ──────────────────────────────────────────
  const skillRadar = useMemo(
    () => buildSkillRadar(user?.skills, internships),
    [user?.skills, internships]
  );

  const pieData = [
    { status: 'Approved', count: approved },
    { status: 'Pending',  count: pending  },
    { status: 'Rejected', count: rejected },
  ].filter(d => d.count > 0);

  const yearMap = { I: 0, II: 0, III: 0, IV: 0 };
  applications.forEach(a => { if (a.year in yearMap) yearMap[a.year]++; });
  const yearData = Object.entries(yearMap).map(([y, count]) => ({ year: `${y} Year`, count }));

  const companyMap = {};
  applications.forEach(a => {
    if (a.company) companyMap[a.company] = (companyMap[a.company] || 0) + 1;
  });
  const topData = Object.entries(companyMap)
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([company, count]) => ({ company, applications: count }));

  const circumference = 2 * Math.PI * 44;
  const dashOffset    = circumference - (rate / 100) * circumference;

  const statCards = [
    { label: 'Submissions',  value: total,    icon: '📋', color: 'indigo' },
    { label: 'Secured',      value: approved, icon: '', color: 'teal'   },
    { label: 'In Review',    value: pending,  icon: '', color: 'amber'  },
    { label: 'Unsuccessful', value: rejected, icon: '❌', color: 'rose'   },
  ];

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <h1 style={{ fontSize: '2.5rem' }}>Placement Insights</h1>
        <p>Data-driven breakdown of your application patterns and success metrics.</p>
      </div>

      {/* Stat Cards */}
      <div className="stats-row animate-fade" style={{ animationDelay: '0.1s' }}>
        {statCards.map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon icon-${s.color}`}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── DS: Performance Score Banner ── */}
      {total > 0 && (
        <div className="card card-padded animate-fade"
          style={{ marginTop: 24, animationDelay: '0.15s',
            background: perfScore >= 60
              ? 'linear-gradient(135deg,#ecfdf5,#d1fae5)'
              : perfScore >= 30
              ? 'linear-gradient(135deg,#fffbeb,#fef3c7)'
              : 'linear-gradient(135deg,#fef2f2,#fee2e2)',
            border: `1px solid ${perfScore >= 60 ? '#6ee7b7' : perfScore >= 30 ? '#fcd34d' : '#fca5a5'}` }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 20, flexWrap: 'wrap' }}>
            <div style={{ textAlign: 'center', minWidth: 80 }}>
              <div style={{ fontSize: '2.4rem', fontWeight: 800,
                color: perfScore >= 60 ? '#059669' : perfScore >= 30 ? '#d97706' : '#dc2626' }}>
                {perfScore}
              </div>
              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: 'var(--text-muted)',
                textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                Performance Score
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 700, fontSize: '1rem', marginBottom: 4 }}>
                {perfScore >= 60 ? ' Excellent Performance!' :
                 perfScore >= 30 ? '📈 Good Progress — Keep Going!' :
                 '💪 Keep Applying — Improve Your Score!'}
              </div>
              <div style={{ fontSize: '0.82rem', color: 'var(--text-soft)' }}>
                Score = (Approved×3 + Pending×1 − Rejected×1) ÷ Max possible × 100
              </div>
            </div>
            <div style={{ display: 'flex', gap: 12 }}>
              {[
                { label: 'Approval Rate', value: `${rate}%`, color: '#10b981' },
                { label: 'Pending Rate',  value: `${total > 0 ? Math.round(pending/total*100) : 0}%`, color: '#f59e0b' },
              ].map(m => (
                <div key={m.label} style={{ textAlign: 'center', padding: '8px 16px',
                  background: 'rgba(255,255,255,0.6)', borderRadius: 10 }}>
                  <div style={{ fontSize: '1.3rem', fontWeight: 800, color: m.color }}>{m.value}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{m.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Row 1: Pie + Bar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: 24, marginTop: 24 }}>

        <div className="card animate-fade" style={{ animationDelay: '0.2s' }}>
          <div className="card-header">
            <h3 className="card-title">Success Distribution</h3>
            <span className="badge badge-indigo">Pie Chart</span>
          </div>
          <div className="card-padded" style={{ height: 300 }}>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={pieData} dataKey="count" nameKey="status"
                    cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5}>
                    {pieData.map(e => (
                      <Cell key={e.status} fill={STATUS_COLORS[e.status] || '#cbd5e1'} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>📊</div>
                <p>No data yet</p>
              </div>
            )}
          </div>
        </div>

        <div className="card animate-fade" style={{ animationDelay: '0.3s' }}>
          <div className="card-header">
            <h3 className="card-title">Activity by Academic Year</h3>
            <span className="badge badge-teal">Bar Chart</span>
          </div>
          <div className="card-padded" style={{ height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={yearData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                <XAxis dataKey="year" axisLine={false} tickLine={false}
                  tick={{ fill: 'var(--text-soft)', fontSize: 12 }} />
                <YAxis axisLine={false} tickLine={false}
                  tick={{ fill: 'var(--text-soft)', fontSize: 12 }} />
                <Tooltip cursor={{ fill: 'var(--bg-soft)' }}
                  contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                <Bar dataKey="count" fill="var(--primary)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 2: Monthly Trend + Skill Radar */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: 24, marginTop: 24 }}>

        {/* ── DS: Monthly Trend Line Chart ── */}
        <div className="card animate-fade" style={{ animationDelay: '0.4s' }}>
          <div className="card-header">
            <h3 className="card-title">Monthly Application Trend</h3>
            <span className="badge badge-indigo">Line Chart</span>
          </div>
          <div className="card-padded" style={{ height: 260 }}>
            {monthlyTrend.length > 1 ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={monthlyTrend}
                  margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                  <XAxis dataKey="month" axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text-soft)', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text-soft)', fontSize: 11 }} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                  <Legend />
                  <Line type="monotone" dataKey="total" stroke="#2563eb"
                    strokeWidth={2} dot={{ r: 4 }} name="Total" />
                  <Line type="monotone" dataKey="approved" stroke="#10b981"
                    strokeWidth={2} dot={{ r: 4 }} name="Approved" />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📈</div>
                <p style={{ fontSize: '0.85rem' }}>Apply to more internships to see trend</p>
              </div>
            )}
          </div>
        </div>

        {/* ── DS: Skill Coverage Radar ── */}
        <div className="card animate-fade" style={{ animationDelay: '0.5s' }}>
          <div className="card-header">
            <h3 className="card-title">Skill Coverage Radar</h3>
            <span className="badge badge-teal">Radar Chart</span>
          </div>
          <div className="card-padded" style={{ height: 260 }}>
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={skillRadar}>
                <PolarGrid stroke="var(--border)" />
                <PolarAngleAxis dataKey="category"
                  tick={{ fill: 'var(--text-soft)', fontSize: 11 }} />
                <Radar name="Your Skills" dataKey="score"
                  stroke="#2563eb" fill="#2563eb" fillOpacity={0.25} />
                <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }}
                  formatter={v => [`${v}%`, 'Coverage']} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Top Companies + KPI Circle */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))',
        gap: 24, marginTop: 24 }}>

        <div className="card animate-fade" style={{ animationDelay: '0.6s' }}>
          <div className="card-header">
            <h3 className="card-title">Top Targeted Organizations</h3>
            <span className="badge badge-amber">Popularity</span>
          </div>
          <div className="card-padded" style={{ height: 260 }}>
            {topData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topData} layout="vertical"
                  margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                  <XAxis type="number" hide />
                  <YAxis type="category" dataKey="company" axisLine={false} tickLine={false}
                    tick={{ fill: 'var(--text)', fontSize: 12, fontWeight: 500 }} width={100} />
                  <Tooltip contentStyle={{ borderRadius: 12, border: 'none', boxShadow: 'var(--shadow-lg)' }} />
                  <Bar dataKey="applications" fill="var(--primary)" radius={[0, 4, 4, 0]} barSize={20} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', height: '100%', color: 'var(--text-muted)' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>🏢</div>
                <p>Awaiting company data</p>
              </div>
            )}
          </div>
        </div>

        <div className="card animate-fade" style={{ animationDelay: '0.7s' }}>
          <div className="card-header">
            <h3 className="card-title">Overall Success KPI</h3>
            <span className="badge badge-indigo">Realtime</span>
          </div>
          <div className="card-padded" style={{ display: 'flex', alignItems: 'center',
            justifyContent: 'center', gap: 40, height: 260 }}>
            <div style={{ position: 'relative', width: 150, height: 150 }}>
              <svg width="150" height="150" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="44" fill="none" stroke="var(--bg-soft)" strokeWidth="8" />
                <circle cx="50" cy="50" r="44" fill="none" stroke="var(--teal)" strokeWidth="8"
                  strokeDasharray={circumference} strokeDashoffset={dashOffset}
                  strokeLinecap="round" transform="rotate(-90 50 50)"
                  style={{ transition: 'stroke-dashoffset 1.5s ease-out' }} />
              </svg>
              <div style={{ position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                <span style={{ fontSize: '1.8rem', fontWeight: 800, color: 'var(--text)' }}>{rate}%</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-soft)',
                  textTransform: 'uppercase', letterSpacing: '1px' }}>Approved</span>
              </div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[
                { color: 'var(--teal)',  label: `Approved: ${approved}` },
                { color: 'var(--amber)', label: `Pending: ${pending}`   },
                { color: 'var(--rose)',  label: `Rejected: ${rejected}` },
              ].map(r => (
                <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ width: 12, height: 12, borderRadius: '50%', background: r.color }} />
                  <span style={{ fontSize: '0.9rem', fontWeight: 500 }}>{r.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

