import { useState, useEffect } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import RoleSelection from './pages/RoleSelection';
import LoginPage from './pages/LoginPage';
import Sidebar from './components/Sidebar';
import Topbar from './components/Topbar';
import StudentDashboard from './pages/student/StudentDashboard';
import MyApplications from './pages/student/MyApplications';
import HackathonDashboard from './pages/student/HackathonDashboard';
import InternshipsPage from './pages/student/InternshipsPage';
import AnalyticsDashboard from './pages/student/StudentAnalytics';
import StudentProfile from './pages/student/StudentProfile';
import FacultyDashboard from './pages/faculty/FacultyDashboard';
import UploadInternship from './pages/faculty/UploadInternship';
import UploadHackathon from './pages/faculty/UploadHackathon';
import MyPostedInternships from './pages/faculty/MyPostedInternships';
import MyPostedHackathons from './pages/faculty/MyPostedHackathons';
import DataScienceDashboard from './pages/DataScienceDashboard';
import FacultyProfile from './pages/faculty/FacultyProfile';
import FacultyAnalytics from './pages/faculty/AnalyticsDashboard';
import InternshipApplications from './pages/faculty/InternshipApplications';
import HackathonApplications from './pages/faculty/HackathonApplications';
import './styles/components.css';

function Portal() {
  const { user } = useApp();
  const [routeParams, setRouteParams] = useState({});
  const [page, setPage] = useState('student-dashboard');

  useEffect(() => {
    if (user?.role === 'faculty') setPage('faculty-dashboard');
    else if (user?.role === 'student') setPage('student-dashboard');
  }, [user?.role]);

  const [authScreen, setAuthScreen] = useState('role'); // 'role' | 'student-login' | 'faculty-login'

  useEffect(() => {
    const parseHash = () => {
      const hash = window.location.hash.replace(/#/, '');
      // No longer handling edit-post hash since it's now a modal
    };

    parseHash();
    window.addEventListener('hashchange', parseHash);
    return () => window.removeEventListener('hashchange', parseHash);
  }, []);

  useEffect(() => {
    if (page !== 'edit-post' && window.location.hash.startsWith('#edit-post')) {
      window.location.hash = '';
    }
  }, [page]);

  if (!user) {
    if (authScreen === 'role')           return <RoleSelection onSelect={setAuthScreen} />;
    if (authScreen === 'student-login')  return <LoginPage role="student" onBack={() => setAuthScreen('role')} />;
    if (authScreen === 'faculty-login')  return <LoginPage role="faculty" onBack={() => setAuthScreen('role')} />;
  }

  const renderPage = () => {
    const props = { page, setPage };
    switch (page) {
      case 'student-dashboard':     return <StudentDashboard {...props} />;
      case 'my-applications':       return <MyApplications {...props} />;
      case 'hackathon-dashboard':   return <HackathonDashboard {...props} />;
      case 'internships-page':      return <InternshipsPage {...props} />;
      case 'analytics-dashboard':   return <AnalyticsDashboard {...props} />;
      case 'student-profile':       return <StudentProfile {...props} />;
      case 'faculty-dashboard':     return <FacultyDashboard {...props} />;
      case 'faculty-analytics':     return <FacultyAnalytics {...props} />;
      case 'upload-internship':     return <UploadInternship {...props} />;
      case 'upload-hackathon':      return <UploadHackathon {...props} />;
      case 'my-posted-internships': return <MyPostedInternships {...props} />;
      case 'my-posted-hackathons':  return <MyPostedHackathons {...props} />;
      case 'internship-applications': return <InternshipApplications {...props} />;
      case 'hackathon-applications':  return <HackathonApplications {...props} />;
      case 'data-science-dashboard':  return <DataScienceDashboard {...props} />;
      case 'faculty-profile':       return <FacultyProfile {...props} />;
      default: return null;
    }
  };

  return (
    <div className="shell">
      <Sidebar page={page} setPage={setPage} />
      <div className="main">
        <Topbar page={page} />
        {renderPage()}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Portal />
    </AppProvider>
  );
}

