import './ApplyModal.css';

export default function HackathonModal({ hackathon, onClose }) {
  const handleOpenExternal = () => {
    window.open(hackathon.registrationLink || hackathon.link || '#', '_blank', 'noopener,noreferrer');
  };

  const getSkills = (item) =>
    Array.isArray(item.skillsRequired)
      ? item.skillsRequired
      : (item.skillsRequired || '').split(',').map(s => s.trim()).filter(Boolean);

  const skills = getSkills(hackathon);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header-section">
          <div className="modal-header-content">
            <h2 className="modal-main-title">Join Hackathon</h2>
            <p className="modal-subtitle-text">{hackathon.title} · {hackathon.organizer}</p>
          </div>
          <button className="modal-close-button" onClick={onClose}>✕</button>
        </div>

        <div className="modal-content-section">
          <div className="info-banner">
            <span className="banner-icon">ℹ�</span>
            <span className="banner-text">
              You will be redirected to the hackathon registration page. After registering, return here to review the event details.
            </span>
          </div>

          <div className="internship-info-card">
            <div className="company-logo-circle">
              {(hackathon.organizer || hackathon.title || '?')[0].toUpperCase()}
            </div>
            <div className="internship-details-list">
              <div className="detail-row">
                <span className="detail-label">Hackathon</span>
                <span className="detail-value">{hackathon.title}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Organizer</span>
                <span className="detail-value">{hackathon.organizer}</span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Dates</span>
                <span className="detail-value">
                  {hackathon.startDate && hackathon.endDate
                    ? `${new Date(hackathon.startDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} — ${new Date(hackathon.endDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                    : 'TBD'}
                </span>
              </div>
              <div className="detail-row">
                <span className="detail-label">Academic Year</span>
                <span className="detail-value">Year {hackathon.eligibleYear || 'All'}</span>
              </div>
            </div>
          </div>

          <div className="how-to-apply-section">
            <h4 className="section-heading">How to join</h4>
            <ol className="steps-list">
              <li>Click <strong>Open Registration Link</strong> to visit the event portal.</li>
              <li>Complete the registration and submit your team or project details.</li>
              <li>Save confirmation or take a screenshot for your records.</li>
              <li>Return to the portal for event updates and details.</li>
            </ol>
          </div>

          {skills.length > 0 && (
            <div className="skills-section" style={{ marginBottom: '20px' }}>
              {skills.map(skill => (
                <span className="skill-tag" key={skill}>{skill}</span>
              ))}
            </div>
          )}

          <div className="modal-action-buttons">
            <button className="primary-action-btn" onClick={handleOpenExternal}>
               Open Registration Link
            </button>
            <button className="secondary-action-btn" onClick={onClose}>
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

