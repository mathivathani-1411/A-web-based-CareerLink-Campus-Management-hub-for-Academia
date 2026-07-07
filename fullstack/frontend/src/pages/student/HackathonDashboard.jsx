import { useState } from 'react';
import { useApp } from '../../context/AppContext';
import HackathonModal from '../../components/HackathonModal';
import { hackathonEligibility } from '../../dsUtils';

const GRADIENTS = [
  'linear-gradient(135deg,#2563eb,#6366f1)',
  'linear-gradient(135deg,#6366f1,#ec4899)',
  'linear-gradient(135deg,#0ea5e9,#2563eb)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#0ea5e9)',
  'linear-gradient(135deg,#ec4899,#f59e0b)',
];

export default function HackathonDashboard() {
  const { hackathons, user } = useApp();
  const [search, setSearch]            = useState('');
  const [yearFilter, setYearFilter]    = useState('All');
  const [selectedHackathon, setSelectedHackathon] = useState(null);

  const getHackathonSkills = (h) =>
    Array.isArray(h.skillsRequired)
      ? h.skillsRequired
      : (h.skillsRequired || '').split(',').map(s => s.trim()).filter(Boolean);

  const filtered = hackathons.filter(h => {
    const q = search.toLowerCase();
    const skills = getHackathonSkills(h);
    const matchQ = !q ||
      h.title?.toLowerCase().includes(q) ||
      h.organizer?.toLowerCase().includes(q) ||
      skills.some(s => s.toLowerCase().includes(q));
    const matchY = yearFilter === 'All' || h.eligibleYear === yearFilter;
    return matchQ && matchY;
  });

  const fmt = (d) => d ? new Date(d).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '—';

  return (
    <div className="page animate-fade">
      <div className="page-head">
        <h1 style={{ fontSize: '2.5rem' }}>Hackathon Arena</h1>
        <p>Compete in the most prestigious innovation challenges and build your professional portfolio.</p>
      </div>

      <div className="stats-row animate-fade" style={{ animationDelay: '0.1s' }}>
        {[
          { icon: '', label: 'Total Events', value: hackathons.length, color: 'indigo' },
          { icon: '', label: 'Upcoming', value: hackathons.filter(h => h.startDate && new Date(h.startDate) >= new Date()).length, color: 'teal' },
          { icon: '�', label: 'Live Now', value: hackathons.filter(h => {
            const now = new Date();
            return h.startDate && h.endDate && new Date(h.startDate) <= now && new Date(h.endDate) >= now;
          }).length, color: 'rose' },
          { icon: '🎖�', label: 'Categories', value: [...new Set(hackathons.map(h => h.eligibleYear).filter(Boolean))].length, color: 'amber' },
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

      <div className="card card-padded animate-fade" style={{ marginTop: '32px', padding: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '20px' }}>
          <div className="search-group" style={{ maxWidth: '400px', flex: 1 }}>
            <input 
              className="form-control" 
              placeholder="Search by title, organizer or tech..." 
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
            {['All', 'I', 'II', 'III', 'IV'].map(y => (
              <button 
                key={y}
                className={`btn ${yearFilter === y ? 'btn-primary' : 'btn-outline'}`}
                style={{ padding: '8px 16px', fontSize: '0.85rem' }}
                onClick={() => setYearFilter(y)}
              >
                {y === 'All' ? 'All Years' : `${y} Year`}
              </button>
            ))}
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px 32px' }} className="animate-scale">
          <div style={{ fontSize: '4rem', marginBottom: '20px' }}></div>
          <h3 style={{ fontSize: '1.5rem', marginBottom: '8px' }}>No Match Found</h3>
          <p style={{ color: 'var(--text-muted)' }}>Try refining your search or broadening the filters.</p>
        </div>
      ) : (
        <div className="internship-cards-grid" style={{ marginTop: '32px' }}>
          {filtered.map((h, idx) => (
            <div className="internship-card animate-fade" key={h.id} style={{ animationDelay: `${0.2 + idx * 0.05}s` }}>
              {/* ── DS Feature 6: Hackathon Eligibility ── */}
              {(() => {
                const elig = hackathonEligibility(user, h);
                return (
                  <div style={{ marginBottom: 10 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: elig.badgeColor,
                        background: elig.badgeColor + '18', padding: '3px 10px', borderRadius: 20 }}>
                        {elig.badge}
                      </span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 700, color: elig.badgeColor }}>
                        {elig.score}% match
                      </span>
                    </div>
                    {elig.missing.length > 0 && (
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', margin: 0 }}>
                         {elig.tip}
                      </p>
                    )}
                  </div>
                );
              })()}
              <div className="card-top-section">
                <div className="company-header">
                  <div className="company-logo-badge" style={{ background: GRADIENTS[idx % GRADIENTS.length], color: '#fff', fontSize: '1.2rem', fontWeight: 800 }}>
                    {(h.organizer || h.title || '?')[0].toUpperCase()}
                  </div>
                  <div className="company-details">
                    <h4 className="company-name" style={{ fontSize: '1.1rem', marginBottom: '2px' }}>{h.title}</h4>
                    <p className="internship-role" style={{ color: 'var(--text-soft)', fontSize: '0.85rem' }}>Organized by {h.organizer}</p>
                  </div>
                </div>
                {h.eligibleYear && <span className="badge badge-indigo">{h.eligibleYear} Year</span>}
              </div>

              {h.description && <p className="card-description" style={{ fontSize: '0.9rem', color: 'var(--text-muted)', lineHeight: '1.5' }}>{h.description}</p>}

              {getHackathonSkills(h).length > 0 && (
                <div className="skills-section">
                  {getHackathonSkills(h).map(s => <span className="skill-tag" key={s}>{s}</span>)}
                </div>
              )}

              <div className="card-meta-section" style={{ marginTop: 'auto', paddingTop: '20px', borderTop: '1px solid var(--border)' }}>
                <div className="meta-item">
                  <span className="meta-icon"></span>
                  <span className="meta-text" style={{ fontWeight: 600 }}>{fmt(h.startDate)} — {fmt(h.endDate)}</span>
                </div>
              </div>

              <div className="card-actions" style={{ marginTop: '20px' }}>
                <button className="btn btn-primary" style={{ width: '100%', borderRadius: '10px' }}
                  onClick={() => setSelectedHackathon(h)}>
                   View & Register
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
      {selectedHackathon && (
        <HackathonModal hackathon={selectedHackathon} onClose={() => setSelectedHackathon(null)} />
      )}
    </div>
  );
}

