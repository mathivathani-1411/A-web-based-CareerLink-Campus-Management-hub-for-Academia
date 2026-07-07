import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { teacherAnalytics } from '../../dsUtils';

const STATUS_MAP = {
  Pending:  { cls: 'badge-yellow', icon: '' },
  Approved: { cls: 'badge-green',  icon: '' },
  Rejected: { cls: 'badge-red',    icon: '✗'  },
};

export default function FacultyDashboard() {
  const { myFacultyApplications, myInternships, myHackathons, updateStatus } = useApp();
  const [yearFilter, setYearFilter] = useState('All');
  const [preview, setPreview]       = useState(null);
  const [imgError, setImgError]     = useState(false);
  const [showDS, setShowDS]         = useState(false);

  // ── DS Feature 5 & 7: Teacher Analytics ────────────────────
  const dsData = teacherAnalytics(myFacultyApplications);

  const filtered = myFacultyApplications.filter(a =>
    yearFilter === 'All' || a.year === yearFilter
  );

  const stats = [
    { icon: '📋', val: myFacultyApplications.length,                                      lbl: 'Total Applications', color: 'var(--primary-s)' },
    { icon: '', val: myFacultyApplications.filter(a => a.status === 'Pending').length,  lbl: 'Pending Review',     color: 'var(--yellow-s)'  },
    { icon: '', val: myFacultyApplications.filter(a => a.status === 'Approved').length, lbl: 'Approved',           color: 'var(--green-s)'   },
    { icon: '💼', val: myInternships.length,                                              lbl: 'Posted Internships', color: 'var(--teal-s)'    },
    { icon: '', val: myHackathons.length,                                               lbl: 'Posted Hackathons',  color: 'var(--indigo-s)'  },
  ];

  const openPreview = (app) => { setImgError(false); setPreview(app); };

  // date field may be applicationDate (backend) or date (legacy)
  const getDate = (app) => app.applicationDate || app.date || '—';

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <div className="page-head-row">
          <div>
            <h1>Faculty Dashboard</h1>
            <p>Monitor student applications and manage your posted opportunities.</p>
          </div>
          <div className="topbar-actions">
              <button className="btn btn-outline btn-sm"
                onClick={() => setShowDS(v => !v)}>
                {showDS ? '📊 Hide DS Insights' : '📊 DS Insights'}
              </button>
              <button className="btn btn-primary btn-sm">Refresh List</button>
            </div>
        </div>
      </div>

      {/* ─── DS INSIGHTS PANEL ─── */}
      {showDS && (
        <div className="card card-padded animate-fade" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 16 }}>📊 Data Science Insights</h3>

          {/* Summary metrics */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 14, marginBottom: 24 }}>
            {[
              { label: 'Approval Rate',    value: `${dsData.summary.rate}%`,           color: '#10b981' },
              { label: 'Most Popular',     value: dsData.topCompany?.company || '—',   color: '#2563eb' },
              { label: 'Top Applications', value: dsData.topCompany?.count || 0,       color: '#7c3aed' },
            ].map(m => (
              <div key={m.label} style={{ padding: '16px', background: 'var(--bg-alt)',
                borderRadius: 12, border: '1px solid var(--border)', textAlign: 'center' }}>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: m.color }}>{m.value}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', marginTop: 4 }}>{m.label}</div>
              </div>
            ))}
          </div>

          {/* Student Rankings */}
          <h4 style={{ marginBottom: 10, fontSize: '0.9rem', fontWeight: 700 }}> Student Rankings (Window Function)</h4>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 20 }}>
            {dsData.rankings.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No application data yet.</p>
            ) : dsData.rankings.slice(0, 5).map(r => (
              <div key={r.name} style={{ display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 14px', background: 'var(--bg-alt)',
                borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ fontWeight: 800, color: 'var(--primary)', width: 24, textAlign: 'center' }}>#{r.rank}</span>
                <span style={{ flex: 1, fontWeight: 600 }}>{r.name}</span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.year} Year</span>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#10b981',
                  background: '#dcfce7', padding: '2px 10px', borderRadius: 20 }}>
                  {r.approvalRate}% approved
                </span>
                <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{r.total} apps</span>
              </div>
            ))}
          </div>

          {/* Rejection Rates */}
          <h4 style={{ marginBottom: 10, fontSize: '0.9rem', fontWeight: 700 }}>📉 Rejection Rate by Company</h4>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {dsData.rejectionRates.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No data yet.</p>
            ) : dsData.rejectionRates.map(r => (
              <div key={r.company} style={{
                padding: '6px 14px',
                background: r.rate > 50 ? '#fef2f2' : '#f0fdf4',
                border: `1px solid ${r.rate > 50 ? '#fecaca' : '#bbf7d0'}`,
                borderRadius: 20, fontSize: '0.78rem', fontWeight: 600,
                color: r.rate > 50 ? '#dc2626' : '#15803d',
              }}>
                {r.company}: {r.rate}% rejected
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── STATS ROW ─── */}
      <div className="stats-row">
        {stats.map((s, idx) => (
          <div key={idx} className="stat animate-scale" style={{ animationDelay: `${idx * 0.1}s` }}>
            <div className="stat-icon-wrap" style={{ background: s.color }}>
              <span>{s.icon}</span>
            </div>
            <div className="stat-info">
              <div className="stat-val">{s.val}</div>
              <div className="stat-lbl">{s.lbl}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ─── TABLE SECTION ─── */}
      <div className="card animate-fade" style={{ animationDelay: '0.4s' }}>
        <div className="card-header">
          <h3 className="card-title">Student Applications</h3>
          <div className="filter-row" style={{ margin: 0 }}>
            {['All', 'I', 'II', 'III', 'IV'].map(y => (
              <button
                key={y}
                className={`filter-chip ${yearFilter === y ? 'active' : ''}`}
                onClick={() => setYearFilter(y)}
              >
                {y === 'All' ? 'All Years' : `${y} Year`}
              </button>
            ))}
          </div>
        </div>

        <div className="table-wrap">
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Reg. No.</th>
                  <th>Year</th>
                  <th>Internship/Role</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="empty">
                      <div className="empty-icon"></div>
                      <p>No applications found matching your criteria</p>
                    </td>
                  </tr>
                ) : (
                  filtered.map((app, idx) => {
                    const s = STATUS_MAP[app.status] || STATUS_MAP.Pending;
                    return (
                      <tr key={app.id} style={{ animation: `fadeIn 0.3s ease both ${idx * 0.05}s` }}>
                        <td>
                          <div style={{ fontWeight: 600, color: 'var(--text)' }}>{app.studentName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{app.studentEmail}</div>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{app.registerNumber}</td>
                        <td>
                          <span className="badge-gray" style={{ padding: '2px 8px', borderRadius: '4px' }}>
                            {app.year} Yr
                          </span>
                        </td>
                        <td>
                          <div style={{ fontWeight: 600 }}>{app.company}</div>
                          <div style={{ fontSize: '0.8rem', color: 'var(--text-soft)' }}>{app.role}</div>
                        </td>
                        <td>
                          <span className={`badge ${s.cls}`}>
                            {s.icon} {app.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="view-screenshot-btn" onClick={() => openPreview(app)}>
                              Details
                            </button>
                            {app.status === 'Pending' && (
                              <>
                                <button
                                  className="btn btn-sm"
                                  style={{ background: 'var(--success-s)', color: 'var(--success)', border: 'none', padding: '4px 8px' }}
                                  onClick={() => updateStatus(app.id, 'Approved')}
                                >
                                  Approve
                                </button>
                                <button
                                  className="btn btn-sm"
                                  style={{ background: 'var(--error-s)', color: 'var(--error)', border: 'none', padding: '4px 8px' }}
                                  onClick={() => updateStatus(app.id, 'Rejected')}
                                >
                                  Reject
                                </button>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Screenshot Preview Modal */}
      {preview && (
        <div className="overlay" onClick={() => setPreview(null)}>
          <div className="modal animate-scale" onClick={e => e.stopPropagation()} style={{ maxWidth: '800px' }}>
            <div className="modal-head">
              <h3>Application Proof — {preview.studentName}</h3>
              <button className="btn-close" onClick={() => setPreview(null)}>✕</button>
            </div>
            <div className="modal-body" style={{ textAlign: 'center' }}>
              <div style={{ display: 'flex', gap: '20px', marginBottom: '24px', textAlign: 'left' }}>
                <div style={{ flex: 1, padding: '16px', background: 'var(--bg-alt)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Student Details</h4>
                  <div style={{ fontWeight: 600 }}>{preview.studentName}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)' }}>{preview.studentEmail}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)' }}>Reg: {preview.registerNumber}</div>
                </div>
                <div style={{ flex: 1, padding: '16px', background: 'var(--bg-alt)', borderRadius: '12px', border: '1px solid var(--border)' }}>
                  <h4 style={{ fontSize: '0.8rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '8px' }}>Target Opportunity</h4>
                  <div style={{ fontWeight: 600 }}>{preview.company}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)' }}>{preview.role}</div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)' }}>Applied: {getDate(preview)}</div>
                </div>
              </div>

              <div style={{ background: '#0f172a', borderRadius: '16px', padding: '12px', overflow: 'hidden', boxShadow: 'var(--shadow-xl)', border: '1px solid rgba(255,255,255,0.1)' }}>
                {imgError ? (
                  <div style={{ color: '#fff', padding: '60px 20px' }}>
                    <div style={{ fontSize: '3rem', marginBottom: '16px' }}>🖼�</div>
                    <div style={{ fontWeight: 600 }}>Image not found</div>
                    <div style={{ fontSize: '0.9rem', opacity: 0.7 }}>The proof document could not be loaded.</div>
                  </div>
                ) : (
                  <img
                    src={preview.screenshotUrl || preview.proofUrl}
                    alt="Proof"
                    style={{ maxWidth: '100%', display: 'block', margin: '0 auto', borderRadius: '8px' }}
                    onError={() => setImgError(true)}
                  />
                )}
              </div>
            </div>
            <div className="modal-foot">
              <button className="btn btn-outline" onClick={() => setPreview(null)}>Close</button>
              <div style={{ display: 'flex', gap: '12px' }}>
                {preview.screenshotUrl && (
                  <a href={preview.screenshotUrl} target="_blank" rel="noopener noreferrer" className="btn btn-outline">
                    Full Preview
                  </a>
                )}
                {preview.status === 'Pending' && (
                  <>
                    <button className="btn btn-danger" onClick={() => { updateStatus(preview.id, 'Rejected'); setPreview(null); }}>
                      Reject
                    </button>
                    <button className="btn btn-primary" onClick={() => { updateStatus(preview.id, 'Approved'); setPreview(null); }}>
                      Approve Application
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

