// ============================================================
// dsUtils.js — Data Science Utility Functions
// Used across StudentDashboard, HackathonDashboard,
// StudentProfile, StudentAnalytics, FacultyDashboard
// ============================================================

// ── 1. TF-IDF Cosine Similarity Match Score ─────────────────
export function calcMatchScore(studentSkills, requiredSkills) {
  if (!studentSkills || !requiredSkills) return 0;

  const tokenize = (str) =>
    str.toLowerCase().split(/[,\s]+/).filter(Boolean);

  const studentTokens  = tokenize(studentSkills);
  const requiredTokens = tokenize(requiredSkills);

  if (requiredTokens.length === 0) return 0;

  // Build vocabulary
  const vocab = [...new Set([...studentTokens, ...requiredTokens])];

  // TF vector for each
  const tf = (tokens, vocab) =>
    vocab.map(word => tokens.filter(t => t === word).length / tokens.length);

  const v1 = tf(studentTokens, vocab);
  const v2 = tf(requiredTokens, vocab);

  // Cosine similarity
  const dot      = v1.reduce((sum, val, i) => sum + val * v2[i], 0);
  const mag1     = Math.sqrt(v1.reduce((sum, val) => sum + val * val, 0));
  const mag2     = Math.sqrt(v2.reduce((sum, val) => sum + val * val, 0));
  const cosine   = mag1 && mag2 ? dot / (mag1 * mag2) : 0;

  return Math.round(cosine * 100);
}

// ── 2. Eligibility Check (Year + Skills) ────────────────────
export function checkEligibility(student, item) {
  const studentYear   = student?.year || '';
  const requiredYear  = item?.eligibleYear || 'All';
  const studentSkills = student?.skills || '';
  const itemSkills    = item?.skills || item?.skillsRequired || '';

  const yearOk =
    requiredYear === 'All' ||
    requiredYear === '' ||
    studentYear === requiredYear;

  const required = itemSkills
    .split(/[,\s]+/)
    .map(s => s.trim().toLowerCase())
    .filter(Boolean);

  const studentSet = new Set(
    studentSkills.split(/[,\s]+/).map(s => s.trim().toLowerCase()).filter(Boolean)
  );

  const matched = required.filter(s => studentSet.has(s));
  const missing = required.filter(s => !studentSet.has(s));
  const skillPct = required.length > 0
    ? Math.round((matched.length / required.length) * 100)
    : 100;

  let status, color;
  if (yearOk && skillPct >= 60) {
    status = ' Eligible';       color = '#10b981';
  } else if (yearOk && skillPct >= 30) {
    status = '⚠� Partial';        color = '#f59e0b';
  } else {
    status = '❌ Not Eligible';   color = '#ef4444';
  }

  return { status, color, skillPct, matched, missing, yearOk };
}

// ── 3. Sort Internships by Relevance ────────────────────────
export function sortByRelevance(student, internships) {
  return [...internships]
    .map(i => {
      const skills = Array.isArray(i.skills)
        ? i.skills.join(', ')
        : i.skills || '';
      let score = calcMatchScore(student?.skills || '', skills);
      if (i.eligibleYear === student?.year) score = Math.min(score + 15, 100);
      return { ...i, matchScore: score };
    })
    .sort((a, b) => b.matchScore - a.matchScore);
}

// ── 4. Skill Gap Analysis ────────────────────────────────────
export function skillGapAnalysis(studentSkills, allItems) {
  const studentSet = new Set(
    (studentSkills || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  );

  const demand = {};
  allItems.forEach(item => {
    const skills = Array.isArray(item.skills)
      ? item.skills
      : (item.skills || item.skillsRequired || '').split(',');
    skills.forEach(s => {
      const key = s.trim().toLowerCase();
      if (key) demand[key] = (demand[key] || 0) + 1;
    });
  });

  const gaps = Object.entries(demand)
    .filter(([skill]) => !studentSet.has(skill))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5)
    .map(([skill, count]) => ({ skill, count }));

  const covered = Object.keys(demand).filter(s => studentSet.has(s)).length;
  const coverageScore = Object.keys(demand).length > 0
    ? Math.round((covered / Object.keys(demand).length) * 100)
    : 100;

  return { gaps, coverageScore };
}

// ── 5. Hackathon Eligibility (Jaccard Similarity) ────────────
export function hackathonEligibility(student, hackathon) {
  const studentSet = new Set(
    (student?.skills || '').split(',').map(s => s.trim().toLowerCase()).filter(Boolean)
  );

  const required = Array.isArray(hackathon.skillsRequired)
    ? hackathon.skillsRequired
    : (hackathon.skillsRequired || '').split(',');

  const reqSet  = new Set(required.map(s => s.trim().toLowerCase()).filter(Boolean));
  const matched = [...studentSet].filter(s => reqSet.has(s));
  const missing = [...reqSet].filter(s => !studentSet.has(s));

  const union   = new Set([...studentSet, ...reqSet]);
  const score   = union.size > 0
    ? Math.round((matched.length / union.size) * 100)
    : 0;

  const yearOk  =
    !hackathon.eligibleYear ||
    hackathon.eligibleYear === 'All' ||
    hackathon.eligibleYear === student?.year;

  let badge, badgeColor;
  if (score >= 60 && yearOk) { badge = '🟢 Highly Eligible'; badgeColor = '#10b981'; }
  else if (score >= 30 && yearOk) { badge = '🟡 Partial Match'; badgeColor = '#f59e0b'; }
  else { badge = '� Low Match'; badgeColor = '#ef4444'; }

  return {
    badge, badgeColor, score,
    matched: matched.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
    missing: missing.map(s => s.charAt(0).toUpperCase() + s.slice(1)),
    tip: missing.length > 0
      ? `Learn ${missing.slice(0, 2).join(', ')} to improve eligibility`
      : 'You are fully eligible!',
  };
}

// ── 6. Application Urgency ───────────────────────────────────
export function getUrgency(postedDate, deadlineDays = 30) {
  if (!postedDate) return { label: ' Open', color: '#10b981', daysLeft: deadlineDays };
  const posted   = new Date(postedDate);
  const today    = new Date();
  const daysOld  = Math.floor((today - posted) / (1000 * 60 * 60 * 24));
  const daysLeft = Math.max(0, deadlineDays - daysOld);

  if (daysLeft === 0)  return { label: '� Closed',        color: '#ef4444', daysLeft: 0 };
  if (daysLeft <= 3)   return { label: '� Closing Soon!', color: '#ef4444', daysLeft };
  if (daysLeft <= 7)   return { label: '🟡 Apply This Week',color: '#f59e0b', daysLeft };
  if (daysLeft <= 15)  return { label: '🟢 Apply Soon',    color: '#10b981', daysLeft };
  return               { label: ' Open',                  color: '#10b981', daysLeft };
}

// ── 7. Duplicate Application Detection ──────────────────────
export function isDuplicateApplication(newApp, existingApps) {
  const similarity = (a, b) => {
    if (!a || !b) return 0;
    const s1 = a.toLowerCase(), s2 = b.toLowerCase();
    if (s1 === s2) return 1;
    const longer  = s1.length > s2.length ? s1 : s2;
    const shorter = s1.length > s2.length ? s2 : s1;
    let matches   = 0;
    for (let i = 0; i < shorter.length; i++) {
      if (longer.includes(shorter[i])) matches++;
    }
    return matches / longer.length;
  };

  for (const existing of existingApps) {
    if (existing.company?.toLowerCase() === newApp.company?.toLowerCase()) {
      const roleSim = similarity(existing.role, newApp.role);
      if (roleSim > 0.7) {
        return {
          isDuplicate: true,
          message: `You already applied to ${existing.company} — ${existing.role}`,
          similarity: Math.round(roleSim * 100),
        };
      }
    }
  }
  return { isDuplicate: false };
}

// ── 8. Teacher Analytics ─────────────────────────────────────
export function teacherAnalytics(applications) {
  const total    = applications.length;
  const approved = applications.filter(a => a.status === 'Approved').length;
  const pending  = applications.filter(a => a.status === 'Pending').length;
  const rejected = applications.filter(a => a.status === 'Rejected').length;
  const rate     = total > 0 ? +((approved / total) * 100).toFixed(1) : 0;

  // Year distribution
  const yearDist = {};
  applications.forEach(a => {
    yearDist[a.year] = (yearDist[a.year] || 0) + 1;
  });

  // Company popularity
  const companyDist = {};
  applications.forEach(a => {
    companyDist[a.company] = (companyDist[a.company] || 0) + 1;
  });
  const topCompany = Object.entries(companyDist)
    .sort((a, b) => b[1] - a[1])[0];

  // Rejection rate per company
  const rejectionRates = {};
  const companyTotals  = {};
  applications.forEach(a => {
    companyTotals[a.company] = (companyTotals[a.company] || 0) + 1;
    if (a.status === 'Rejected') {
      rejectionRates[a.company] = (rejectionRates[a.company] || 0) + 1;
    }
  });
  const rejRates = Object.entries(companyTotals).map(([c, t]) => ({
    company: c,
    rate: Math.round(((rejectionRates[c] || 0) / t) * 100),
  })).sort((a, b) => b.rate - a.rate);

  // Student rankings
  const studentMap = {};
  applications.forEach(a => {
    if (!studentMap[a.studentName]) {
      studentMap[a.studentName] = { total: 0, approved: 0, year: a.year };
    }
    studentMap[a.studentName].total++;
    if (a.status === 'Approved') studentMap[a.studentName].approved++;
  });
  const rankings = Object.entries(studentMap)
    .sort((a, b) => b[1].total - a[1].total)
    .map(([name, d], i) => ({
      rank: i + 1, name,
      year: d.year,
      total: d.total,
      approved: d.approved,
      approvalRate: d.total > 0 ? Math.round((d.approved / d.total) * 100) : 0,
    }));

  return {
    summary: { total, approved, pending, rejected, rate },
    yearDist,
    topCompany: topCompany ? { company: topCompany[0], count: topCompany[1] } : null,
    rejectionRates: rejRates,
    rankings,
  };
}

