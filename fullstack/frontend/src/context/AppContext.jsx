import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import * as api from '../api';

const normalizeSkillArray = (value) =>
  Array.isArray(value)
    ? value
    : typeof value === 'string'
      ? value.split(',').map(s => s.trim()).filter(Boolean)
      : [];

const normalizeHackathon = (hackathon) => ({
  ...hackathon,
  skillsRequired: normalizeSkillArray(hackathon.skillsRequired),
});

const DEMO_USERS = {
  'student@college.edu': {
    password: 'student123',
    id: 'demo-student', role: 'student', name: 'Arun Kumar',
    email: 'student@college.edu', registerNumber: '21CS001',
    phone: '9876543210', department: 'Computer Science & Engineering',
    year: 'III', skills: 'Python, React, Machine Learning, SQL', avatar: null,
  },
  'faculty@college.edu': {
    password: 'faculty123',
    id: 'demo-faculty', role: 'faculty', name: 'Dr. Priya Sharma',
    email: 'faculty@college.edu', department: 'Computer Science & Engineering',
    designation: 'Associate Professor', phone: '9876500001', avatar: null,
  },
};

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user, setUser]                 = useState(() => {
    try { return JSON.parse(localStorage.getItem('internhub_user')); } catch { return null; }
  });
  const [internships, setInternships]   = useState([]);
  const [hackathons, setHackathons]     = useState([]);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading]           = useState(true);

  // ── Fetch all data ──────────────────────────────────────────
  const fetchInternships = useCallback(async () => {
    try { setInternships(await api.getInternships()); } catch { setInternships([]); }
  }, []);

  const fetchHackathons = useCallback(async () => {
    try {
      const data = await api.getHackathons();
      setHackathons(Array.isArray(data) ? data.map(normalizeHackathon) : []);
    } catch {
      setHackathons([]);
    }
  }, []);

  const fetchApplications = useCallback(async () => {
    try { setApplications(await api.getApplications()); } catch { setApplications([]); }
  }, []);

  useEffect(() => {
    Promise.all([fetchInternships(), fetchHackathons(), fetchApplications()])
      .finally(() => setLoading(false));
  }, [fetchInternships, fetchHackathons, fetchApplications]);

  // ── Auth ────────────────────────────────────────────────────
  const login = async (email, password) => {
    let userData;
    try {
      userData = await api.authLogin(email, password);
    } catch (err) {
      // Backend unreachable — fall back to demo credentials
      if (!err?.status) {
        const demo = DEMO_USERS[email];
        if (demo && demo.password === password) {
          userData = demo;
        } else {
          throw { status: 401, data: { error: 'Invalid email or password.' } };
        }
      } else {
        throw err;
      }
    }
    const normalized = {
      id:             userData.id,
      role:           userData.role?.toLowerCase(),
      name:           userData.name,
      email:          userData.email,
      registerNumber: userData.registerNumber,
      phone:          userData.phone,
      department:     userData.department,
      year:           userData.year,
      designation:    userData.designation,
      skills:         userData.skills,
      avatar:         userData.avatar,
    };
    setUser(normalized);
    localStorage.setItem('internhub_user', JSON.stringify(normalized));
    return normalized;
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('internhub_user');
  };

  const updateUser = (updates) => {
    setUser(prev => {
      const next = { ...prev, ...updates };
      localStorage.setItem('internhub_user', JSON.stringify(next));
      return next;
    });
  };

  // ── Internships ─────────────────────────────────────────────
  const addInternship = async (data) => {
    const payload = {
      ...data,
      skills: Array.isArray(data.skills)
        ? data.skills.join(', ')
        : data.skills,
      postedBy: user?.name,
    };
    const saved = await api.createInternship(payload);
    setInternships(prev => [...prev, saved]);
    return saved;
  };

  const updateInternship = async (id, data) => {
    const payload = {
      ...data,
      skills: Array.isArray(data.skills) ? data.skills.join(', ') : data.skills,
    };
    const updated = await api.updateInternship(id, payload);
    setInternships(prev => prev.map(i => i.id === id ? updated : i));
    return updated;
  };

  const deleteInternship = async (id) => {
    await api.deleteInternship(id);
    setInternships(prev => prev.filter(i => i.id !== id));
  };

  // ── Hackathons ──────────────────────────────────────────────
  const addHackathon = async (data) => {
    const payload = { 
      ...data, 
      skillsRequired: Array.isArray(data.skillsRequired)
        ? data.skillsRequired.join(', ')
        : data.skillsRequired,
      postedBy: user?.name 
    };
    const saved = await api.createHackathon(payload);
    const normalized = normalizeHackathon(saved);
    setHackathons(prev => [...prev, normalized]);
    return normalized;
  };

  const updateHackathon = async (id, data) => {
    const payload = {
      ...data,
      skillsRequired: Array.isArray(data.skillsRequired)
        ? data.skillsRequired.join(', ')
        : data.skillsRequired,
    };
    const updated = await api.updateHackathon(id, payload);
    const normalized = normalizeHackathon(updated);
    setHackathons(prev => prev.map(h => h.id === id ? normalized : h));
    return normalized;
  };

  const deleteHackathon = async (id) => {
    await api.deleteHackathon(id);
    setHackathons(prev => prev.filter(h => h.id !== id));
  };

  // ── Applications ────────────────────────────────────────────
  const addApplication = async (data, screenshotFile) => {
    const fd = new FormData();
    fd.append('studentName',    data.studentName);
    fd.append('registerNumber', data.registerNumber);
    fd.append('year',           data.year);
    fd.append('company',        data.company);
    fd.append('role',           data.role);
    if (data.userId)       fd.append('userId',       data.userId);
    if (data.internshipId) fd.append('internshipId', data.internshipId);
    if (screenshotFile)    fd.append('screenshot',   screenshotFile);

    const saved = await api.createApplication(fd);
    setApplications(prev => [...prev, saved]);
    return saved;
  };

  const updateStatus = async (id, status) => {
    const updated = await api.updateApplicationStatus(id, status);
    setApplications(prev => prev.map(a => a.id === id ? updated : a));
  };

  // ── Derived ─────────────────────────────────────────────────
  const myApplications = user?.role === 'student'
    ? applications.filter(a => a.studentName === user.name)
    : applications;

  const myInternships = user?.role === 'faculty'
    ? internships.filter(i => i.postedBy === user.name)
    : [];

  const myHackathons = user?.role === 'faculty'
    ? hackathons.filter(h => h.postedBy === user.name)
    : [];

  const myFacultyApplications = user?.role === 'faculty'
    ? applications.filter(app => 
        myInternships.some(i => i.id === app.internshipId) || 
        myInternships.some(i => i.company === app.company && i.role === app.role) // Fallback for data consistency
      )
    : [];

  return (
    <AppContext.Provider value={{
      user, login, logout, updateUser, loading,
      internships, addInternship, updateInternship, deleteInternship, myInternships, fetchInternships,
      hackathons, addHackathon, updateHackathon, deleteHackathon, myHackathons, fetchHackathons,
      applications, myApplications, myFacultyApplications, addApplication, updateStatus, fetchApplications,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
