import { useState, useEffect, useRef } from 'react';
import { useApp } from '../../context/AppContext';

export default function FacultyProfile({ setPage }) {
  const { user, updateUser, myInternships, myHackathons, applications } = useApp();
  const [editing, setEditing] = useState(false);
  const [form, setForm]       = useState({ ...user });
  const [saved, setSaved]     = useState(false);
  const fileRef = useRef();

  useEffect(() => {
    setForm({ ...user });
  }, [user]);

  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  const save = async () => {
    updateUser(form);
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

  const Field = ({ label, name, placeholder, disabled }) => (
    <div className="form-group animate-fade">
      <label className="form-label">{label}</label>
      {editing && !disabled ? (
        <input className="form-control" value={form[name] || ''} placeholder={placeholder}
          onChange={e => setForm(p => ({ ...p, [name]: e.target.value }))} />
      ) : (
        <div style={{ padding: '10px 0', fontSize: '0.95rem', color: form[name] ? 'var(--text)' : 'var(--text-muted)', fontWeight: 600 }}>
          {form[name] || 'Not specified'}
        </div>
      )}
    </div>
  );

  return (
    <div className="page animate-fade">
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
            <span className="badge badge-teal">�‍🏫 Faculty Member</span>
            <span className="badge badge-indigo">{user?.department}</span>
          </div>
          <h2 style={{ fontSize: '2.2rem', marginBottom: '4px' }}>{user?.name}</h2>
          <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.8)' }}>
            {user?.designation} · {user?.email}
          </p>
        </div>
        <div className="hero-actions" style={{ marginLeft: 'auto' }}>
          <button className="btn btn-glass" onClick={() => setPage('faculty-dashboard')}>
            ← Back to Dashboard
          </button>
        </div>
      </div>

      <div className="profile-grid">
        <div className="card card-padded animate-fade" style={{ animationDelay: '0.1s' }}>
          <div className="card-header" style={{ border: 'none', padding: 0, marginBottom: '24px' }}>
            <h3 className="card-title">Personal Details</h3>
          </div>
          <div className="form-grid-2">
            <Field label="Full Name"      name="name"        />
            <Field label="Email Address"  name="email"       disabled />
            <Field label="Phone Number"   name="phone"       placeholder="Enter 10-digit number" />
          </div>
        </div>

        <div className="card card-padded animate-fade" style={{ animationDelay: '0.2s' }}>
          <div className="card-header" style={{ border: 'none', padding: 0, marginBottom: '24px' }}>
            <h3 className="card-title">Academic Details</h3>
          </div>
          <div className="form-grid-2">
            <Field label="Department"     name="department"  />
            <Field label="Designation"    name="designation" />
          </div>
        </div>
      </div>

      <div className="stats-row" style={{ marginTop: '24px' }}>
        {[
          { icon: '💼', val: myInternships.length, lbl: 'Internships Posted', color: 'var(--primary-s)' },
          { icon: '', val: myHackathons.length, lbl: 'Hackathons Posted', color: 'var(--teal-s)' },
          { icon: '', val: applications.filter(a => a.status === 'Approved').length, lbl: 'Total Approvals', color: 'var(--success-s)' },
        ].map((s, idx) => (
          <div key={idx} className="stat animate-scale" style={{ animationDelay: `${0.3 + idx * 0.1}s` }}>
            <div className="stat-icon-wrap" style={{ background: s.color }}>{s.icon}</div>
            <div className="stat-info">
              <div className="stat-val">{s.val}</div>
              <div className="stat-lbl">{s.lbl}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card card-padded animate-fade" style={{ marginTop: '24px', animationDelay: '0.6s' }}>
        <h3 style={{ marginBottom: '8px' }}>Management Quick Links</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>
          Jump directly to your active management pages to handle postings and reviews.
        </p>
        <div className="quick-access-grid">
          <div className="quick-card" onClick={() => setPage('my-posted-internships')}>
            <div className="quick-icon">📋</div>
            <div className="quick-info">
              <h4>My Internships</h4>
              <p>Manage existing listings and view candidates</p>
            </div>
            <div className="quick-arrow">→</div>
          </div>
          <div className="quick-card" onClick={() => setPage('my-posted-hackathons')}>
            <div className="quick-icon"></div>
            <div className="quick-info">
              <h4>My Hackathons</h4>
              <p>Review participation and event details</p>
            </div>
            <div className="quick-arrow">→</div>
          </div>
          <div className="quick-card" onClick={() => setPage('faculty-dashboard')}>
            <div className="quick-icon">📥</div>
            <div className="quick-info">
              <h4>Review Inbox</h4>
              <p>Pending student applications require attention</p>
            </div>
            <div className="quick-arrow">→</div>
          </div>
        </div>
      </div>
    </div>
  );
}

