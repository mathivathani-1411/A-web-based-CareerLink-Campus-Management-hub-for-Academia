const BASE = 'http://localhost:8081/api';

const req = async (method, path, body, isForm = false) => {
  const opts = { method, headers: {} };
  
  // Add authorization header
  const token = localStorage.getItem('token');
  if (token) {
    opts.headers['Authorization'] = `Bearer ${token}`;
  }
  
  if (body) {
    if (isForm) {
      opts.body = body;
    } else {
      opts.headers['Content-Type'] = 'application/json';
      opts.body = JSON.stringify(body);
    }
  }
  const res = await fetch(`${BASE}${path}`, opts);
  const data = await res.json().catch(() => null);
  if (!res.ok) throw { status: res.status, data };
  return data;
};

//  Auth 
export const authLogin = (email, password) =>
  req('POST', '/auth/login', { email, password });

//  Internships 
export const getInternships = () => req('GET', '/internships');
export const getInternshipById = (id) => req('GET', `/internships/${id}`);
export const createInternship = (body) => req('POST', '/internships', body);
export const updateInternship = (id, body) => req('PUT', `/internships/${id}`, body);
export const deleteInternship = (id) => req('DELETE', `/internships/${id}`);

//  Hackathons 
export const getHackathons = () => req('GET', '/hackathons');
export const getHackathonById = (id) => req('GET', `/hackathons/${id}`);
export const createHackathon = (body) => req('POST', '/hackathons', body);
export const updateHackathon = (id, body) => req('PUT', `/hackathons/${id}`, body);
export const deleteHackathon = (id) => req('DELETE', `/hackathons/${id}`);
export const searchHackathons = (query) => req('GET', `/hackathons/search?query=${encodeURIComponent(query)}`);

//  Applications 
export const getApplications = () => req('GET', '/applications');
export const getInternshipApplications = () => req('GET', '/applications/internships');
export const getHackathonApplications = () => req('GET', '/applications/hackathons');
export const createApplication = (formData) => req('POST', '/applications', formData, true);
export const updateApplicationStatus = (id, status) =>
  req('PUT', `/applications/${id}/status`, { status: status.toUpperCase() });

//  Users 
export const getUser = (id) => req('GET', `/users/${id}`);
export const updateUserProfile = (id, body) => req('PUT', `/users/${id}`, body);

//  Analytics (Spring Boot) 
export const getAnalyticsSummary      = () => req('GET', '/analytics/summary');
export const getAnalyticsMonthlyTrend = () => req('GET', '/analytics/monthly-trend');
export const getAnalyticsDeptStats    = () => req('GET', '/analytics/department-stats');
export const getAnalyticsHackathonStats = () => req('GET', '/analytics/hackathon-stats');
export const getAnalyticsYearWise     = () => req('GET', '/analytics/year-wise');
export const getAnalyticsTopInternships = () => req('GET', '/analytics/top-internships');
export const getAnalyticsRankings     = () => req('GET', '/analytics/rankings');

//  Data Science (Flask :5000) 
const DS_BASE = 'http://localhost:5000/api/ds';
const dsReq = async (path) => {
  const res = await fetch(`${DS_BASE}${path}`);
  if (!res.ok) throw new Error(`DS API error: ${res.status}`);
  return res.json();
};
const dsPost = async (path, body) => {
  const res = await fetch(`${DS_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`DS API error: ${res.status}`);
  return res.json();
};

export const getDsSummary         = () => dsReq('/analytics/summary');
export const getDsTrends          = () => dsReq('/analytics/trends');
export const getDsDepartments     = () => dsReq('/analytics/departments');
export const getDsCompanies       = (limit = 8) => dsReq(`/analytics/companies?limit=${limit}`);
export const getDsSkills          = (limit = 12) => dsReq(`/analytics/skills?limit=${limit}`);
export const getDsHackathonStats  = () => dsReq('/analytics/hackathons');
export const getDsYearWise        = () => dsReq('/analytics/year-wise');
export const getDsGrowthForecast  = () => dsReq('/predict/growth');
export const getDsRecommendations = () => dsReq('/recommendations');
export const getDsReport          = () => dsReq('/visualize/report');
export const getDsSkillsChart     = () => dsReq('/visualize/skills-chart');
export const getDsHealth          = () => dsReq('/health');
export const predictApproval      = (body) => dsPost('/predict/approval', body);

