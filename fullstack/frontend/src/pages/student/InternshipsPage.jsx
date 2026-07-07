import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import ApplyModal from '../../components/ApplyModal';
import InternshipDetails from '../../components/InternshipDetails';
import {
  calcMatchScore,
  checkEligibility,
  sortByRelevance,
  getUrgency,
} from '../../dsUtils';

const GRADIENTS = [
  'linear-gradient(135deg,#4f8ef7,#7c5cfc)',
  'linear-gradient(135deg,#7c5cfc,#e879f9)',
  'linear-gradient(135deg,#38e2c4,#4f8ef7)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#38e2c4)',
  'linear-gradient(135deg,#e879f9,#f59e0b)',
];

export default function InternshipsPage() {
  const { internships, myApplications, user } = useApp();
  const [selected, setSelected]       = useState(null);
  const [details, setDetails]         = useState(null);
  const [yearFilter, setYearFilter]   = useState('All');
  const [search, setSearch]           = useState('');
  const [sortMode, setSortMode]       = useState('relevance'); // 'relevance' | 'latest'

  const getSkills = (i) =>
    Array.isArray(i.skills)
      ? i.skills
      : (i.skills || '').split(',').map(s => s.trim()).filter(Boolean);

  const applied = new Set(myApplications.map(a => a.company + '||' + a.role));

  // ── DS Feature 3: Sort by relevance or latest ──────────────
  const sortedInternships = useMemo(() => {
    if (sortMode === 'relevance') return sortByRelevance(user, internships);
    return [...internships].sort(
      (a, b) => new Date(b.postedDate) - new Date(a.postedDate)
    );
  }, [internships, user, sortMode]);

  const filtered = sortedInternships.filter(i => {
    const yr    = yearFilter === 'All' || i.eligibleYear === yearFilter;
    const q     = search.toLowerCase();
    const skills = getSkills(i);
    const match  = !q ||
      i.company?.toLowerCase().includes(q) ||
      i.role?.toLowerCase().includes(q) ||
      skills.some(s => s.toLowerCase().includes(q));
    return yr && match;
  });

  return (
    <div className="student-dashboard">

      {/* ── Header + Search + Sort ── */}
      <div className="internship-section">
        <div className="internship-header animate-fade">
          <div>
            <h3 className="internship-title">Internships</h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
               Sorted by AI match score based on your skills
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Sort toggle */}
            <div style={{ display: 'flex', background: 'var(--bg-alt)', borderRadius: 8, padding: 3, gap: 3 }}>
              {[['relevance',' Best Match'],['latest',' Latest']].map(([val, label]) => (
                <button key={val}
                  onClick={() => setSortMode(val)}
                  style={{
                    padding: '5px 12px', border: 'none', borderRadius: 6,
                    fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer',
                    background: sortMode === val ? 'var(--primary)' : 'transparent',
                    color: sortMode === val ? 'white' : 'var(--text-soft)',
                    transition: 'all 0.2s',
                  }}>
                  {label}
                </button>
              ))}
            </div>
            {/* Search */}
            <div className="search-bar-container">
              <span className="search-icon"></span>
              <input className="search-bar-input"
                placeholder="Search companies, roles, skills..."
                value={search} onChange={e => setSearch(e.target.value)} />
            </div>
          </div>
        </div>

        {/* ── Year Filters ── */}
        <div className="filter-container animate-fade">
          {['All','I','II','III','IV'].map(year => (
            <button key={year}
              className={`filter-btn ${yearFilter === year ? 'active' : ''}`}
              onClick={() => setYearFilter(year)}>
              {year === 'All' ? 'All Years' : `Year ${year}`}
            </button>
          ))}
        </div>

        {/* ── Internship Cards ── */}
        {filtered.length === 0 ? (
          <div className="empty-state-container animate-scale">
            <div className="empty-icon"></div>
            <h3>No internships found</h3>
            <p>Try adjusting your filters or search keywords</p>
          </div>
        ) : (
          <div className="internship-cards-grid">
            {filtered.map((intern, idx) => {
              const isApplied  = applied.has(intern.company + '||' + intern.role);
              const skillsStr  = getSkills(intern).join(', ');

              // ── DS Feature 1: Match Score ──────────────────
              const matchScore = calcMatchScore(user?.skills || '', skillsStr);

              // ── DS Feature 2: Eligibility ──────────────────
              const eligibility = checkEligibility(user, intern);

              // ── DS Feature 8: Urgency ──────────────────────
              const urgency = getUrgency(intern.postedDate);

              return (
                <div className="internship-card animate-scale" key={intern.id}
                  style={{ animationDelay: `${idx * 0.06}s`, position: 'relative' }}>

                  {/* Urgency ribbon */}
                  {urgency.daysLeft <= 7 && urgency.daysLeft > 0 && (
                    <div style={{
                      position: 'absolute', top: 10, right: 10,
                      background: urgency.color, color: 'white',
                      fontSize: '0.68rem', fontWeight: 700,
                      padding: '3px 8px', borderRadius: 20,
                    }}>
                      {urgency.label}
                    </div>
                  )}

                  {/* Card header */}
                  <div className="card-header-section">
                    <div className="company-logo-badge"
                      style={{ background: GRADIENTS[(intern.colorIdx ?? idx) % GRADIENTS.length] }}>
                      {intern.company[0]}
                    </div>
                    <div style={{ flex: 1 }}>
                      <h4 className="company-name">{intern.company}</h4>
                      <p className="internship-role">{intern.role}</p>
                    </div>
                    <span className="year-badge">{intern.eligibleYear} Year</span>
                  </div>

                  {/* ── DS Feature 1: Match Score bar ── */}
                  <div style={{ marginBottom: 8 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between',
                      alignItems: 'center', marginBottom: 4 }}>
                      <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                         Skill Match
                      </span>
                      <span style={{
                        fontSize: '0.75rem', fontWeight: 700,
                        color: matchScore >= 60 ? '#10b981' : matchScore >= 30 ? '#f59e0b' : '#ef4444',
                      }}>
                        {matchScore}%
                      </span>
                    </div>
                    <div style={{ height: 5, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 4,
                        width: `${matchScore}%`,
                        background: matchScore >= 60 ? '#10b981' : matchScore >= 30 ? '#f59e0b' : '#ef4444',
                        transition: 'width 0.8s ease',
                      }} />
                    </div>
                  </div>

                  {/* ── DS Feature 2: Eligibility badge ── */}
                  <div style={{ marginBottom: 8 }}>
                    <span style={{
                      fontSize: '0.72rem', fontWeight: 700,
                      color: eligibility.color,
                      background: eligibility.color + '18',
                      padding: '3px 10px', borderRadius: 20,
                    }}>
                      {eligibility.status}
                    </span>
                    {eligibility.missing.length > 0 && (
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginLeft: 8 }}>
                        Missing: {eligibility.missing.slice(0, 2).join(', ')}
                      </span>
                    )}
                  </div>

                  <p className="card-description">{intern.description}</p>

                  <div className="skills-section">
                    {getSkills(intern).map(skill => (
                      <span className="skill-tag" key={skill}
                        style={{
                          background: (user?.skills || '').toLowerCase().includes(skill.toLowerCase())
                            ? '#dcfce7' : undefined,
                          color: (user?.skills || '').toLowerCase().includes(skill.toLowerCase())
                            ? '#15803d' : undefined,
                        }}>
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div className="card-meta-section">
                    <div className="meta-item"><span></span> {intern.duration}</div>
                    <div className="meta-item"><span></span> {intern.postedDate}</div>
                    <div className="meta-item" style={{ color: urgency.color }}>
                      <span>�</span> {urgency.daysLeft}d left
                    </div>
                  </div>

                  <div className="card-actions">
                    {isApplied ? (
                      <div className="btn-apply btn-applied">✓ Applied</div>
                    ) : (
                      <button className="btn-apply btn-apply-now"
                        onClick={() => setSelected(intern)}>
                        Apply Now
                      </button>
                    )}
                    <button className="btn-link-icon" title="View Details"
                      onClick={() => setDetails(intern)}></button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {selected && <ApplyModal internship={selected} onClose={() => setSelected(null)} />}
      {details  && <InternshipDetails internship={details}
        onClose={() => setDetails(null)}
        onApply={() => { setDetails(null); setSelected(details); }} />}
    </div>
  );
}
