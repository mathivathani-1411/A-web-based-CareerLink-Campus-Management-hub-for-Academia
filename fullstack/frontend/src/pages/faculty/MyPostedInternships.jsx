import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import EditPost from './EditPost';

// ── DS: Stats per internship ──────────────────────────────────
function internshipStats(internship, applications) {
  const apps = applications.filter(a =>
    a.company?.toLowerCase() === internship.company?.toLowerCase() &&
    a.role?.toLowerCase()    === internship.role?.toLowerCase()
  );
  const total    = apps.length;
  const approved = apps.filter(a => a.status === 'Approved').length;
  const pending  = apps.filter(a => a.status === 'Pending').length;
  const rate     = total > 0 ? Math.round((approved / total) * 100) : 0;
  return { total, approved, pending, rate };
}

// ── DS: Demand score (applications relative to average) ───────
function demandScore(appCount, avgCount) {
  if (!avgCount) return 'Normal';
  const ratio = appCount / avgCount;
  if (ratio >= 1.5) return '🔥 High Demand';
  if (ratio >= 0.8) return '📊 Normal';
  return '📉 Low Interest';
}

export default function MyPostedInternships() {
  const { myInternships, deleteInternship, applications } = useApp();
  const [editModal, setEditModal] = useState({ isOpen: false, type: null, id: null });

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this internship?')) return;
    await deleteInternship(id);
  };

  const handleEdit = (id) => {
    setEditModal({ isOpen: true, type: 'internship', id });
  };

  // ── DS: Compute stats for each internship ────────────────────
  const statsMap = useMemo(() => {
    const map = {};
    myInternships.forEach(i => {
      map[i.id] = internshipStats(i, applications);
    });
    return map;
  }, [myInternships, applications]);

  // ── DS: Average applications per internship ──────────────────
  const avgApps = useMemo(() => {
    if (!myInternships.length) return 0;
    const total = myInternships.reduce((sum, i) => sum + (statsMap[i.id]?.total || 0), 0);
    return total / myInternships.length;
  }, [myInternships, statsMap]);

  // ── DS: Summary totals ───────────────────────────────────────
  const summary = useMemo(() => {
    const totalApps = Object.values(statsMap).reduce((s, d) => s + d.total, 0);
    const totalApproved = Object.values(statsMap).reduce((s, d) => s + d.approved, 0);
    const overallRate = totalApps > 0 ? Math.round((totalApproved / totalApps) * 100) : 0;
    return { totalApps, totalApproved, overallRate };
  }, [statsMap]);

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <h1 style={{ fontSize: '2.5rem' }}>Managed Internships</h1>
        <p>Review your posted opportunities with real-time application analytics.</p>
      </div>

      {/* ── DS: Summary Stats ── */}
      {myInternships.length > 0 && (
        <div className="stats-row animate-fade" style={{ animationDelay: '0.1s' }}>
          {[
            { label: 'Posted',           value: myInternships.length,  icon: '💼', color: 'indigo' },
            { label: 'Total Applications',value: summary.totalApps,    icon: '📋', color: 'teal'   },
            { label: 'Total Approved',    value: summary.totalApproved, icon: '', color: 'amber'  },
            { label: 'Overall Rate',      value: `${summary.overallRate}%`, icon: '📈', color: 'rose' },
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
      )}

      {myInternships.length === 0 ? (
        <div className="card card-padded animate-scale"
          style={{ textAlign: 'center', padding: '64px 32px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}>💼</div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>No Listings Found</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            You haven't posted any internship opportunities yet.
          </p>
          <button className="btn btn-primary"
            onClick={() => window.location.hash = '#upload-internship'}>
            + Post Now
          </button>
        </div>
      ) : (
        <div className="card animate-fade" style={{ animationDelay: '0.2s' }}>
          <div className="card-header" style={{ padding: '20px 24px' }}>
            <h3 className="card-title">Active Internship Listings</h3>
            <span className="badge badge-indigo">{myInternships.length} LIVE</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Organization & Role</th>
                  <th>Target Year</th>
                  <th>Duration</th>
                  <th>Applications</th>
                  <th>Approval Rate</th>
                  <th>Demand</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myInternships.map((i, idx) => {
                  const s = statsMap[i.id] || { total: 0, approved: 0, pending: 0, rate: 0 };
                  const demand = demandScore(s.total, avgApps);
                  return (
                    <tr key={i.id} className="animate-fade"
                      style={{ animationDelay: `${0.1 + idx * 0.05}s` }}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1rem' }}>
                          {i.company}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)', marginTop: 2 }}>
                          {i.role}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-teal">
                          {i.eligibleYear || i.year || 'All'}
                        </span>
                      </td>
                      <td style={{ fontWeight: 500, color: 'var(--text-muted)' }}>{i.duration}</td>

                      {/* ── DS: Application count with breakdown ── */}
                      <td>
                        <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text)' }}>
                          {s.total}
                        </div>
                        {s.total > 0 && (
                          <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                            {s.approved} approved · {s.pending} pending
                          </div>
                        )}
                      </td>

                      {/* ── DS: Approval rate bar ── */}
                      <td style={{ minWidth: 100 }}>
                        {s.total > 0 ? (
                          <div>
                            <div style={{ display: 'flex', justifyContent: 'space-between',
                              fontSize: '0.75rem', marginBottom: 3 }}>
                              <span style={{ fontWeight: 700,
                                color: s.rate >= 50 ? '#10b981' : s.rate >= 25 ? '#f59e0b' : '#ef4444' }}>
                                {s.rate}%
                              </span>
                            </div>
                            <div style={{ height: 5, background: 'var(--bg-soft)',
                              borderRadius: 4, overflow: 'hidden' }}>
                              <div style={{ height: '100%', borderRadius: 4,
                                width: `${s.rate}%`,
                                background: s.rate >= 50 ? '#10b981' : s.rate >= 25 ? '#f59e0b' : '#ef4444',
                                transition: 'width 0.6s ease' }} />
                            </div>
                          </div>
                        ) : (
                          <span style={{ color: 'var(--text-muted)', fontSize: '0.78rem' }}>—</span>
                        )}
                      </td>

                      {/* ── DS: Demand score ── */}
                      <td>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600,
                          color: demand.includes('High') ? '#854d0e' :
                                 demand.includes('Low')  ? '#64748b' : '#1d4ed8' }}>
                          {demand}
                        </span>
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <button className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleEdit(i.id)}>
                            ✏� Edit
                          </button>
                          <button className="btn btn-danger"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleDelete(i.id)}>
                            🗑� Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <EditPost
        isOpen={editModal.isOpen}
        onClose={() => setEditModal({ isOpen: false, type: null, id: null })}
        type={editModal.type}
        id={editModal.id}
      />
    </div>
  );
}

