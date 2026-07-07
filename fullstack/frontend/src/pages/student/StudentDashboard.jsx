import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import './StudentDashboard.css';
import ApplyModal from '../../components/ApplyModal';
import HackathonModal from '../../components/HackathonModal';
import InternshipDetails from '../../components/InternshipDetails';
import {
  calcMatchScore,
  checkEligibility,
  sortByRelevance,
  getUrgency,
  hackathonEligibility,
} from '../../dsUtils';

const GRADIENTS = [
  'linear-gradient(135deg,#4f8ef7,#7c5cfc)',
  'linear-gradient(135deg,#7c5cfc,#e879f9)',
  'linear-gradient(135deg,#38e2c4,#4f8ef7)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#38e2c4)',
  'linear-gradient(135deg,#e879f9,#f59e0b)',
];

export default function StudentDashboard() {
  const { internships, hackathons, myApplications, user } = useApp();
  const [selected, setSelected]             = useState(null);
  const [selectedHackathon, setSelectedHackathon] = useState(null);
  const [details, setDetails]               = useState(null);
  const [yearFilter, setYearFilter]         = useState('All');
  const [search, setSearch]           = useState('');
  const [sortMode, setSortMode]       = useState('relevance'); // 'relevance' | 'latest'
  const [tab, setTab]                 = useState('all'); // 'all' | 'internships' | 'hackathons'

  const getSkills = (i) =>
    Array.isArray(i.skills)
      ? i.skills
      : (i.skills || '').split(',').map(s => s.trim()).filter(Boolean);

  const getHackathonSkills = (h) =>
    Array.isArray(h.skillsRequired)
      ? h.skillsRequired
      : (h.skillsRequired || '').split(',').map(s => s.trim()).filter(Boolean);

  const applied = new Set(myApplications.map(a => a.company + '||' + a.role));

  // ── Combine internships and hackathons based on tab ──
  const opportunities = useMemo(() => {
    if (tab === 'internships') return internships.map(i => ({ ...i, type: 'internship' }));
    if (tab === 'hackathons') return hackathons.map(h => ({ ...h, type: 'hackathon' }));
    // For 'all', combine both
    return [
      ...internships.map(i => ({ ...i, type: 'internship' })),
      ...hackathons.map(h => ({ ...h, type: 'hackathon' })),
    ];
  }, [internships, hackathons, tab]);

  // ── DS Feature 3: Sort by relevance or latest ──────────────
  const sortedOpportunities = useMemo(() => {
    if (sortMode === 'relevance') {
      // For relevance, only sort internships, hackathons don't have skills matching
      const interns = opportunities.filter(o => o.type === 'internship');
      const hacks = opportunities.filter(o => o.type === 'hackathon');
      return [
        ...sortByRelevance(user, interns),
        ...hacks.sort((a, b) => new Date(b.postedDate || b.startDate) - new Date(a.postedDate || a.startDate)),
      ];
    }
    return [...opportunities].sort(
      (a, b) => new Date(b.postedDate || b.startDate) - new Date(a.postedDate || a.startDate)
    );
  }, [opportunities, user, sortMode]);

  const filtered = sortedOpportunities.filter(o => {
    const yr = yearFilter === 'All' || o.eligibleYear === yearFilter;
    const q = search.toLowerCase();
    let match = false;
    if (o.type === 'internship') {
      const skills = getSkills(o);
      match = !q ||
        o.company?.toLowerCase().includes(q) ||
        o.role?.toLowerCase().includes(q) ||
        skills.some(s => s.toLowerCase().includes(q));
    } else if (o.type === 'hackathon') {
      const skills = getHackathonSkills(o);
      match = !q ||
        o.title?.toLowerCase().includes(q) ||
        o.organizer?.toLowerCase().includes(q) ||
        skills.some(s => s.toLowerCase().includes(q));
    }
    return yr && match;
  });

  return (
    <div className="student-dashboard">

      {/* ── Stat Cards ── */}
      <div className="stats-grid">
        {[
          { label: 'Total Listings',   value: internships.length + hackathons.length,                                          icon: '📋', color: 'stat-blue'   },
          { label: 'Applications Sent',value: myApplications.length,                                       icon: '', color: 'stat-purple' },
          { label: 'Approved Apps',    value: myApplications.filter(a => a.status === 'Approved').length,  icon: '', color: 'stat-green'  },
          { label: 'Pending Apps',     value: myApplications.filter(a => a.status === 'Pending').length,   icon: '', color: 'stat-yellow' },
        ].map((stat, idx) => (
          <div className={`stat-card ${stat.color} animate-fade`} key={idx}
            style={{ animationDelay: `${idx * 0.1}s` }}>
            <div className="stat-icon-box">{stat.icon}</div>
            <div className="stat-info">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* ── Tabs ── */}
      <div className="tabs-container animate-fade" style={{ marginTop: '20px' }}>
        {[
          { key: 'all', label: 'All Opportunities', icon: '' },
          { key: 'internships', label: 'Internships', icon: '💼' },
          { key: 'hackathons', label: 'Hackathons', icon: '' },
        ].map(({ key, label, icon }) => (
          <button
            key={key}
            className={`tab-btn ${tab === key ? 'active' : ''}`}
            onClick={() => setTab(key)}
          >
            <span>{icon}</span> {label}
          </button>
        ))}
      </div>

      {/* ── Header + Search + Sort ── */}
      <div className="internship-section">
        <div className="internship-header animate-fade">
          <div>
            <h3 className="internship-title">
              {tab === 'all' ? 'All Opportunities' : tab === 'internships' ? 'Available Internships' : 'Available Hackathons'}
            </h3>
            <p style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginTop: 2 }}>
              {tab === 'internships' ? ' Sorted by AI match score based on your skills' : tab === 'hackathons' ? ' Compete in innovation challenges' : ' Explore internships and hackathons'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Sort toggle - only for internships or all */}
            {(tab === 'internships' || tab === 'all') && (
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
            )}
            {/* Search */}
            <div className="search-bar-container">
              <span className="search-icon"></span>
              <input className="search-bar-input"
                placeholder={
                  tab === 'hackathons' ? "Search titles, organizers, skills..." :
                  tab === 'internships' ? "Search companies, roles, skills..." :
                  "Search opportunities..."
                }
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

        {/* ── Opportunity Cards ── */}
        {filtered.length === 0 ? (
          <div className="empty-state-container animate-scale">
            <div className="empty-icon"></div>
            <h3>No {tab === 'all' ? 'opportunities' : tab} found</h3>
            <p>Try adjusting your filters or search keywords</p>
          </div>
        ) : (
          <div className="internship-cards-grid">
            {filtered.map((opp, idx) => {
              if (opp.type === 'internship') {
                const isApplied  = applied.has(opp.company + '||' + opp.role);
                const skillsStr  = getSkills(opp).join(', ');

                // ── DS Feature 1: Match Score ──────────────────
                const matchScore = calcMatchScore(user?.skills || '', skillsStr);

                // ── DS Feature 2: Eligibility ──────────────────
                const eligibility = checkEligibility(user, opp);

                // ── DS Feature 8: Urgency ──────────────────────
                const urgency = getUrgency(opp.postedDate);

                return (
                  <div className="internship-card animate-scale" key={opp.id}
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
                        style={{ background: GRADIENTS[(opp.colorIdx ?? idx) % GRADIENTS.length] }}>
                        {opp.company[0]}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 className="company-name">{opp.company}</h4>
                        <p className="internship-role">{opp.role}</p>
                      </div>
                      <span className="year-badge">{opp.eligibleYear} Year</span>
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

                    <p className="card-description">{opp.description}</p>

                    <div className="skills-section">
                      {getSkills(opp).map(skill => (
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
                      <div className="meta-item"><span></span> {opp.duration}</div>
                      <div className="meta-item"><span></span> {opp.postedDate}</div>
                      <div className="meta-item" style={{ color: urgency.color }}>
                        <span>�</span> {urgency.daysLeft}d left
                      </div>
                    </div>

                    <div className="card-actions">
                      {isApplied ? (
                        <div className="btn-apply btn-applied">✓ Applied</div>
                      ) : (
                        <button className="btn-apply btn-apply-now"
                          onClick={() => setSelected(opp)}>
                          Apply Now
                        </button>
                      )}
                      <button className="btn-link-icon" title="View Details"
                        onClick={() => setDetails(opp)}></button>
                    </div>
                  </div>
                );
              } else if (opp.type === 'hackathon') {
                // ── DS Feature 6: Hackathon Eligibility ──
                const elig = hackathonEligibility(user, opp);

                return (
                  <div className="internship-card animate-scale" key={opp.id}
                    style={{ animationDelay: `${idx * 0.06}s`, position: 'relative' }}>

                    {/* Eligibility badge */}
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

                    {/* Card header */}
                    <div className="card-header-section">
                      <div className="company-logo-badge"
                        style={{ background: GRADIENTS[idx % GRADIENTS.length], color: '#fff', fontSize: '1.2rem', fontWeight: 800 }}>
                        {(opp.organizer || opp.title || '?')[0].toUpperCase()}
                      </div>
                      <div style={{ flex: 1 }}>
                        <h4 className="company-name">{opp.title}</h4>
                        <p className="internship-role">Organized by {opp.organizer}</p>
                      </div>
                      {opp.eligibleYear && <span className="year-badge">{opp.eligibleYear} Year</span>}
                    </div>

                    <p className="card-description">{opp.description}</p>

                    {getHackathonSkills(opp).length > 0 && (
                      <div className="skills-section">
                        {getHackathonSkills(opp).map(skill => (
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
                    )}

                    <div className="card-meta-section">
                      <div className="meta-item">
                        <span></span>
                        {opp.startDate && opp.endDate ? `${new Date(opp.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — ${new Date(opp.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}` : 'TBD'}
                      </div>
                    </div>

                    <div className="card-actions">
                      <button className="btn-apply btn-apply-now"
                        onClick={() => setSelectedHackathon(opp)}
                        style={{ width: '100%' }}>
                         View & Register
                      </button>
                    </div>
                  </div>
                );
              }
              return null;
            })}
          </div>
        )}
      </div>

      {selected && <ApplyModal internship={selected} onClose={() => setSelected(null)} />}
      {selectedHackathon && <HackathonModal hackathon={selectedHackathon} onClose={() => setSelectedHackathon(null)} />}
      {details  && <InternshipDetails internship={details}
        onClose={() => setDetails(null)}
        onApply={() => { setDetails(null); setSelected(details); }} />}
    </div>
  );
}

