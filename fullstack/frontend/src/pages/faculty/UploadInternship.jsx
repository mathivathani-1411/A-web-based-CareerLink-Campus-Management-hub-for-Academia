import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';

const EMPTY = {
  company: '', role: '', description: '',
  skills: '', duration: '', eligibleYear: '', link: '',
};

// ── DS Helper: count students matching skills + year ─────────
function predictReach(students, skills, eligibleYear) {
  if (!students?.length || !skills) return { count: 0, pct: 0, matched: [] };
  const required = skills.split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  if (!required.length) return { count: 0, pct: 0, matched: [] };

  const matched = students.filter(u => {
    const yearOk = !eligibleYear || eligibleYear === 'All Year' || u.year === eligibleYear;
    const studentSkills = (u.skills || '').toLowerCase();
    const skillMatch = required.filter(r => studentSkills.includes(r));
    return yearOk && skillMatch.length >= Math.ceil(required.length * 0.4);
  });

  return {
    count:   matched.length,
    pct:     students.length > 0 ? Math.round((matched.length / students.length) * 100) : 0,
    matched: matched.slice(0, 3).map(u => u.name),
  };
}

// ── DS Helper: skill demand from existing internships ────────
function skillDemand(internships, inputSkills) {
  const demand = {};
  internships.forEach(i => {
    const skills = Array.isArray(i.skills)
      ? i.skills : (i.skills || '').split(',');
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
    isUnique: (demand[skill] || 0) === 0,
  }));
}

// ── DS Helper: suggest skills based on role keyword ──────────
const ROLE_SKILL_MAP = {
  'machine learning': ['Python', 'TensorFlow', 'Scikit-learn', 'Pandas', 'NumPy'],
  'data science':     ['Python', 'SQL', 'Pandas', 'Matplotlib', 'Statistics'],
  'web':              ['React', 'Node.js', 'HTML', 'CSS', 'JavaScript'],
  'backend':          ['Java', 'Spring Boot', 'REST API', 'MySQL', 'Docker'],
  'frontend':         ['React', 'Vue.js', 'TypeScript', 'CSS', 'Figma'],
  'android':          ['Kotlin', 'Java', 'Android SDK', 'Firebase'],
  'cloud':            ['AWS', 'Azure', 'Docker', 'Kubernetes', 'Linux'],
  'security':         ['Linux', 'Networking', 'Python', 'Kali', 'OWASP'],
  'ui':               ['Figma', 'Adobe XD', 'CSS', 'Prototyping', 'Sketch'],
  'devops':           ['Docker', 'Jenkins', 'Kubernetes', 'Linux', 'CI/CD'],
};

function suggestSkills(role) {
  if (!role) return [];
  const lower = role.toLowerCase();
  for (const [key, skills] of Object.entries(ROLE_SKILL_MAP)) {
    if (lower.includes(key)) return skills;
  }
  return [];
}

export default function UploadInternship() {
  const { addInternship, internships, applications } = useApp();
  const [form, setForm]       = useState(EMPTY);
  const [success, setSuccess] = useState(false);
  const [error, setError]     = useState('');
  const [loading, setLoading] = useState(false);
  const [showDS, setShowDS]   = useState(true);

  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setError(''); };

  // ── DS 1: Student Reach Prediction ──────────────────────────
  // Build student list from applications (unique students)
  const studentMap = {};
  applications.forEach(a => {
    if (a.studentName && !studentMap[a.studentName]) {
      studentMap[a.studentName] = { name: a.studentName, year: a.year, skills: '' };
    }
  });
  const students = Object.values(studentMap);

  const reach = useMemo(
    () => predictReach(students, form.skills, form.eligibleYear),
    [form.skills, form.eligibleYear, students.length]
  );

  // ── DS 2: Skill Demand Analysis ──────────────────────────────
  const skillStats = useMemo(
    () => skillDemand(internships, form.skills),
    [form.skills, internships.length]
  );

  // ── DS 3: Similar Internships Already Posted ─────────────────
  const similar = useMemo(() => {
    if (!form.company && !form.role) return [];
    return internships.filter(i =>
      (form.company && i.company?.toLowerCase().includes(form.company.toLowerCase())) ||
      (form.role    && i.role?.toLowerCase().includes(form.role.toLowerCase()))
    ).slice(0, 3);
  }, [form.company, form.role, internships.length]);

  // ── DS 4: Smart Skill Suggestions ────────────────────────────
  const suggestions = useMemo(() => suggestSkills(form.role), [form.role]);

  // ── DS 5: Application trend for this company ─────────────────
  const companyApps = useMemo(() => {
    if (!form.company) return 0;
    return applications.filter(a =>
      a.company?.toLowerCase() === form.company.toLowerCase()
    ).length;
  }, [form.company, applications.length]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.link.startsWith('http')) {
      setError('A valid application URL is required.');
      return;
    }
    setLoading(true);
    try {
      await addInternship({
        ...form,
        skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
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
        <h1 style={{ fontSize: '2.5rem' }}>Post Internship</h1>
        <p>Broadcast a new opportunity. AI insights update live as you type.</p>
      </div>

      {success && (
        <div className="alert alert-success animate-scale" style={{ maxWidth: '1100px', width: '100%', marginBottom: '24px' }}>
          <span></span> <b>Successfully Posted!</b> Students can now browse and apply.
        </div>
      )}
      {error && (
        <div className="alert alert-error animate-scale" style={{ maxWidth: '1100px', width: '100%', marginBottom: '24px' }}>
          <span>⚠</span> {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: showDS ? '1fr 340px' : '1fr', gap: 24, maxWidth: '1100px', width: '100%' }}>

        {/* ── LEFT: Form ── */}
        <div className="card card-padded animate-fade" style={{ animationDelay: '0.1s' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
            <h3 style={{ margin: 0 }}>Internship Details</h3>
            <button type="button"
              onClick={() => setShowDS(v => !v)}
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
                <label className="form-label">Corporate Name</label>
                <input className="form-control" placeholder="e.g. Microsoft"
                  value={form.company} onChange={e => set('company', e.target.value)} required />
                {/* DS 5: Company trend */}
                {companyApps > 0 && (
                  <div style={{ fontSize: '0.72rem', color: '#2563eb', marginTop: 4, fontWeight: 600 }}>
                    📊 {companyApps} student{companyApps > 1 ? 's' : ''} already applied to {form.company}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Position / Role</label>
                <input className="form-control" placeholder="e.g. Backend Intern"
                  value={form.role} onChange={e => set('role', e.target.value)} required />
              </div>
            </div>

            {/* DS 4: Smart skill suggestions */}
            {suggestions.length > 0 && !form.skills && (
              <div style={{ margin: '8px 0 16px', padding: '10px 14px',
                background: '#eff6ff', borderRadius: 10, border: '1px solid #bfdbfe' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: '#1d4ed8' }}>
                   Suggested skills for "{form.role}":
                </span>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 6 }}>
                  {suggestions.map(s => (
                    <button key={s} type="button"
                      onClick={() => set('skills', form.skills ? form.skills + ', ' + s : s)}
                      style={{ fontSize: '0.72rem', fontWeight: 600, padding: '3px 10px',
                        background: '#dbeafe', color: '#1d4ed8', border: '1px solid #93c5fd',
                        borderRadius: 20, cursor: 'pointer' }}>
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label className="form-label">Key Responsibilities</label>
              <textarea className="form-control" style={{ minHeight: '120px' }}
                placeholder="Detail the expectations, learning outcomes, and day-to-day tasks..."
                value={form.description} onChange={e => set('description', e.target.value)} required />
            </div>

            <div className="form-grid-2" style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label className="form-label">Required Tech Stack</label>
                <input className="form-control" placeholder="React, Node, AWS..."
                  value={form.skills} onChange={e => set('skills', e.target.value)} required />
                <div className="form-hint" style={{ fontSize: '0.7rem', color: 'var(--text-soft)', marginTop: '4px' }}>
                  Comma separated values
                </div>
                {/* DS 2: Skill demand tags */}
                {skillStats.length > 0 && (
                  <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap', marginTop: 6 }}>
                    {skillStats.map(s => (
                      <span key={s.skill} style={{
                        fontSize: '0.68rem', fontWeight: 700, padding: '2px 8px', borderRadius: 20,
                        background: s.isHot ? '#fef9c3' : s.isUnique ? '#f0fdf4' : '#f1f5f9',
                        color:      s.isHot ? '#854d0e' : s.isUnique ? '#15803d' : '#475569',
                        border:     `1px solid ${s.isHot ? '#fde047' : s.isUnique ? '#86efac' : '#e2e8f0'}`,
                      }}>
                        {s.isHot ? '🔥' : s.isUnique ? '⭐' : ''} {s.skill}
                        {s.count > 0 ? ` ×${s.count}` : ' (new)'}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="form-group">
                <label className="form-label">Internship Duration</label>
                <input className="form-control" placeholder="e.g. 6 Months"
                  value={form.duration} onChange={e => set('duration', e.target.value)} required />
              </div>
            </div>

            <div className="form-grid-2" style={{ marginTop: '20px' }}>
              <div className="form-group">
                <label className="form-label">Academic Eligibility</label>
                <select className="form-control" value={form.eligibleYear}
                  onChange={e => set('eligibleYear', e.target.value)} required>
                  <option value="">Select Target Year</option>
                  {['I','II','III','IV'].map(y => (
                    <option key={y} value={y}>{y} Year Students</option>
                  ))}
                  <option value="All Year">Open to all Years</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">External Link</label>
                <input className="form-control" type="url"
                  placeholder="https://careers.google.com/..."
                  value={form.link} onChange={e => set('link', e.target.value)} required />
              </div>
            </div>

            <div style={{ height: '1px', background: 'var(--border)', margin: '32px 0' }} />

            <div style={{ display: 'flex', gap: '16px', justifyContent: 'flex-end' }}>
              <button type="button" className="btn btn-outline"
                onClick={() => { setForm(EMPTY); setError(''); }}>
                Reset Form
              </button>
              <button type="submit" className="btn btn-primary"
                style={{ minWidth: '180px' }} disabled={loading}>
                {loading ? 'Processing...' : 'Broadcast Opportunity →'}
              </button>
            </div>
          </form>
        </div>

        {/* ── RIGHT: DS Panel ── */}
        {showDS && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* DS 1: Student Reach */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.2s' }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
                � Student Reach Prediction
              </h4>
              <div style={{ textAlign: 'center', marginBottom: 12 }}>
                <div style={{ fontSize: '2.2rem', fontWeight: 800,
                  color: reach.pct >= 50 ? '#10b981' : reach.pct >= 20 ? '#f59e0b' : '#ef4444' }}>
                  {reach.count}
                </div>
                <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                  students match ({reach.pct}% of total)
                </div>
              </div>
              {/* Progress bar */}
              <div style={{ height: 8, background: 'var(--bg-soft)', borderRadius: 4, overflow: 'hidden', marginBottom: 10 }}>
                <div style={{
                  height: '100%', borderRadius: 4,
                  width: `${reach.pct}%`,
                  background: reach.pct >= 50 ? '#10b981' : reach.pct >= 20 ? '#f59e0b' : '#ef4444',
                  transition: 'width 0.6s ease',
                }} />
              </div>
              {reach.matched.length > 0 && (
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
                  e.g. {reach.matched.join(', ')}
                </div>
              )}
              {!form.skills && (
                <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontStyle: 'italic', marginTop: 6 }}>
                  Enter skills to see prediction
                </div>
              )}
            </div>

            {/* DS 2: Skill Demand */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.3s' }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
                📊 Skill Demand Analysis
              </h4>
              {skillStats.length === 0 ? (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  Enter skills to see demand analysis
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {skillStats.map(s => (
                    <div key={s.skill} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ flex: 1, fontSize: '0.82rem', fontWeight: 600,
                        textTransform: 'capitalize' }}>{s.skill}</span>
                      <span style={{ fontSize: '0.7rem', fontWeight: 700,
                        padding: '2px 8px', borderRadius: 20,
                        background: s.isHot ? '#fef9c3' : s.isUnique ? '#f0fdf4' : '#f1f5f9',
                        color:      s.isHot ? '#854d0e' : s.isUnique ? '#15803d' : '#64748b' }}>
                        {s.isHot ? '🔥 Hot' : s.isUnique ? '⭐ Unique' : `×${s.count} posted`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              <div style={{ marginTop: 10, fontSize: '0.68rem', color: 'var(--text-muted)' }}>
                🔥 Hot = already in 2+ internships &nbsp;|&nbsp; ⭐ Unique = first time
              </div>
            </div>

            {/* DS 3: Similar Internships */}
            <div className="card card-padded animate-fade" style={{ animationDelay: '0.4s' }}>
              <h4 style={{ marginBottom: 12, fontSize: '0.9rem', fontWeight: 700 }}>
                 Similar Already Posted
              </h4>
              {similar.length === 0 ? (
                <p style={{ fontSize: '0.78rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                  No similar internships found
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {similar.map(i => (
                    <div key={i.id} style={{ padding: '8px 12px',
                      background: 'var(--bg-alt)', borderRadius: 8,
                      border: '1px solid var(--border)' }}>
                      <div style={{ fontWeight: 600, fontSize: '0.82rem' }}>{i.company}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{i.role}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

