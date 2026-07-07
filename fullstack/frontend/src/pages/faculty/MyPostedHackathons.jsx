import { useMemo, useState } from 'react';
import { useApp } from '../../context/AppContext';
import EditPost from './EditPost';

// ── DS: Hackathon status classification ───────────────────────
function classifyStatus(startDate, endDate) {
  if (!startDate) return { label: 'Draft', color: '#94a3b8', bg: '#f1f5f9' };
  const now   = new Date();
  const start = new Date(startDate);
  const end   = endDate ? new Date(endDate) : null;
  const daysToStart = Math.ceil((start - now) / (1000 * 60 * 60 * 24));

  if (end && now > end)          return { label: ' Completed',    color: '#059669', bg: '#dcfce7' };
  if (now >= start)              return { label: '� Live Now',     color: '#dc2626', bg: '#fee2e2' };
  if (daysToStart <= 7)          return { label: '⚡ Starting Soon', color: '#d97706', bg: '#fef3c7' };
  return                                { label: ' Upcoming',     color: '#2563eb', bg: '#dbeafe' };
}

// ── DS: Duration in days ──────────────────────────────────────
function durationDays(startDate, endDate) {
  if (!startDate || !endDate) return null;
  return Math.round((new Date(endDate) - new Date(startDate)) / (1000 * 60 * 60 * 24));
}

// ── DS: Days until start ──────────────────────────────────────
function daysUntilStart(startDate) {
  if (!startDate) return null;
  const diff = Math.ceil((new Date(startDate) - new Date()) / (1000 * 60 * 60 * 24));
  return diff;
}

export default function MyPostedHackathons() {
  const { myHackathons, deleteHackathon } = useApp();
  const [editModal, setEditModal] = useState({ isOpen: false, type: null, id: null });

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this hackathon event?')) return;
    await deleteHackathon(id);
  };

  const handleEdit = (id) => {
    setEditModal({ isOpen: true, type: 'hackathon', id });
  };

  // ── DS: Summary stats ────────────────────────────────────────
  const summary = useMemo(() => {
    const now = new Date();
    return {
      total:     myHackathons.length,
      live:      myHackathons.filter(h => h.startDate && new Date(h.startDate) <= now &&
                   (!h.endDate || new Date(h.endDate) >= now)).length,
      upcoming:  myHackathons.filter(h => h.startDate && new Date(h.startDate) > now).length,
      completed: myHackathons.filter(h => h.endDate && new Date(h.endDate) < now).length,
    };
  }, [myHackathons]);

  const fmt = d => d ? new Date(d).toLocaleDateString('en-IN',
    { day: 'numeric', month: 'short', year: 'numeric' }) : '—';

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <h1 style={{ fontSize: '2.5rem' }}>Managed Hackathons</h1>
        <p>Track and coordinate your competitive events with real-time status insights.</p>
      </div>

      {/* ── DS: Summary Stats ── */}
      {myHackathons.length > 0 && (
        <div className="stats-row animate-fade" style={{ animationDelay: '0.1s' }}>
          {[
            { label: 'Total Events', value: summary.total,     icon: '', color: 'indigo' },
            { label: 'Live Now',     value: summary.live,      icon: '�', color: 'rose'   },
            { label: 'Upcoming',     value: summary.upcoming,  icon: '', color: 'teal'   },
            { label: 'Completed',    value: summary.completed, icon: '', color: 'amber'  },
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

      {myHackathons.length === 0 ? (
        <div className="card card-padded animate-scale"
          style={{ textAlign: 'center', padding: '64px 32px' }}>
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>No Events Scheduled</h3>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
            You haven't posted any hackathon events yet.
          </p>
          <button className="btn btn-primary"
            onClick={() => window.location.hash = '#upload-hackathon'}>
            + Launch Hackathon
          </button>
        </div>
      ) : (
        <div className="card animate-fade" style={{ animationDelay: '0.2s' }}>
          <div className="card-header" style={{ padding: '20px 24px' }}>
            <h3 className="card-title">Active Hackathon Events</h3>
            <span className="badge badge-teal">{myHackathons.length} ACTIVE</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Competition & Organizer</th>
                  <th>Target Batch</th>
                  <th>Event Dates</th>
                  <th>Duration</th>
                  <th>Status</th>
                  <th>Countdown</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {myHackathons.map((h, idx) => {
                  // ── DS: Status classification ──────────────
                  const status   = classifyStatus(h.startDate, h.endDate);
                  // ── DS: Duration ───────────────────────────
                  const duration = durationDays(h.startDate, h.endDate);
                  // ── DS: Countdown ──────────────────────────
                  const countdown = daysUntilStart(h.startDate);

                  return (
                    <tr key={h.id} className="animate-fade"
                      style={{ animationDelay: `${0.1 + idx * 0.05}s` }}>
                      <td>
                        <div style={{ fontWeight: 700, color: 'var(--text)', fontSize: '1rem' }}>
                          {h.title}
                        </div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-soft)', marginTop: 2 }}>
                          {h.organizer}
                        </div>
                      </td>
                      <td>
                        <span className="badge badge-indigo">
                          {h.eligibleYear === 'All' ? 'Open to All' : `${h.eligibleYear} Year`}
                        </span>
                      </td>
                      <td>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text)' }}>
                          {fmt(h.startDate)}
                        </div>
                        <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                          → {fmt(h.endDate)}
                        </div>
                      </td>

                      {/* ── DS: Duration ── */}
                      <td style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-soft)' }}>
                        {duration !== null ? `${duration} day${duration !== 1 ? 's' : ''}` : '—'}
                      </td>

                      {/* ── DS: Status badge ── */}
                      <td>
                        <span style={{ fontSize: '0.75rem', fontWeight: 700,
                          padding: '3px 10px', borderRadius: 20,
                          background: status.bg, color: status.color }}>
                          {status.label}
                        </span>
                      </td>

                      {/* ── DS: Countdown ── */}
                      <td>
                        {countdown !== null && countdown > 0 ? (
                          <span style={{ fontSize: '0.82rem', fontWeight: 700,
                            color: countdown <= 3 ? '#dc2626' : countdown <= 7 ? '#d97706' : '#2563eb' }}>
                            {countdown}d to start
                          </span>
                        ) : countdown === 0 ? (
                          <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#dc2626' }}>
                            Starts Today!
                          </span>
                        ) : (
                          <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>—</span>
                        )}
                      </td>

                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                          <button className="btn btn-outline"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleEdit(h.id)}>
                            ✏� Edit
                          </button>
                          <button className="btn btn-danger"
                            style={{ padding: '6px 12px', fontSize: '0.8rem' }}
                            onClick={() => handleDelete(h.id)}>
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

