import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  LineChart, Line, PieChart, Pie, Cell, Legend, AreaChart, Area, RadarChart,
  Radar, PolarGrid, PolarAngleAxis
} from "recharts";
import {
  getDsSummary, getDsTrends, getDsDepartments, getDsCompanies,
  getDsSkills, getDsYearWise, getDsGrowthForecast, getDsRecommendations,
  getDsReport, getDsSkillsChart, predictApproval, getDsHealth
} from "../api";
import "./DataScienceDashboard.css";

const COLORS = ["#3b82f6","#10b981","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#f97316","#84cc16","#ec4899","#6366f1"];

function KpiCard({ icon, label, value, sub, color }) {
  return (
    <div className={`ds-kpi-card ds-kpi-${color}`}>
      <div className="ds-kpi-icon">{icon}</div>
      <div className="ds-kpi-body">
        <div className="ds-kpi-value">{value ?? "—"}</div>
        <div className="ds-kpi-label">{label}</div>
        {sub && <div className="ds-kpi-sub">{sub}</div>}
      </div>
    </div>
  );
}

function ChartCard({ title, badge, children, span }) {
  return (
    <div className={`ds-card${span ? " ds-card-span" : ""}`}>
      <div className="ds-card-head">
        <h3 className="ds-card-title">{title}</h3>
        {badge && <span className="ds-badge">{badge}</span>}
      </div>
      <div className="ds-card-body">{children}</div>
    </div>
  );
}

export default function DataScienceDashboard() {
  const [tab, setTab] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [flaskOnline, setFlaskOnline] = useState(false);

  const [summary, setSummary]           = useState(null);
  const [trends, setTrends]             = useState([]);
  const [depts, setDepts]               = useState([]);
  const [companies, setCompanies]       = useState([]);
  const [skills, setSkills]             = useState([]);
  const [yearWise, setYearWise]         = useState([]);
  const [growth, setGrowth]             = useState([]);
  const [recs, setRecs]                 = useState(null);
  const [reportImg, setReportImg]       = useState(null);
  const [skillsImg, setSkillsImg]       = useState(null);

  const [predictForm, setPredictForm]   = useState({ year: "III", company: "", role: "", department: "" });
  const [prediction, setPrediction]     = useState(null);
  const [predicting, setPredicting]     = useState(false);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const health = await getDsHealth().catch(() => null);
      setFlaskOnline(!!health);

      if (health) {
        const [s, t, d, c, sk, yw, g, r, rep, skImg] = await Promise.allSettled([
          getDsSummary(), getDsTrends(), getDsDepartments(), getDsCompanies(),
          getDsSkills(), getDsYearWise(), getDsGrowthForecast(), getDsRecommendations(),
          getDsReport(), getDsSkillsChart()
        ]);
        if (s.status === "fulfilled")   setSummary(s.value);
        if (t.status === "fulfilled")   setTrends(t.value);
        if (d.status === "fulfilled")   setDepts(d.value);
        if (c.status === "fulfilled")   setCompanies(c.value);
        if (sk.status === "fulfilled")  setSkills(sk.value);
        if (yw.status === "fulfilled")  setYearWise(yw.value);
        if (g.status === "fulfilled")   setGrowth(g.value);
        if (r.status === "fulfilled")   setRecs(r.value);
        if (rep.status === "fulfilled") setReportImg(rep.value?.image);
        if (skImg.status === "fulfilled") setSkillsImg(skImg.value?.image);
      }
    } catch (err) {
      console.error("DS fetch error:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handlePredict = async (e) => {
    e.preventDefault();
    setPredicting(true);
    try {
      const res = await predictApproval(predictForm);
      setPrediction(res);
    } catch (err) {
      setPrediction({ error: "Prediction failed. Ensure Flask server is running." });
    } finally {
      setPredicting(false);
    }
  };

  const trendWithForecast = [
    ...trends.map(t => ({ ...t, type: "actual" })),
    ...growth.map(g => ({ month: g.month, count: g.predictedCount, type: "forecast" }))
  ];

  const tabs = [
    { id: "overview",    label: "📊 Overview" },
    { id: "trends",      label: "📈 Trends" },
    { id: "departments", label: "🏫 Departments" },
    { id: "ml",          label: "🤖 ML Predictions" },
    { id: "recommend",   label: "💡 Recommendations" },
    { id: "visualize",   label: "🎨 Visualizations" },
  ];

  return (
    <div className="ds-page">
      {/* Header */}
      <div className="ds-header">
        <div>
          <h1 className="ds-title">AI Data Science Dashboard</h1>
          <p className="ds-subtitle">Machine Learning Predictions · Analytics · Visualizations · Recommendations</p>
        </div>
        <div className="ds-header-actions">
          <span className={`ds-status-dot ${flaskOnline ? "online" : "offline"}`}>
            {flaskOnline ? "🟢 Flask Online" : "🔴 Flask Offline"}
          </span>
          <button className="ds-refresh-btn" onClick={fetchAll} disabled={loading}>
            {loading ? "⏳ Loading..." : "↺ Refresh"}
          </button>
        </div>
      </div>

      {/* Flask offline banner */}
      {!flaskOnline && !loading && (
        <div className="ds-offline-banner">
          ⚠️ Flask Data Science server is not running. Start it with: <code>cd data_science &amp;&amp; python app.py</code>
        </div>
      )}

      {/* KPI Cards */}
      <div className="ds-kpi-grid">
        <KpiCard icon="📋" label="Total Applications" value={summary?.totalApplications} color="blue" />
        <KpiCard icon="✅" label="Approval Rate"      value={summary ? `${summary.approvalRate}%` : null} sub={`${summary?.approved ?? 0} approved`} color="green" />
        <KpiCard icon="⏳" label="Pending Review"     value={summary?.pending} color="yellow" />
        <KpiCard icon="💼" label="Internships Posted" value={summary?.totalInternships} color="purple" />
        <KpiCard icon="🏆" label="Hackathons"         value={summary?.totalHackathons} color="teal" />
        <KpiCard icon="👥" label="Students"           value={summary?.totalStudents} color="indigo" />
        <KpiCard icon="📈" label="Growth Forecast"    value={growth[0] ? `+${growth[0].predictedCount}` : null} sub="next month" color="rose" />
        <KpiCard icon="❌" label="Rejected"           value={summary?.rejected} color="red" />
      </div>

      {/* Tabs */}
      <div className="ds-tabs">
        {tabs.map(t => (
          <button
            key={t.id}
            className={`ds-tab${tab === t.id ? " active" : ""}`}
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <div className="ds-loading-state">
          <div className="ds-spinner" />
          <p>Processing data science models...</p>
        </div>
      ) : (
        <>
          {/* ── OVERVIEW ── */}
          {tab === "overview" && (
            <div className="ds-grid-3">
              <ChartCard title="Application Status Distribution" badge="Pie Chart" span>
                <ResponsiveContainer width="100%" height={280}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: "Approved", value: summary?.approved || 0 },
                        { name: "Pending",  value: summary?.pending  || 0 },
                        { name: "Rejected", value: summary?.rejected || 0 },
                      ].filter(d => d.value > 0)}
                      cx="50%" cy="50%" innerRadius={70} outerRadius={100}
                      paddingAngle={4} dataKey="value"
                    >
                      {["#10b981","#f59e0b","#ef4444"].map((c, i) => <Cell key={i} fill={c} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 4px 20px rgba(0,0,0,0.1)" }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Year-wise Applications" badge="Bar Chart">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={yearWise} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="year" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }} />
                    <Bar dataKey="total" fill="#3b82f6" radius={[6,6,0,0]} name="Total" />
                    <Bar dataKey="approved" fill="#10b981" radius={[6,6,0,0]} name="Approved" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Top Companies" badge="Popularity">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={companies} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="company" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} width={80} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }} />
                    <Bar dataKey="total" fill="#8b5cf6" radius={[0,6,6,0]} barSize={16} name="Applications" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          )}

          {/* ── TRENDS ── */}
          {tab === "trends" && (
            <div className="ds-grid-2">
              <ChartCard title="Monthly Application Trend + ML Forecast" badge="Area Chart" span>
                <ResponsiveContainer width="100%" height={320}>
                  <AreaChart data={trendWithForecast} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <defs>
                      <linearGradient id="gradActual" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#3b82f6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                      </linearGradient>
                      <linearGradient id="gradForecast" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%"  stopColor="#8b5cf6" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }}
                      formatter={(v, n, p) => [v, p.payload.type === "forecast" ? "Forecast" : "Actual"]} />
                    <Area type="monotone" dataKey="count" stroke="#3b82f6" strokeWidth={2.5}
                      fill="url(#gradActual)" dot={{ r: 4, fill: "#3b82f6" }} name="Applications" />
                  </AreaChart>
                </ResponsiveContainer>
                <p className="ds-chart-note">💡 Purple region = ML-predicted growth for next 3 months (LinearRegression model)</p>
              </ChartCard>

              <ChartCard title="Approval vs Total — Monthly" badge="Line Chart">
                <ResponsiveContainer width="100%" height={280}>
                  <LineChart data={trends} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="month" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }} />
                    <Legend />
                    <Line type="monotone" dataKey="count"    stroke="#3b82f6" strokeWidth={2.5} dot={{ r: 4 }} name="Total" />
                    <Line type="monotone" dataKey="approved" stroke="#10b981" strokeWidth={2.5} dot={{ r: 4 }} name="Approved" />
                  </LineChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="ML Growth Forecast — Next 3 Months" badge="Prediction">
                <div className="ds-forecast-list">
                  {growth.length > 0 ? growth.map((g, i) => (
                    <div key={i} className="ds-forecast-item">
                      <div className="ds-forecast-month">{g.month}</div>
                      <div className="ds-forecast-bar-wrap">
                        <div className="ds-forecast-bar" style={{ width: `${Math.min(100, g.predictedCount * 5)}%` }} />
                      </div>
                      <div className="ds-forecast-count">{g.predictedCount} apps</div>
                    </div>
                  )) : (
                    <div className="ds-empty">No forecast data — start Flask server</div>
                  )}
                </div>
              </ChartCard>
            </div>
          )}

          {/* ── DEPARTMENTS ── */}
          {tab === "departments" && (
            <div className="ds-grid-2">
              <ChartCard title="Department-wise Participation" badge="Pie Chart">
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie data={depts} cx="50%" cy="50%" innerRadius={60} outerRadius={90}
                      paddingAngle={4} dataKey="count" nameKey="department">
                      {depts.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Pie>
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Department Application Count" badge="Bar Chart">
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={depts.slice(0, 8)} layout="vertical" margin={{ top: 5, right: 30, left: 10, bottom: 5 }}>
                    <XAxis type="number" hide />
                    <YAxis type="category" dataKey="department" tick={{ fontSize: 10 }} axisLine={false} tickLine={false} width={120} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }} />
                    <Bar dataKey="count" fill="#06b6d4" radius={[0,6,6,0]} barSize={18} name="Applications" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Most Requested Skills" badge="Skill Analysis" span>
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={skills} margin={{ top: 10, right: 20, left: 0, bottom: 40 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="skill" tick={{ fontSize: 11 }} axisLine={false} tickLine={false} angle={-30} textAnchor="end" />
                    <YAxis tick={{ fontSize: 11 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }} />
                    <Bar dataKey="count" radius={[6,6,0,0]} name="Demand">
                      {skills.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>
            </div>
          )}

          {/* ── ML PREDICTIONS ── */}
          {tab === "ml" && (
            <div className="ds-grid-2">
              <ChartCard title="Approval Probability Predictor" badge="RandomForest ML">
                <form className="ds-predict-form" onSubmit={handlePredict}>
                  <div className="ds-form-row">
                    <div className="ds-form-group">
                      <label>Academic Year</label>
                      <select value={predictForm.year} onChange={e => setPredictForm({...predictForm, year: e.target.value})}>
                        <option value="I">I Year</option>
                        <option value="II">II Year</option>
                        <option value="III">III Year</option>
                        <option value="IV">IV Year</option>
                      </select>
                    </div>
                    <div className="ds-form-group">
                      <label>Department</label>
                      <input placeholder="e.g. Computer Science" value={predictForm.department}
                        onChange={e => setPredictForm({...predictForm, department: e.target.value})} />
                    </div>
                  </div>
                  <div className="ds-form-group">
                    <label>Target Company</label>
                    <input placeholder="e.g. Google, Zoho, TCS" value={predictForm.company}
                      onChange={e => setPredictForm({...predictForm, company: e.target.value})} />
                  </div>
                  <div className="ds-form-group">
                    <label>Target Role</label>
                    <input placeholder="e.g. Machine Learning Intern" value={predictForm.role}
                      onChange={e => setPredictForm({...predictForm, role: e.target.value})} />
                  </div>
                  <button type="submit" className="ds-predict-btn" disabled={predicting}>
                    {predicting ? "⏳ Running Model..." : "🤖 Run ML Prediction"}
                  </button>
                </form>

                {prediction && !prediction.error && (
                  <div className={`ds-prediction-result ${prediction.prediction?.toLowerCase().replace(" ", "-")}`}>
                    <div className="ds-pred-score">{prediction.probability}%</div>
                    <div className="ds-pred-label">Approval Probability</div>
                    <div className="ds-pred-verdict">{prediction.prediction}</div>
                    {prediction.note && <div className="ds-pred-note">ℹ️ {prediction.note}</div>}
                  </div>
                )}
                {prediction?.error && (
                  <div className="ds-prediction-error">{prediction.error}</div>
                )}
              </ChartCard>

              <ChartCard title="Approval Rate by Year" badge="Analytics">
                <ResponsiveContainer width="100%" height={280}>
                  <BarChart data={yearWise} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="year" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <YAxis tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "none" }}
                      formatter={(v, n) => [n === "rate" ? `${v}%` : v, n === "rate" ? "Approval Rate" : n]} />
                    <Legend />
                    <Bar dataKey="total"    fill="#3b82f6" radius={[4,4,0,0]} name="Total" />
                    <Bar dataKey="approved" fill="#10b981" radius={[4,4,0,0]} name="Approved" />
                  </BarChart>
                </ResponsiveContainer>
              </ChartCard>

              <ChartCard title="Company Approval Rates" badge="ML Insight" span>
                <div className="ds-company-rates">
                  {companies.map((c, i) => (
                    <div key={i} className="ds-rate-row">
                      <div className="ds-rate-company">{c.company}</div>
                      <div className="ds-rate-bar-wrap">
                        <div className="ds-rate-bar" style={{
                          width: `${c.approvalRate || 0}%`,
                          background: c.approvalRate >= 60 ? "#10b981" : c.approvalRate >= 30 ? "#f59e0b" : "#ef4444"
                        }} />
                      </div>
                      <div className="ds-rate-pct" style={{
                        color: c.approvalRate >= 60 ? "#059669" : c.approvalRate >= 30 ? "#d97706" : "#dc2626"
                      }}>{c.approvalRate}%</div>
                      <div className="ds-rate-total">{c.total} apps</div>
                    </div>
                  ))}
                  {companies.length === 0 && <div className="ds-empty">No company data available</div>}
                </div>
              </ChartCard>
            </div>
          )}

          {/* ── RECOMMENDATIONS ── */}
          {tab === "recommend" && (
            <div className="ds-grid-2">
              <ChartCard title="Trending Roles" badge="AI Insight">
                <div className="ds-tag-list">
                  {(recs?.trendingRoles || []).map((r, i) => (
                    <span key={i} className="ds-role-tag" style={{ background: COLORS[i % COLORS.length] + "20", color: COLORS[i % COLORS.length], border: `1px solid ${COLORS[i % COLORS.length]}40` }}>
                      🔥 {r}
                    </span>
                  ))}
                  {(!recs?.trendingRoles?.length) && <div className="ds-empty">No trend data yet</div>}
                </div>
              </ChartCard>

              <ChartCard title="Top Participating Departments" badge="Analytics">
                <div className="ds-dept-list">
                  {(recs?.topDepartments || []).map((d, i) => (
                    <div key={i} className="ds-dept-row">
                      <span className="ds-dept-rank">#{i + 1}</span>
                      <span className="ds-dept-name">{d.department}</span>
                      <span className="ds-dept-count">{d.count} students</span>
                    </div>
                  ))}
                  {(!recs?.topDepartments?.length) && <div className="ds-empty">No department data</div>}
                </div>
              </ChartCard>

              <ChartCard title="Recommended Internships" badge="ML Matched" span>
                <div className="ds-rec-grid">
                  {(recs?.recommendedInternships || []).map((item, i) => (
                    <div key={i} className="ds-rec-card">
                      <div className="ds-rec-badge" style={{ background: COLORS[i % COLORS.length] }}>
                        {item.company?.charAt(0) || "?"}
                      </div>
                      <div className="ds-rec-info">
                        <div className="ds-rec-title">{item.role || item.company}</div>
                        <div className="ds-rec-sub">{item.company} · {item.eligibleYear || "All"} Year</div>
                        {item.skills && (
                          <div className="ds-rec-skills">
                            {item.skills.split(",").slice(0, 3).map((s, j) => (
                              <span key={j} className="ds-skill-chip">{s.trim()}</span>
                            ))}
                          </div>
                        )}
                      </div>
                      {item.link && (
                        <a href={item.link} target="_blank" rel="noreferrer" className="ds-rec-link">→</a>
                      )}
                    </div>
                  ))}
                  {(!recs?.recommendedInternships?.length) && <div className="ds-empty">No recommendations yet</div>}
                </div>
              </ChartCard>

              <ChartCard title="Trending Hackathons" badge="Active Now" span>
                <div className="ds-rec-grid">
                  {(recs?.trendingHackathons || []).map((h, i) => (
                    <div key={i} className="ds-rec-card ds-rec-hackathon">
                      <div className="ds-rec-badge" style={{ background: COLORS[(i + 4) % COLORS.length] }}>🏆</div>
                      <div className="ds-rec-info">
                        <div className="ds-rec-title">{h.title}</div>
                        <div className="ds-rec-sub">{h.organizer} · {h.eligibleYear || "All"} Year</div>
                      </div>
                      {h.registrationLink && (
                        <a href={h.registrationLink} target="_blank" rel="noreferrer" className="ds-rec-link">→</a>
                      )}
                    </div>
                  ))}
                  {(!recs?.trendingHackathons?.length) && <div className="ds-empty">No hackathon data</div>}
                </div>
              </ChartCard>
            </div>
          )}

          {/* ── VISUALIZATIONS ── */}
          {tab === "visualize" && (
            <div className="ds-grid-1">
              <ChartCard title="Matplotlib Analytics Report — Auto-Generated" badge="Python Matplotlib">
                {reportImg ? (
                  <img src={reportImg} alt="Analytics Report" className="ds-report-img" />
                ) : (
                  <div className="ds-empty-viz">
                    <div style={{ fontSize: "3rem", marginBottom: 12 }}>📊</div>
                    <p>Start Flask server to generate Matplotlib visualizations</p>
                    <code>cd data_science &amp;&amp; python app.py</code>
                  </div>
                )}
              </ChartCard>

              <ChartCard title="Skills Demand Chart — Matplotlib Generated" badge="Python Matplotlib">
                {skillsImg ? (
                  <img src={skillsImg} alt="Skills Chart" className="ds-report-img" />
                ) : (
                  <div className="ds-empty-viz">
                    <div style={{ fontSize: "3rem", marginBottom: 12 }}>🛠️</div>
                    <p>Skills chart will appear when Flask server is running</p>
                  </div>
                )}
              </ChartCard>
            </div>
          )}
        </>
      )}
    </div>
  );
}
