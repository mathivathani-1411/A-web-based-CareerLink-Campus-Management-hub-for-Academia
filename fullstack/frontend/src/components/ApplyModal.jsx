import { useState } from 'react';
import { useApp } from '../context/AppContext';
import { isDuplicateApplication } from '../dsUtils';
import './ApplyModal.css';

export default function ApplyModal({ internship, onClose }) {
  const { user, addApplication, myApplications } = useApp();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    studentName: user?.name || '',
    registerNumber: user?.registerNumber || '',
    year: user?.year || '',
    screenshotName: '',
    screenshotFile: null,
  });
  const [errors, setErrors] = useState({});

  const handleOpenExternal = () => {
    window.open(internship.link, '_blank', 'noopener,noreferrer');
  };

  const validate = () => {
    const e = {};
    if (!form.studentName.trim()) e.studentName = 'Required';
    if (!form.registerNumber.trim()) e.registerNumber = 'Required';
    if (!form.year) e.year = 'Required';
    if (!form.screenshotFile) e.screenshot = 'Please upload proof of application';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) { setErrors(errs); return; }

    // ── DS Feature 7: Duplicate Detection ────────────────────────────
    const dupCheck = isDuplicateApplication(
      { company: internship.company, role: internship.role },
      myApplications
    );
    if (dupCheck.isDuplicate) {
      setErrors({ screenshot: `⚠ ${dupCheck.message}` });
      return;
    }

    await addApplication(
      { studentName: form.studentName, registerNumber: form.registerNumber, year: form.year, company: internship.company, role: internship.role },
      form.screenshotFile
    );
    setStep(3);
  };

  const handleFile = (e) => {
    const file = e.target.files[0];
    if (file) {
      setForm(f => ({ ...f, screenshotFile: file, screenshotName: file.name }));
      setErrors(er => ({ ...er, screenshot: undefined }));
    }
  };

  const setField = (key, val) => {
    setForm(f => ({ ...f, [key]: val }));
    setErrors(er => ({ ...er, [key]: undefined }));
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        
        {/* Modal Header */}
        <div className="modal-header-section">
          <div className="modal-header-content">
            <h2 className="modal-main-title">
              {step === 1 ? 'Apply for Internship' : step === 2 ? 'Submit Proof' : 'Success!'}
            </h2>
            <p className="modal-subtitle-text">{internship.role} · {internship.company}</p>
          </div>
          <button className="modal-close-button" onClick={onClose}>✕</button>
        </div>

        {/* Step 1: Apply Instructions */}
        {step === 1 && (
          <div className="modal-content-section">
            <div className="info-banner">
              <span className="banner-icon">ℹ�</span>
              <span className="banner-text">
                You will be redirected to the company website. After applying, return here to submit proof.
              </span>
            </div>
            
            <div className="internship-info-card">
              <div className="company-logo-circle">
                {internship.company[0]}
              </div>
              <div className="internship-details-list">
                <div className="detail-row">
                  <span className="detail-label">Company Name</span>
                  <span className="detail-value">{internship.company}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Internship Role</span>
                  <span className="detail-value">{internship.role}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Duration</span>
                  <span className="detail-value">{internship.duration}</span>
                </div>
                <div className="detail-row">
                  <span className="detail-label">Eligible Academic Year</span>
                  <span className="detail-value">Year {internship.eligibleYear}</span>
                </div>
              </div>
            </div>

            <div className="how-to-apply-section">
              <h4 className="section-heading">How to apply</h4>
              <ol className="steps-list">
                <li>Click <strong>Open Application Link</strong> to visit the company portal.</li>
                <li>Complete and submit the internship application.</li>
                <li>Take a screenshot as proof of submission.</li>
                <li>Return here and upload the screenshot.</li>
              </ol>
            </div>

            <div className="modal-action-buttons">
              <button className="primary-action-btn" onClick={handleOpenExternal}>
                 Open Application Link
              </button>
              <button className="secondary-action-btn" onClick={() => setStep(2)}>
                Already Applied? Submit Proof →
              </button>
            </div>
          </div>
        )}

        {/* Step 2: Submit Proof Form */}
        {step === 2 && (
          <form onSubmit={handleSubmit}>
            <div className="modal-content-section">
              <div className="success-banner">
                <span className="banner-icon"></span>
                <span className="banner-text">
                  Fill in your details and upload your screenshot below.
                </span>
              </div>
              
              <div className="form-grid-two-columns">
                <div className="input-field-group">
                  <label className="input-label">
                    Student Name <span className="required-star">*</span>
                  </label>
                  <input 
                    className="text-input" 
                    value={form.studentName} 
                    onChange={e => setField('studentName', e.target.value)} 
                    placeholder="Arun Kumar"
                  />
                  {errors.studentName && (
                    <p className="error-hint">{errors.studentName}</p>
                  )}
                </div>
                
                <div className="input-field-group">
                  <label className="input-label">
                    Register Number <span className="required-star">*</span>
                  </label>
                  <input 
                    className="text-input" 
                    value={form.registerNumber} 
                    onChange={e => setField('registerNumber', e.target.value)} 
                    placeholder="21CS001"
                  />
                  {errors.registerNumber && (
                    <p className="error-hint">{errors.registerNumber}</p>
                  )}
                </div>
              </div>
              
              <div className="input-field-group">
                <label className="input-label">
                  Academic Year <span className="required-star">*</span>
                </label>
                <select 
                  className="select-input" 
                  value={form.year} 
                  onChange={e => setField('year', e.target.value)}
                >
                  <option value="">Select year</option>
                  <option value="I Year">I Year</option>
                  <option value="II Year">II Year</option>
                  <option value="III Year">III Year</option>
                  <option value="IV Year">IV Year</option>
                </select>
                {errors.year && (
                  <p className="error-hint">{errors.year}</p>
                )}
              </div>
              
              <div className="input-field-group">
                <label className="input-label">Internship Applied</label>
                <input 
                  className="text-input readonly-input" 
                  readOnly 
                  value={`${internship.role} – ${internship.company}`}
                />
              </div>
              
              <div className="input-field-group">
                <label className="input-label">
                  Upload Screenshot <span className="required-star">*</span>
                </label>
                {form.screenshotFile ? (
                  <div className="file-selected-display">
                    <span className="file-name">📎 {form.screenshotName}</span>
                    <button 
                      type="button" 
                      className="remove-file-button" 
                      onClick={() => setForm(f => ({...f, screenshotFile: null, screenshotName: ''}))}
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <label className="file-upload-zone">
                    <input 
                      type="file" 
                      accept="image/*,.pdf" 
                      onChange={handleFile} 
                      style={{display: 'none'}}
                    />
                    <div className="upload-icon">📷</div>
                    <div className="upload-main-text">
                      <span className="upload-link">Click to upload</span> or drag & drop file
                    </div>
                    <div className="upload-sub-text">
                      PNG, JPG, PDF – Maximum size: 10 MB
                    </div>
                  </label>
                )}
                {errors.screenshot && (
                  <p className="error-hint" style={{marginTop: '8px'}}>{errors.screenshot}</p>
                )}
              </div>
            </div>
            
            <div className="modal-footer-section">
              <button type="button" className="back-button" onClick={() => setStep(1)}>
                Back
              </button>
              <button type="submit" className="submit-button">
                Submit Application
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Success Screen */}
        {step === 3 && (
          <div className="modal-content-section">
            <div className="success-display">
              <div className="success-icon-large"></div>
              <h3 className="success-title">Application submitted successfully!</h3>
              <p className="success-message">
                Your application for <strong>{internship.role}</strong> at <strong>{internship.company}</strong> has been recorded.
              </p>
              <p className="status-info">
                Application status: <span className="status-badge"> Pending</span>
              </p>
              <button className="done-button" onClick={onClose}>
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

