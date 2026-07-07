import { useApp } from '../context/AppContext';

const studentNav = [
  { icon: '⊞',  label: 'Dashboard',       page: 'student-dashboard' },
  { icon: '💼', label: 'Internships',     page: 'internships-page' },
  { icon: '🏆', label: 'Hackathons',       page: 'hackathon-dashboard' },
  { icon: '📋', label: 'My Applications',  page: 'my-applications' },
  { icon: '📊', label: 'Analytics',        page: 'analytics-dashboard' },
  { icon: '🤖', label: 'AI Data Science',  page: 'data-science-dashboard' },
  { icon: '👤', label: 'My Profile',       page: 'student-profile' },
];

const facultyNav = [
  { icon: '⊞',  label: 'Dashboard',        page: 'faculty-dashboard' },
  { icon: '📊', label: 'Analytics',        page: 'faculty-analytics' },
  { icon: '🤖', label: 'AI Data Science',  page: 'data-science-dashboard' },
  { icon: '➕', label: 'Post Internship',   page: 'upload-internship' },
  { icon: '🏆', label: 'Post Hackathon',    page: 'upload-hackathon' },
  { icon: '💼', label: 'My Internships',    page: 'my-posted-internships' },
  { icon: '📁', label: 'My Hackathons',     page: 'my-posted-hackathons' },
  { icon: '👤', label: 'My Profile',        page: 'faculty-profile' },
];

export default function Sidebar({ page, setPage }) {
  const { user, logout } = useApp();
  const nav = user?.role === 'student' ? studentNav : facultyNav;
  const initials = user?.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="logo-wrap">
          <div className="logo-icon">🎓</div>
          <div className="logo-text">
            InternHub
            <span>AI Internship Portal</span>
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        {nav.map(item => (
          <button
            key={item.page}
            className={'nav-item' + (page === item.page ? ' active' : '')}
            onClick={() => setPage(item.page)}
          >
            <span className="nav-icon">{item.icon}</span>
            {item.label}
          </button>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="user-card">
          <div className="user-avatar">{initials}</div>
          <div className="user-info">
            <div className="user-name">{user?.name}</div>
            <div className="user-role">
              {user?.role === 'student' ? `Reg: ${user?.registerNumber}` : user?.designation}
            </div>
          </div>
        </div>
        <button className="btn-signout" onClick={logout}>⬅ Sign Out</button>
      </div>
    </aside>
  );
}

