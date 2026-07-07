import React, { useState, useEffect } from 'react';
import { useApp } from '../../context/AppContext';
import * as api from '../../api';

const HackathonApplications = () => {
  const { user } = useApp();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      setLoading(true);
      const data = await api.getHackathonApplications();
      setApplications(data);
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to fetch applications. Please verify your connection.');
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (applicationId, status) => {
    try {
      await api.updateApplicationStatus(applicationId, status);
      // Update local state
      setApplications(prev => prev.map(app =>
        app.id === applicationId ? { ...app, status } : app
      ));
    } catch (err) {
      setError(err.data?.message || err.message || 'Failed to update application status. Please verify your connection.');
    }
  };

  if (loading) {
    return (
      <div className="page">
        <div className="page-header">
          <h1>Hackathon Applications</h1>
        </div>
        <div className="loading">Loading applications...</div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page">
        <div className="page-header">
          <h1>Hackathon Applications</h1>
        </div>
        <div className="error">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="page">
      <div className="page-header">
        <h1>Hackathon Applications</h1>
        <p>Manage student applications for your posted hackathons</p>
      </div>

      <div className="applications-container">
        {applications.length === 0 ? (
          <div className="no-applications">
            <p>No hackathon applications found.</p>
          </div>
        ) : (
          <div className="applications-grid">
            {applications.map(app => (
              <div key={app.id} className="application-card">
                <div className="application-header">
                  <h3>{app.role || app.hackathonTitle}</h3>
                  <span className={`status-badge status-${app.status.toLowerCase()}`}>
                    {app.status}
                  </span>
                </div>

                <div className="student-info">
                  <div className="student-details">
                    <h4>{app.studentName}</h4>
                    <p className="student-email">{app.studentEmail}</p>
                    <p className="student-department">{app.studentDepartment}</p>
                  </div>

                  <div className="application-details">
                    <p><strong>Applied Date:</strong> {app.applicationDate ? new Date(app.applicationDate).toLocaleDateString() : 'N/A'}</p>
                    <p><strong>Team Size:</strong> {app.teamSize || 'Individual'}</p>
                    <p><strong>Skills:</strong> {app.skills || 'Not specified'}</p>
                    <p><strong>Experience:</strong> {app.experience || 'Not specified'}</p>
                    {app.projectIdea && (
                      <div className="project-idea">
                        <strong>Project Idea:</strong>
                        <p>{app.projectIdea}</p>
                      </div>
                    )}
                  </div>
                </div>

                <div className="application-actions">
                  {app.status === 'PENDING' && (
                    <>
                      <button
                        className="btn btn-success"
                        onClick={() => updateApplicationStatus(app.id, 'APPROVED')}
                      >
                        Accept
                      </button>
                      <button
                        className="btn btn-danger"
                        onClick={() => updateApplicationStatus(app.id, 'REJECTED')}
                      >
                        Reject
                      </button>
                    </>
                  )}
                  {app.status === 'APPROVED' && (
                    <button
                      className="btn btn-outline"
                      onClick={() => updateApplicationStatus(app.id, 'COMPLETED')}
                    >
                      Mark Completed
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <style jsx>{`
        .applications-container {
          padding: 20px;
        }

        .no-applications {
          text-align: center;
          padding: 40px;
          color: #666;
        }

        .applications-grid {
          display: grid;
          gap: 20px;
          grid-template-columns: repeat(auto-fill, minmax(400px, 1fr));
        }

        .application-card {
          background: white;
          border-radius: 8px;
          padding: 20px;
          box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          border: 1px solid #e0e0e0;
        }

        .application-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 15px;
          padding-bottom: 10px;
          border-bottom: 1px solid #e0e0e0;
        }

        .application-header h3 {
          margin: 0;
          color: #333;
          font-size: 1.2rem;
        }

        .status-badge {
          padding: 4px 8px;
          border-radius: 4px;
          font-size: 0.8rem;
          font-weight: bold;
          text-transform: uppercase;
        }

        .status-pending { background: #fff3cd; color: #856404; }
        .status-approved { background: #d4edda; color: #155724; }
        .status-rejected { background: #f8d7da; color: #721c24; }
        .status-completed { background: #d1ecf1; color: #0c5460; }

        .student-info {
          margin-bottom: 15px;
        }

        .student-details h4 {
          margin: 0 0 5px 0;
          color: #333;
        }

        .student-email, .student-department {
          margin: 2px 0;
          color: #666;
          font-size: 0.9rem;
        }

        .application-details p {
          margin: 5px 0;
          font-size: 0.9rem;
        }

        .project-idea {
          margin-top: 10px;
          padding: 10px;
          background: #f8f9fa;
          border-radius: 4px;
          border-left: 3px solid #007bff;
        }

        .project-idea p {
          margin: 5px 0 0 0;
          font-style: italic;
        }

        .application-actions {
          display: flex;
          gap: 10px;
          justify-content: flex-end;
        }

        .btn {
          padding: 8px 16px;
          border: none;
          border-radius: 4px;
          cursor: pointer;
          font-size: 0.9rem;
          transition: background-color 0.2s;
        }

        .btn-success {
          background: #28a745;
          color: white;
        }

        .btn-success:hover {
          background: #218838;
        }

        .btn-danger {
          background: #dc3545;
          color: white;
        }

        .btn-danger:hover {
          background: #c82333;
        }

        .btn-outline {
          background: white;
          color: #007bff;
          border: 1px solid #007bff;
        }

        .btn-outline:hover {
          background: #007bff;
          color: white;
        }

        .loading, .error {
          text-align: center;
          padding: 40px;
          font-size: 1.1rem;
        }

        .error {
          color: #dc3545;
        }
      `}</style>
    </div>
  );
};

export default HackathonApplications;
