import './InternshipDetails.css';

const GRADIENTS = [
  'linear-gradient(135deg,#4f8ef7,#7c5cfc)',
  'linear-gradient(135deg,#7c5cfc,#e879f9)',
  'linear-gradient(135deg,#38e2c4,#4f8ef7)',
  'linear-gradient(135deg,#f59e0b,#ef4444)',
  'linear-gradient(135deg,#10b981,#38e2c4)',
  'linear-gradient(135deg,#e879f9,#f59e0b)',
];

export default function InternshipDetails({ internship: i, onClose, onApply }) {
  const skills = Array.isArray(i.skills)
    ? i.skills
    : (i.skills || '').split(',').map(s => s.trim()).filter(Boolean);

  const grad = GRADIENTS[(i.colorIdx ?? 0) % GRADIENTS.length];

  return (
    <div className="id-overlay" onClick={onClose}>
      <div className="id-modal" onClick={e => e.stopPropagation()}>

        {/* Header */}
        <div className="id-header" style={{ background: grad }}>
          <div className="id-header-logo">{i.company[0]}</div>
          <div className="id-header-info">
            <h2>{i.company}</h2>
            <p>{i.role}</p>
          </div>
          <button className="id-close" onClick={onClose}>✕</button>
        </div>

        {/* Body */}
        <div className="id-body">
          {/* Meta pills */}
          <div className="id-meta-row">
            <span className="id-pill"> {i.duration}</span>
            <span className="id-pill">🎓 Year {i.eligibleYear}</span>
            <span className="id-pill"> {i.postedDate}</span>
            <span className="id-pill">👤 {i.postedBy}</span>
          </div>

          {/* Description */}
          <div className="id-section">
            <h4>About the Role</h4>
            <p>{i.description}</p>
          </div>

          {/* Skills */}
          <div className="id-section">
            <h4>Required Skills</h4>
            <div className="id-skills">
              {skills.map(s => <span className="id-skill" key={s}>{s}</span>)}
            </div>
          </div>

          {/* Actions */}
          <div className="id-actions">
            <button className="id-btn-apply" onClick={onApply}>
               Apply Now
            </button>
            <a href={i.link} target="_blank" rel="noopener noreferrer" className="id-btn-link">
               Open Company Portal
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
