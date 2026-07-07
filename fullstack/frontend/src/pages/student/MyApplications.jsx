import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import './MyApplications.css';

// ── DS 1: Approval Probability based on past pattern ─────────
function predictApproval(app, allApplications) {
  const similar = allApplications.filter(a =>
    a.company?.toLowerCase() === app.company?.toLowerCase() && a.id !== app.id
  );
  if (!similar.length) return null;
  const approved = similar.filter(a => a.status === 'Approved').length;
  return Math.round((approved / similar.length) * 100);
}

// ── DS 2: Application trend — which month most applied ───────
function getMonthlyTrend(applications) {
  const months = {};
  applications.forEach(a => {
    const d = a.applicationDate || a.date;
    if (!d) return;
    const key = d.slice(0, 7); // YYYY-MM
    months[key] = (months[key] || 0) + 1;
  });
  return Object.entries(months)
    .sort((a, b) => a[0].localeCompare(b[0]))
    .map(([month, count]) => ({ month, count }));
}

// ── DS 3: Success rate per company ───────────────────────────
function companySuccessRate(applications) {
  const map = {};
  applications.forEach(a => {
    if (!a.company) return;
    if (!map[a.company]) map[a.company] = { total: 0, approved: 0 };
    map[a.company].total++;
    if (a.status === 'Approved') map[a.company].approved++;
  });
  return Object.entries(map)
    .map(([company, d]) => ({
      company,
      total:       d.total,
      approved:    d.approved,
      successRate: Math.round((d.approved / d.total) * 100),
    }))
    .sort((a, b) => b.successRate - a.successRate);
}

// ── DS 4: Waiting time estimate ──────────────────────────────
function waitingDays(applicationDate) {
  if (!applicationDate) return null;
  const applied = new Date(applicationDate);
  const today   = new Date();
  return Math.floor((today - applied) / (1000 * 60 * 60 * 24));
}

export default function MyApplications() {
  const { myApplications } = useApp();
  const [preview, setPreview]   = useState(null);
  const [showDS, setShowDS]     = useState(false);
  const [sortBy, setSortBy]     = useState('date'); // 'date' | 'status' | 'company'

  const counts = {
    total:    myApplications.length,
    pending:  myApplications.filter(a => a.status === 'Pending').length,
    approved: myApplications.filter(a => a.status === 'Approved').length,
    rejected: myApplications.filter(a => a.status === 'Rejected').length,
  };

  // ── DS 2: Monthly trend ──────────────────────────────────────
  const trend = useMemo(() => getMonthlyTrend(myApplications), [myApplications]);

  // ── DS 3: Company success rates ──────────────────────────────
  const companyRates = useMemo(() => companySuccessRate(myApplications), [myApplications]);

  // ── DS 5: Overall success rate ───────────────────────────────
  const successRate = counts.total > 0
    ? Math.round((counts.approved / counts.total) * 100) : 0;

  // ── Sorted applications ──────────────────────────────────────
  const sorted = useMemo(() => {
    const arr = [...myApplications];
    if (sortBy === 'status')  return arr.sort((a, b) => a.status.localeCompare(b.status));
    if (sortBy === 'company') return arr.sort((a, b) => a.company?.localeCompare(b.company));
    return arr; // date — default order
  }, [myApplications, sortBy]);

  const stats = [
    { label: 'Submissions', value: counts.total,    icon: '📋', color: 'indigo' },
    { label: 'In Review',   value: counts.pending,  icon: '', color: 'amber'  },
    { label: 'Secured',     value: counts.approved, icon: '', color: 'teal'   },
    { label: 'Declined',    value: counts.rejected, icon: '❌', color: 'rose'   },
  ];

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 style={{ fontSize: '2.5rem' }}>Application Tracker</h1>
            <p>Monitor your internship applications with AI-powered insights.</p>
          </div>
          <button
            onClick={() => setShowDS(v => !v)}
            style={{ padding: '8px 16px', borderRadius: 8, border: 'none', cursor: 'pointer',
              background: showDS ? 'var(--primary)' : 'var(--bg-alt)',
              color: showDS ? 'white' : 'var(--text-soft)',
              fontWeight: 700, fontSize: '0.82rem' }}>
             {showDS ? 'Hide DS Insights' : 'Show DS Insights'}
          </button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="stats-row animate-fade" style={{ animationDelay: '0.1s' }}>
        {stats.map(stat => (
          <div className="stat-card" key={stat.label}>
            <div className={`stat-icon icon-${stat.color}`}>{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── DS Insights Panel ── */}
      {showDS && myApplications.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
          gap: 16, marginTop: 24 }} className="animate-fade">

          {/* DS 5: Success Rate KPI */}
          <div className="card card-padded">
            <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
              � Your Success Rate
            </h4>
            <div style={{ textAlign: 'center', marginBottom: 10 }}>
              <div style={{ fontSize: '2.4rem', fontWeight: 800,
                color: successRate >= 50 ? '#10b981' : successRate >= 25 ? '#f59e0b' : '#ef4444' }}>
                {successRate}%
              </div>
              <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                {counts.approved} approved out of {counts.total}
              </div>
            </div>
            <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden' }}>
              <div style={{ height: '100%', borderRadius: 4, width: `${successRate}%`,
                background: successRate >= 50 ? '#10b981' : successRate >= 25 ? '#f59e0b' : '#ef4444',
                transition: 'width 0.8s ease' }} />
            </div>
          </div>

          {/* DS 2: Monthly Trend */}
          <div className="card card-padded">
            <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
               Application Trend
            </h4>
            {trend.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No trend data yet
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {trend.map(t => (
                  <div key={t.month} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', width: 60 }}>
                      {t.month}
                    </span>
                    <div style={{ flex: 1, height: 6, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{ height: '100%', borderRadius: 4,
                        width: `${Math.min((t.count / Math.max(...trend.map(x => x.count))) * 100, 100)}%`,
                        background: 'var(--primary)', transition: 'width 0.6s ease' }} />
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--text)', width: 16 }}>
                      {t.count}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* DS 3: Company Success Rates */}
          <div className="card card-padded">
            <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
              🏢 Company Success Rate
            </h4>
            {companyRates.length === 0 ? (
              <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                No data yet
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {companyRates.map(c => (
                  <div key={c.company} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <span style={{ flex: 1, fontSize: '0.82rem', fontWeight: 600 }}>{c.company}</span>
                    <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px',
                      borderRadius: 20,
                      background: c.successRate >= 50 ? '#dcfce7' : c.successRate > 0 ? '#fef9c3' : '#fef2f2',
                      color:      c.successRate >= 50 ? '#15803d' : c.successRate > 0 ? '#854d0e' : '#dc2626' }}>
                      {c.successRate}%
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Applications Table */}
      <div className="card animate-fade" style={{ animationDelay: '0.2s', marginTop: '24px' }}>
        <div className="card-header" style={{ padding: '20px 24px' }}>
          <h3 className="card-title">Submission History</h3>
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Sort:</span>
            {['date', 'status', 'company'].map(s => (
              <button key={s} onClick={() => setSortBy(s)}
                style={{ padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer',
                  fontSize: '0.75rem', fontWeight: 600,
                  background: sortBy === s ? 'var(--primary)' : 'var(--bg-alt)',
                  color: sortBy === s ? 'white' : 'var(--text-soft)' }}>
                {s.charAt(0).toUpperCase() + s.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {myApplications.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 32px' }}>
            <div style={{ fontSize: '4rem', marginBottom: '20px' }}>📋</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>No Applications Yet</h3>
            <p style={{ color: 'var(--text-muted)' }}>Explore the dashboard and start your career journey today.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Target Company</th>
                  <th>Applied Role</th>
                  <th>Date</th>
                  <th>Waiting</th>
                  <th>DS Insight</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'right' }}>Evidence</th>
                </tr>
              </thead>
              <tbody>
                {sorted.map((app, idx) => {
                  // ── DS 1: Approval probability ──────────────
                  const prob    = predictApproval(app, myApplications);
                  // ── DS 4: Waiting days ──────────────────────
                  const waiting = waitingDays(app.applicationDate || app.date);

                  return (
                    <tr key={app.id} className="animate-fade"
                      style={{ animationDelay: `${0.2 + idx * 0.05}s` }}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text)' }}>{app.company}</div>
                      </td>
                      <td>{app.role}</td>
                      <td style={{ color: 'var(--text-soft)', fontSize: '0.85rem' }}>
                        {app.applicationDate || app.date}
                      </td>
                      {/* DS 4: Waiting days */}
                      <td style={{ fontSize: '0.82rem' }}>
                        {app.status === 'Pending' && waiting !== null ? (
                          <span style={{
                            color: waiting > 14 ? '#ef4444' : waiting > 7 ? '#f59e0b' : '#10b981',
                            fontWeight: 600 }}>
                            {waiting}d
                          </span>
                        ) : '—'}
                      </td>
                      {/* DS 1: Approval probability */}
                      <td>
                        {app.status === 'Pending' && prob !== null ? (
                          <span style={{ fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px',
                            borderRadius: 20,
                            background: prob >= 50 ? '#dcfce7' : prob >= 25 ? '#fef9c3' : '#fef2f2',
                            color:      prob >= 50 ? '#15803d' : prob >= 25 ? '#854d0e' : '#dc2626' }}>
                            📈 {prob}% likely
                          </span>
                        ) : '—'}
                      </td>
                      <td>
                        <span className={`badge badge-${
                          app.status === 'Approved' ? 'teal' :
                          app.status === 'Rejected' ? 'rose' : 'amber'}`}>
                          {app.status}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        {app.screenshotName || app.screenshotUrl ? (
                          <button className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => setPreview(app)}>
                            👁 View Proof
                          </button>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>None</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {preview && (
        <div className="overlay animate-fade" onClick={() => setPreview(null)}>
          <div className="modal animate-scale" style={{ maxWidth: '500px' }}
            onClick={e => e.stopPropagation()}>
            <div className="modal-head">
              <h3>Submission Proof</h3>
              <button className="btn-close" onClick={() => setPreview(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              {preview.screenshotUrl ? (
                <img src={preview.screenshotUrl} alt="proof"
                  style={{ width: '100%', borderRadius: 8, marginBottom: 16 }}
                  onError={e => { e.target.style.display = 'none'; }} />
              ) : (
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>📎</div>
              )}
              <h4 style={{ marginBottom: 4 }}>{preview.screenshotName || 'Proof Document'}</h4>
              <p style={{ color: 'var(--text-soft)', fontSize: '0.9rem', marginBottom: 16 }}>
                {preview.role} at {preview.company}
              </p>
              {preview.screenshotUrl && (
                <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
                  <a href={preview.screenshotUrl} target="_blank" rel="noopener noreferrer"
                    className="btn btn-outline" style={{ fontSize: '0.85rem' }}>
                     Open Full
                  </a>
                  <a href={preview.screenshotUrl} download={preview.screenshotName}
                    className="btn btn-primary" style={{ fontSize: '0.85rem' }}>
                    ⬇ Download
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

