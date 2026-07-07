import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';
import { skillGapAnalysis } from '../../dsUtils';
import './StudentProfile.css';

export default function StudentProfile({ setPage }) {
  const { user, updateUser, internships } = useApp();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ ...user });
  const [saved, setSaved] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const fileRef = useRef();

  useEffect(() => {
    setForm({ ...user });
  }, [user]);

  const handleSave = async () => {
    updateUser(form);
    // Persist to backend if user has a real ID
    if (user?.id && !user.id.startsWith('demo')) {
      try {
        const res = await fetch(`http://localhost:8081/api/users/${user.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(form),
        });
        if (res.ok) { const updated = await res.json(); updateUser(updated); setForm(updated); }
      } catch (_) { /* offline — local update already applied */ }
    }
    setEditing(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const addSkill = () => {
    if (newSkill.trim()) {
      const currentSkills = form.skills ? form.skills.split(',').map(s => s.trim()) : [];
      const updatedSkills = [...currentSkills, newSkill.trim()].join(', ');
      setForm(p => ({ ...p, skills: updatedSkills }));
      setNewSkill('');
    }
  };

  const removeSkill = (skillToRemove) => {
    const currentSkills = form.skills ? form.skills.split(',').map(s => s.trim()) : [];
    const updatedSkills = currentSkills.filter(s => s !== skillToRemove).join(', ');
    setForm(p => ({ ...p, skills: updatedSkills }));
  };

  const handleAvatar = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      const avatar = ev.target.result;
      setForm(p => ({ ...p, avatar }));
      updateUser({ avatar });
    };
    reader.readAsDataURL(file);
  };

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const skillsList = (form?.skills || 'React, Node.js, CSS').split(',').map(s => s.trim()).filter(Boolean);

  // ── DS Feature 4: Skill Gap Analysis ──────────────────────
  const { gaps, coverageScore } = skillGapAnalysis(user?.skills || '', internships);

  const Field = ({ label, name, placeholder, disabled, type = 'text' }) => (
    <div className="form-group animate-fade">
      <label className="form-label">{label}</label>
      {editing && !disabled ? (
        <input 
          type={type}
          className="form-control" 
          value={form[name] || ''} 
          placeholder={placeholder}
          onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} 
        />
      ) : (
        <div style={{ padding: '10px 0', fontSize: '0.95rem', color: form[name] ? 'var(--text)' : 'var(--text-muted)', fontWeight: 600 }}>
          {form[name] || 'Not specified'}
        </div>
      )}
    </div>
  );

  return (
    <div className="student-profile animate-fade">
      {saved && (
        <div className="alert alert-success animate-scale">
          <span>✓</span> Profile updated successfully!
        </div>
      )}

      <div className="profile-hero">
        <div className="profile-pic animate-scale" onClick={() => fileRef.current?.click()}>
          {user?.avatar ? <img src={user.avatar} style={{ width: '100%', height: '100%', borderRadius: '50%', objectFit: 'cover' }} alt="Avatar" /> : initials}
          <div className="pic-edit" title="Update Profile Picture">✏</div>
          <input type="file" ref={fileRef} accept="image/*" style={{ display: 'none' }} onChange={handleAvatar} />
        </div>
        <div className="profile-hero-info">
          <div className="chips-row" style={{ marginBottom: '8px' }}>
            <span className="badge badge-indigo">🎓 Student</span>
            <span className="badge badge-teal">ID: {user?.registerNumber}</span>
          </div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '4px' }}>{user?.name}</h2>
          <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.8)' }}>
            {user?.department} · {user?.year} Year
          </p>
        </div>
        <div className="hero-actions" style={{ marginLeft: 'auto' }}>
          <button className="btn btn-glass" onClick={() => setPage('student-dashboard')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card card-padded animate-fade" style={{ animationDelay: '0.1s' }}>
          <div className="card-header" style={{ border: 'none', padding: 0, marginBottom: '24px' }}>
            <h3 className="card-title">Academic Profile</h3>
          </div>
          <div className="form-grid-2">
            <Field label="Full Name"      name="name"           />
            <Field label="Register No"    name="registerNumber" disabled />
            <Field label="Department"     name="department"     />
            <Field label="Current Year"   name="year"           disabled />
          </div>
        </div>

        <div className="card card-padded animate-fade" style={{ animationDelay: '0.2s' }}>
          <div className="card-header" style={{ border: 'none', padding: 0, marginBottom: '24px' }}>
            <h3 className="card-title">Contact & Skills</h3>
          </div>
          <div className="form-grid-2" style={{ marginBottom: '20px' }}>
            <Field label="Email ID"       name="email"          disabled />
            <Field label="Phone No"       name="phone"          placeholder="Enter 10-digit number" />
          </div>
          <div className="form-group">
            <label className="form-label">Key Expertise</label>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' }}>
              {skillsList.map(s => (
                <span key={s} className="skill-tag">
                  {s}
                  {editing && <button onClick={() => removeSkill(s)} style={{ marginLeft: '8px', background: 'none', border: 'none', color: 'red', cursor: 'pointer' }}>×</button>}
                </span>
              ))}
              {editing && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="text"
                    placeholder="Add new skill"
                    value={newSkill}
                    onChange={e => setNewSkill(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && addSkill()}
                    style={{ padding: '4px 8px', border: '1px solid var(--border)', borderRadius: '4px', fontSize: '0.9rem' }}
                  />
                  <button onClick={addSkill} className="skill-tag" style={{ border: '1px dashed var(--primary)', background: 'transparent', color: 'var(--primary)', cursor: 'pointer' }}>+</button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── DS Feature 4: Skill Gap Analysis Card ── */}
      <div className="card card-padded animate-fade" style={{ marginTop: '24px', animationDelay: '0.3s' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <h3 style={{ margin: 0 }}>� Skill Gap Analysis</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.82rem', margin: '4px 0 0' }}>
              Skills in demand from teacher-uploaded internships that you are missing
            </p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '1.6rem', fontWeight: 800,
              color: coverageScore >= 70 ? '#10b981' : coverageScore >= 40 ? '#f59e0b' : '#ef4444' }}>
              {coverageScore}%
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', fontWeight: 600 }}>Coverage</div>
          </div>
        </div>
        {gaps.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '20px', color: '#10b981', fontWeight: 600 }}>
             You have all the skills required by current internships!
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {gaps.map((g, i) => (
              <div key={g.skill} style={{ display: 'flex', alignItems: 'center', gap: 12,
                padding: '10px 14px', background: 'var(--bg-alt)',
                borderRadius: 10, border: '1px solid var(--border)' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--text-muted)',
                  width: 20, textAlign: 'center' }}>#{i + 1}</span>
                <span style={{ flex: 1, fontWeight: 600, fontSize: '0.9rem',
                  textTransform: 'capitalize' }}>{g.skill}</span>
                <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 600,
                  background: 'var(--primary-s)', padding: '2px 10px', borderRadius: 20 }}>
                  Needed in {g.count} internship{g.count > 1 ? 's' : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="card card-padded animate-fade" style={{ marginTop: '24px', animationDelay: '0.4s' }}>
        <h3 style={{ marginBottom: '8px' }}>Quick Navigation</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          Access your personalized student features directly from your profile.
        </p>
        <div className="quick-access-grid">
          <div className="quick-card" onClick={() => setPage('student-dashboard')}>
            <div className="quick-icon">📊</div>
            <div className="quick-info">
              <h4>Internship Hub</h4>
              <p>Browse and apply for opportunities</p>
            </div>
            <div className="quick-arrow">→</div>
          </div>
          <div className="quick-card" onClick={() => setPage('my-applications')}>
            <div className="quick-icon"></div>
            <div className="quick-info">
              <h4>My Submissions</h4>
              <p>Track the status of your applications</p>
            </div>
            <div className="quick-arrow">→</div>
          </div>
          <div className="quick-card" onClick={() => setPage('analytics-dashboard')}>
            <div className="quick-icon">📈</div>
            <div className="quick-info">
              <h4>Placement Insights</h4>
              <p>View analytics and performance trends</p>
            </div>
            <div className="quick-arrow">→</div>
          </div>
        </div>
      </div>
    </div>
  );
}

