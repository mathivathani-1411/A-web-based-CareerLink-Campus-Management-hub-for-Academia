import './RoleSelection.css';

const FEATURES = [
  { title: 'Smart AI Recommendations', desc: 'Personalized internship matches based on your skills and goals.' },
  { title: 'Real-time Application Tracking', desc: 'Monitor every stage of your application with live status updates.' },
  { title: 'Global Hackathons & Opportunities', desc: 'Compete in elite challenges and build a standout portfolio.' },
];

export default function RoleSelection({ onSelect }) {
  return (
    <div className="rs-root">
      {/* Animated background blobs */}
      <div className="rs-blob rs-blob-1" />
      <div className="rs-blob rs-blob-2" />
      <div className="rs-blob rs-blob-3" />
      <div className="rs-blob rs-blob-4" />

      {/* Abstract shapes */}
      <div className="rs-shape rs-shape-ring-1" />
      <div className="rs-shape rs-shape-ring-2" />
      <div className="rs-shape rs-shape-dots" />

      <div className="rs-content">

        {/* Logo */}
        <div className="rs-logo">
          <div className="rs-logo-icon">🎓</div>
          <span className="rs-logo-name">Career</span>
        </div>

        {/* Main heading */}
        <h1 className="rs-heading">
          Launch Your Career<br />
        </h1>

        <p className="rs-tagline">
          The AI-powered platform connecting students with real internship opportunities,<br className="rs-br" />
          growth paths, and global challenges — all in one place.
        </p>

        {/* Feature highlights */}
        <div className="rs-features">
          {FEATURES.map(f => (
            <div className="rs-feature" key={f.title}>
              <div className="rs-feature-body">
                <div className="rs-feature-title">{f.title}</div>
                <div className="rs-feature-desc">{f.desc}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Divider */}
        <div className="rs-divider">
          <span>Get Started</span>
        </div>

        {/* Login buttons */}
        <div className="rs-buttons">
          <button className="rs-btn rs-btn-student" onClick={() => onSelect('student-login')}>
            <span className="rs-btn-icon">💻</span>
            <div className="rs-btn-text">
              <span className="rs-btn-label">Student Login</span>
              <span className="rs-btn-sub">Browse & apply for internships</span>
            </div>
            <span className="rs-btn-arrow">→</span>
          </button>

          <button className="rs-btn rs-btn-faculty" onClick={() => onSelect('faculty-login')}>
            <span className="rs-btn-icon">🏫</span>
            <div className="rs-btn-text">
              <span className="rs-btn-label">Faculty Login</span>
              <span className="rs-btn-sub">Post & manage opportunities</span>
            </div>
            <span className="rs-btn-arrow">→</span>
          </button>
        </div>

        <p className="rs-footer">🔐 Secure login for registered college students and faculty</p>
      </div>
    </div>
  );
}

