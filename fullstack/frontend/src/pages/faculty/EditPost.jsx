import { useEffect, useState } from 'react';
import { useApp } from '../../context/AppContext';
import * as api from '../../api';

const FIELD_STYLES = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
  marginBottom: '18px',
};

export default function EditPost({ isOpen, onClose, type, id }) {
  const { updateInternship, updateHackathon } = useApp();
  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen || !type || !id) {
      setPost(null);
      setLoading(false);
      setError(null);
      return;
    }

    const fetchPost = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = type === 'internship'
          ? await api.getInternshipById(id)
          : await api.getHackathonById(id);
        setPost(data);
      } catch (err) {
        setError('Unable to load post data.');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [isOpen, id, type]);

  const handleSave = async () => {
    if (!post) return;
    setSaving(true);
    setError(null);

    try {
      if (type === 'internship') {
        await updateInternship(id, post);
      } else {
        await updateHackathon(id, post);
      }
      onClose();
      alert('Post updated successfully.');
    } catch (err) {
      setError(err?.data?.message || err?.data?.error || 'Failed to save changes. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  const renderInput = (label, name, placeholder, type = 'text') => (
    <div style={FIELD_STYLES}>
      <label style={{ fontSize: '0.95rem', color: 'var(--text-soft)', fontWeight: 700 }}>{label}</label>
      <input
        type={type}
        value={post?.[name] ?? ''}
        placeholder={placeholder}
        onChange={(e) => setPost(prev => ({ ...prev, [name]: e.target.value }))}
        style={{
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '12px 14px',
          background: 'var(--bg)',
          color: 'var(--text)',
        }}
      />
    </div>
  );

  const renderTextarea = (label, name, placeholder) => (
    <div style={FIELD_STYLES}>
      <label style={{ fontSize: '0.95rem', color: 'var(--text-soft)', fontWeight: 700 }}>{label}</label>
      <textarea
        value={post?.[name] ?? ''}
        placeholder={placeholder}
        onChange={(e) => setPost(prev => ({ ...prev, [name]: e.target.value }))}
        rows={5}
        style={{
          border: '1px solid var(--border)',
          borderRadius: '12px',
          padding: '12px 14px',
          background: 'var(--bg)',
          color: 'var(--text)',
          resize: 'vertical',
        }}
      />
    </div>
  );

  if (!isOpen) return null;

  const title = type === 'internship' ? 'Edit Internship Post' : 'Edit Hackathon Post';

  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal animate-scale" onClick={e => e.stopPropagation()} style={{ maxWidth: '900px', maxHeight: '90vh', overflow: 'auto' }}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="btn-close" onClick={onClose}>âœ•</button>
        </div>
        <div className="modal-body">
          {loading && <div style={{ textAlign: 'center', padding: '40px' }}>Loading post detailsâ€</div>}
          {error && <div className="alert alert-danger" style={{ marginBottom: '20px' }}>{error}</div>}

          {!loading && !error && post && (
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: '300px' }}>
                {type === 'internship' ? (
                  <>
                    {renderInput('Company / Organization', 'company', 'Enter company or organization name')}
                    {renderInput('Role / Position', 'role', 'Enter the internship role')}
                    {renderTextarea('Description', 'description', 'Describe the opportunity')}
                    {renderInput('Duration', 'duration', 'e.g. 3 months')}
                    {renderInput('Eligible Year', 'eligibleYear', 'I, II, III, IV or All')}
                    {renderInput('Application Link', 'link', 'Link to application form or website')}
                    {renderInput('Skills Required', 'skills', 'List required skills separated by commas')}
                  </>
                ) : (
                  <>
                    {renderInput('Hackathon Title', 'title', 'Enter the event title')}
                    {renderInput('Organizer', 'organizer', 'Enter organizer name')}
                    {renderTextarea('Description', 'description', 'Describe the hackathon event')}
                    {renderInput('Eligible Year', 'eligibleYear', 'I, II, III, IV or All')}
                    {renderInput('Start Date', 'startDate', 'YYYY-MM-DD', 'date')}
                    {renderInput('End Date', 'endDate', 'YYYY-MM-DD', 'date')}
                    {renderInput('Registration Link', 'registrationLink', 'Link for student registration')}
                    {renderInput('Skills Required', 'skillsRequired', 'List skills or focus areas')}
                  </>
                )}
              </div>
            </div>
          )}
        </div>
        <div className="modal-foot">
          <button className="btn btn-outline" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-primary"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Savingâ€' : 'Save Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}

