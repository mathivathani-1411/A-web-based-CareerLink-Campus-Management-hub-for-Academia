import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';

const EMPTY = {
  title: '', organizer: '', description: '',
  skillsRequired: '', startDate: '', endDate: '',
  registrationLink: '', eligibleYear: '',
};

// ── DS Helper: predict eligible students ─────────────────────
function predictEligible(applications, skills, year) {
  const studentMap = {};
  applications.forEach(a => {
    if (a.studentName && !studentMap[a.studentName]) {
      studentMap[a.studentName] = { name: a.studentName, year: a.year };
    }
  });
  const students = Object.values(studentMap);
  if (!students.length) return { count: 0, pct: 0, byYear: {} };

  const required = skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);

  const eligible = students.filter(s => {
    const yearOk = !year || year === 'All' || s.year === year;
    return yearOk;
  });

  const byYear = {};
  students.forEach(s => { byYear[s.year] = (byYear[s.year] || 0) + 1; });

  return {
    count: eligible.length,
    pct:   students.length > 0 ? Math.round((eligible.length / students.length) * 100) : 0,
    byYear,
    total: students.length,
  };
}

// ── DS Helper: hackathon duration category ───────────────────
function categorizeDuration(start, end) {
  if (!start || !end) return null;
  const days = Math.round((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));
  if (days <= 1)  return { label: '⚡ Hackathon (1 day)',   color: '#ef4444', days };
  if (days <= 3)  return { label: '🏃 Sprint (2-3 days)',   color: '#f59e0b', days };
  if (days <= 7)  return { label: ' Week-long',           color: '#2563eb', days };
  if (days <= 30) return { label: '📆 Month-long',          color: '#7c3aed', days };
  return               { label: '🗓� Extended Event',        color: '#10b981', days };
}

// ── DS Helper: skill overlap with existing hackathons ────────
function skillOverlap(hackathons, inputSkills) {
  const demand = {};
  hackathons.forEach(h => {
    const skills = Array.isArray(h.skillsRequired)
      ? h.skillsRequired
      : (h.skillsRequired || '').split(',');
    skills.forEach(s => {
      const k = s.trim().toLowerCase();
      if (k) demand[k] = (demand[k] || 0) + 1;
    });
  });

  const input = inputSkills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  return input.map(skill => ({
    skill,
    count:    demand[skill] || 0,
    isHot:    (demand[skill] || 0) >= 2,
    isNew:    (demand[skill] || 0) === 0,
  }));
}

// ── DS Helper: best year to target based on past hackathons ──
function bestYearInsight(hackathons) {
  const yearCount = {};
  hackathons.forEach(h => {
    if (h.eligibleYear) yearCount[h.eligibleYear] = (yearCount[h.eligibleYear] || 0) + 1;
  });
  const sorted = Object.entries(yearCount).sort((a, b) => b[1] - a[1]);
  return sorted.length > 0 ? sorted[0][0] : null;
}

export default function UploadHackathon() {
  const { addHackathon, hackathons, applications } = useApp();
  const [form, setForm]       = useState(EMPTY);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showDS, setShowDS]   = useState(true);

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setError(''); };

  // ── DS 1: Student Eligibility Prediction ────────────────────
  const eligibility = useMemo(
    () => predictEligible(applications, form.skillsRequired, form.eligibleYear),
    [form.skillsRequired, form.eligibleYear, applications.length]
  );

  // ── DS 2: Duration Category ──────────────────────────────────
  const duration = useMemo(
    () => categorizeDuration(form.startDate, form.endDate),
    [form.startDate, form.endDate]
  );

  // ── DS 3: Skill Demand in Hackathons ─────────────────────────
  const skillStats = useMemo(
    () => skillOverlap(hackathons, form.skillsRequired),
    [form.skillsRequired, hackathons.length]
  );

  // ── DS 4: Best Year Insight ──────────────────────────────────
  const suggestedYear = useMemo(
    () => bestYearInsight(hackathons),
    [hackathons.length]
  );

  // ── DS 5: Participation Rate from past hackathons ────────────
  const avgParticipation = useMemo(() => {
    if (!hackathons.length) return 0;
    const total = applications.length;
    return Math.round(total / hackathons.length);
  }, [hackathons.length, applications.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.registrationLink && !form.registrationLink.startsWith('http')) {
      setError('Registration link must be a valid URL.');
      return;
    }
    if (form.startDate && form.endDate && form.endDate < form.startDate) {
      setError('End date cannot be before start date.');
      return;
    }
    setLoading(true);
    try {
      await addHackathon({
        ...form,
        skillsRequired: form.skillsRequired
          .split(',').map(s => s.trim()).filter(Boolean),
      });
      setSuccess(true);
      setForm(EMPTY);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setSuccess(false), 5000);
    } catch (err) {
      setError(err?.data?.message || err?.data?.error || 'Unable to connect to the server. Please ensure the backend is running on port 8081.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page animate-fade" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
      <div className="page-head" style={{ textAlign: 'center', maxWidth: '600px', marginBottom: '32px' }}>
        <h1 style={{ fontSize: '2.5rem' }}>Organize Hackathon</h1>
        <p>Launch a competitive event. AI insights update live as you fill the form.</p>
      </div>

      {success && (
        <div className="alert alert-success animate-scale"
          style={{ maxWidth: '1100px', width: '100%', marginBottom: '24px' }}>
          <span></span> <b>Event Scheduled!</b> Your hackathon is now visible to students.
        </div>
      )}
      {error && (
        <div className="alert alert-error animate-scale"
          style={{ maxWidth: '1100px', width: '100%', marginBottom: '24px' }}>
          <span>⚠</span> {error}
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: showDS ? '1fr 340px' : '1fr',
        gap: 24, maxWidth: '1100px', width: '100%',
      }}>

        {/* ── LEFT: Form ── */}
        <div className="card card-padded animate-fade" style={{ animationDelay: '0.1s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0 }}>Hackathon Details</h3>
            <button type="button" onClick={() => setShowDS(v => !v)}
              style={{ fontSize: '0.78rem', fontWeight: 700, padding: '5px 12px',
                background: showDS ? 'var(--primary)' : 'var(--bg-alt)',
                color: showDS ? 'white' : 'var(--text-soft)',
                border: 'none', borderRadius: 8, cursor: 'pointer' }}>
               {showDS ? 'Hide DS Panel' : 'Show DS Panel'}
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid-2">
              <div className="form-group">
                <label className="form-label">Competition Title</label>
                <input className="form-control" placeholder="e.g. CodeStorm 2025"
                  value={form.title} onChange={e => set('title', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Hosting Organization</label>
                <input className="form-control" placeholder="e.g. Dept of CS / Google"
                  value={form.organizer} onChange={e => set('organizer', e.target.value)} required />
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="form-label">Event Brief & Rules</label>
              <textarea className="form-control" style={{ minHeight: '100px' }}
                placeholder="Describe themes, problem statements, and prize details..."
                value={form.description} onChange={e => set('description', e.target.value)} required />
            </div>

            <div className="form-grid-2" style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label className="form-label">Desired Skills</label>
                <input className="form-control" placeholder="Python, ML, UI Design..."
                  value={form.skillsRequired} onChange={e => set('skillsRequired', e.target.value)} required />
                <div className="form-hint" style={{ fontSize: '0.7rem', color: 'var(--text-soft)', marginTop: '4px' }}>
                  Comma separated
                </div>
                {/* DS 3: Skill demand tags */}
                {skillStats.length > 0 && (
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                    {skillStats.map(s => (
                      <span key={s.skill} style={{
                        fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                        background: s.isHot ? '#fef9c3' : s.isNew ? '#f0fdf4' : '#f1f5f9',
                        color:      s.isHot ? '#854d0e' : s.isNew ? '#15803d' : '#475569',
                        border:     `1px solid ${s.isHot ? '#fde047' : s.isNew ? '#86efac' : '#e2e8f0'}`,
                      }}>
                        {s.isHot ? '🔥' : s.isNew ? '⭐' : ''} {s.skill}
                        {s.count > 0 ? ` ×${s.count}` : ' (new)'}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">
                  Year Eligibility
                  {/* DS 4: Suggested year */}
                  {suggestedYear && !form.eligibleYear && (
                    <span style={{ fontSize: '0.68rem', color: '#2563eb', fontWeight: 600, marginLeft: 8 }}>
                       Suggested: {suggestedYear} Year
                    </span>
                  )}
                </label>
                <select className="form-control" value={form.eligibleYear}
                  onChange={e => set('eligibleYear', e.target.value)} required>
                  <option value="">Target Batch</option>
                  {['I', 'II', 'III', 'IV'].map(y => (
                    <option key={y} value={y}>{y} Year</option>
                  ))}
                  <option value="All">All Batches</option>
                </select>
              </div>
            </div>

            <div className="form-grid-2" style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label className="form-label">Starts On</label>
                <input className="form-control" type="date"
                  value={form.startDate} onChange={e => set('startDate', e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Ends On</label>
                <input className="form-control" type="date"
                  value={form.endDate} onChange={e => set('endDate', e.target.value)} required />
                {/* DS 2: Duration category */}
                {duration && (
                  <div style={{ fontSize: '0.72rem', fontWeight: 700, marginTop: 4,
                    color: duration.color }}>
                    {duration.label} — {duration.days} day{duration.days !== 1 ? 's' : ''}
                  </div>
                )}
              </div>
            </div>

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="form-label">Official Registration URL</label>
              <input className="form-control" type="url"
                placeholder="https://external-registration.com/..."
                value={form.registrationLink} onChange={e => set('registrationLink', e.target.value)} required />
            </div>

            <div style={{ height: '1px', background: 'var(--border)', margin: '32px 0' }} />

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline"
                onClick={() => { setForm(EMPTY); setError(''); }}>
                Reset Form
              </button>
              <button type="submit" className="btn btn-primary"
                style={{ minWidth: '180px' }} disabled={loading}>
                {loading ? 'Posting...' : 'Launch Hackathon →'}
              </button>
            </div>
          </form>
        </div>

        {/* ── RIGHT: DS Panel ── */}
        {showDS && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* DS 1: Eligibility Prediction */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.2s' }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
                � Eligible Students
              </h4>
              <div style={{ textAlign: 'center', marginBottom: 10 }}>
                <div style={{ fontSize: '2.2rem', fontWeight: 800,
                  color: eligibility.pct >= 50 ? '#10b981' : eligibility.pct >= 20 ? '#f59e0b' : '#94a3b8' }}>
                  {eligibility.count}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  students eligible ({eligibility.pct}%)
                </div>
              </div>
              <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 }}>
                <div style={{
                  height: '100%', borderRadius: 4,
                  width: `${eligibility.pct}%`,
                  background: eligibility.pct >= 50 ? '#10b981' : '#f59e0b',
                  transition: 'width 0.6s ease',
                }} />
              </div>
              {/* Year breakdown */}
              {Object.keys(eligibility.byYear).length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                  {Object.entries(eligibility.byYear).map(([yr, cnt]) => (
                    <div key={yr} style={{ display: 'flex', justifyContent: 'space-between',
                      fontSize: '0.75rem', color: 'var(--text-soft)' }}>
                      <span>{yr} Year</span>
                      <span style={{ fontWeight: 600 }}>{cnt} students</span>
                    </div>
                  ))}
                </div>
              )}
              {!form.eligibleYear && (
                <p style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 6 }}>
                  Select year to refine prediction
                </p>
              )}
            </div>

            {/* DS 2: Duration Insight */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.3s' }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
                 Event Duration Analysis
              </h4>
              {duration ? (
                <div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 700, color: duration.color, marginBottom: 8 }}>
                    {duration.label}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)', lineHeight: 1.6 }}>
                    {duration.days <= 1  && '⚡ Single-day events have highest participation rates.'}
                    {duration.days > 1  && duration.days <= 3  && '🏃 2-3 day sprints are most popular for college students.'}
                    {duration.days > 3  && duration.days <= 7  && ' Week-long events allow deeper problem solving.'}
                    {duration.days > 7  && '📆 Extended events suit research-based challenges.'}
                  </div>
                </div>
              ) : (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Select start and end dates to see analysis
                </p>
              )}
            </div>

            {/* DS 3: Skill Demand */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.4s' }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
                📊 Skill Demand in Hackathons
              </h4>
              {skillStats.length === 0 ? (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Enter skills to see demand
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {skillStats.map(s => (
                    <div key={s.skill} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ flex: 1, fontSize: '0.82rem', fontWeight: 600,
                        textTransform: 'capitalize' }}>{s.skill}</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700,
                        padding: '2px 8px', borderRadius: 20,
                        background: s.isHot ? '#fef9c3' : s.isNew ? '#f0fdf4' : '#f1f5f9',
                        color:      s.isHot ? '#854d0e' : s.isNew ? '#15803d' : '#64748b' }}>
                        {s.isHot ? '🔥 Hot' : s.isNew ? '⭐ New' : `×${s.count}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* DS 5: Avg Participation */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.5s' }}>
              <h4 style={{ marginBottom: 8, fontSize: '0.9rem', fontWeight: 700 }}>
                📈 Portal Statistics
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { label: 'Total Hackathons',    value: hackathons.length },
                  { label: 'Avg Applications',    value: avgParticipation },
                  { label: 'Total Applications',  value: applications.length },
                ].map(m => (
                  <div key={m.label} style={{ display: 'flex', justifyContent: 'space-between',
                    padding: '6px 10px', background: 'var(--bg-alt)',
                    borderRadius: 8, fontSize: '0.82rem' }}>
                    <span style={{ color: 'var(--text-soft)' }}>{m.label}</span>
                    <span style={{ fontWeight: 700, color: 'var(--text)' }}>{m.value}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

