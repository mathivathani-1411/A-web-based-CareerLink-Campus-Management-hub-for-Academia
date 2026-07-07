import { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { getUser, updateUserProfile } from '../api';
import './EditProfile.css';

export default function EditProfile({ setPage }) {
  const { user, updateUser } = useApp();
  const [form, setForm] = useState({});
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!user) return;

    const loadUser = async () => {
      setLoading(true);
      try {
        const fresh = await getUser(user.id);
        setForm({ ...fresh });
      } catch (_) {
        setForm({ ...user });
      } finally {
        setLoading(false);
      }
    };

    loadUser();
  }, [user]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) return;

    setSaving(true);
    setMessage('');

    try {
      const updated = await updateUserProfile(user.id, form);
      updateUser(updated);
      setMessage('Profile updated successfully.');
      setTimeout(() => setPage(user.role === 'faculty' ? 'faculty-profile' : 'student-profile'), 800);
    } catch (err) {
      setMessage('Could not save profile. Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!user) {
    return (
      <div className="edit-container">
        <p>No user is currently signed in.</p>
      </div>
    );
  }

  return (
    <div className="edit-container">
      <div className="edit-header">
        <div>
          <h2>Edit Profile</h2>
          <p>Update your details and save to sync with the backend.</p>
        </div>
        <button className="cancel-btn" onClick={() => setPage(user.role === 'faculty' ? 'faculty-profile' : 'student-profile')}>
          Cancel
        </button>
      </div>

      {loading ? (
        <div className="edit-loading">Loading profile...</div>
      ) : (
        <form onSubmit={handleSubmit} className="edit-form">
          <label>
            Full Name
            <input name="name" value={form.name || ''} onChange={handleChange} placeholder="Name" />
          </label>

          <label>
            Email
            <input name="email" value={form.email || ''} onChange={handleChange} placeholder="Email" />
          </label>

          <label>
            Department
            <input name="department" value={form.department || ''} onChange={handleChange} placeholder="Department" />
          </label>

          <label>
            Phone
            <input name="phone" value={form.phone || ''} onChange={handleChange} placeholder="Phone" />
          </label>

          {user.role === 'student' && (
            <>
              <label>
                Register Number
                <input name="registerNumber" value={form.registerNumber || ''} onChange={handleChange} placeholder="Register Number" />
              </label>
              <label>
                Year
                <input name="year" value={form.year || ''} onChange={handleChange} placeholder="Year" />
              </label>
              <label>
                Skills
                <input name="skills" value={form.skills || ''} onChange={handleChange} placeholder="Skills (comma-separated)" />
              </label>
            </>
          )}

          {user.role === 'faculty' && (
            <>
              <label>
                Designation
                <input name="designation" value={form.designation || ''} onChange={handleChange} placeholder="Designation" />
              </label>
            </>
          )}

          <div className="edit-actions">
            <button type="submit" className="save-btn" disabled={saving}>
              {saving ? 'Savingâ€' : 'Save Changes'}
            </button>
          </div>

          {message && <div className="edit-message">{message}</div>}
        </form>
      )}
    </div>
  );
}

