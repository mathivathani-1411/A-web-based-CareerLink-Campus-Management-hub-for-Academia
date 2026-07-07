import { useApp } from '../context/AppContext';

const PAGE_TITLES = {
  'student-dashboard':   'Dashboard',
  'my-applications':     'My Applications',
  'hackathon-dashboard': 'Hackathons',
  'analytics-dashboard': 'Analytics Dashboard',
  'student-profile':     'My Profile',
  'faculty-dashboard':   'Dashboard',
  'upload-internship':   'Post Internship',
  'upload-hackathon':    'Post Hackathon',
  'faculty-profile':     'My Profile',
};

export default function Topbar({ page }) {
  const { user } = useApp();
  const title = PAGE_TITLES[page] || 'Dashboard';

  return (
    <header className="topbar">
      <div className="topbar-left">
        <h2>{title}</h2>
      </div>
      <div className="topbar-right">
        <div className="topbar-badge">
          {user?.role === 'student' ? '🎓' : '�‍🏫'}&nbsp;
          {user?.role === 'student' ? 'Student' : 'Faculty'}
        </div>
      </div>
    </header>
  );
}

