package com.internhub.portal.service;

import com.internhub.portal.entity.Application.ApplicationStatus;
import com.internhub.portal.repository.ApplicationRepository;
import com.internhub.portal.repository.InternshipRepository;
import com.internhub.portal.repository.HackathonRepository;
import com.internhub.portal.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;

@Service
public class AnalyticsService {

    private final ApplicationRepository repo;
    private final InternshipRepository  internshipRepo;
    private final HackathonRepository   hackathonRepo;
    private final UserRepository        userRepo;

    public AnalyticsService(ApplicationRepository repo,
                            InternshipRepository internshipRepo,
                            HackathonRepository hackathonRepo,
                            UserRepository userRepo) {
        this.repo           = repo;
        this.internshipRepo = internshipRepo;
        this.hackathonRepo  = hackathonRepo;
        this.userRepo       = userRepo;
    }

    // ── Summary ──────────────────────────────────────────────
    public Map<String, Object> getSummary() {
        long total    = repo.count();
        long approved = repo.countByStatus(ApplicationStatus.APPROVED);
        long pending  = repo.countByStatus(ApplicationStatus.PENDING);
        long rejected = repo.countByStatus(ApplicationStatus.REJECTED);
        double rate   = total > 0 ? Math.round((approved * 100.0 / total) * 10.0) / 10.0 : 0;

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalApplications",    total);
        m.put("approvedApplications", approved);
        m.put("pendingApplications",  pending);
        m.put("rejectedApplications", rejected);
        m.put("approvalRate",         rate);
        m.put("totalInternships",     internshipRepo.count());
        m.put("totalHackathons",      hackathonRepo.count());
        m.put("totalStudents",        userRepo.count());
        return m;
    }

    // ── Status distribution ───────────────────────────────────
    public List<Map<String, Object>> getStatusDistribution() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : repo.countByStatusGroup()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("status", cap(row[0].toString()));
            m.put("count",  ((Number) row[1]).longValue());
            result.add(m);
        }
        return result;
    }

    // ── Year-wise distribution ────────────────────────────────
    public List<Map<String, Object>> getYearDistribution() {
        Map<String, Long> counts = new LinkedHashMap<>();
        for (Object[] row : repo.countByYearGroup()) {
            if (row[0] != null) counts.put(row[0].toString(), ((Number) row[1]).longValue());
        }
        String[] order = {"I", "II", "III", "IV"};
        List<Map<String, Object>> result = new ArrayList<>();
        for (String y : order) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("year",  y + " Year");
            m.put("count", counts.getOrDefault(y, 0L));
            result.add(m);
        }
        return result;
    }

    // ── Top companies (subquery equivalent) ──────────────────
    public List<Map<String, Object>> getTopInternships() {
        List<Map<String, Object>> result = new ArrayList<>();
        int limit = 0;
        for (Object[] row : repo.countByCompany()) {
            if (limit++ >= 5) break;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("company",      row[0]);
            m.put("applications", ((Number) row[1]).longValue());
            result.add(m);
        }
        return result;
    }

    // ── Applications per student (subquery / CTE equivalent) ─
    public List<Map<String, Object>> getApplicationsPerStudent() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : repo.countApplicationsPerStudent()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("studentName",   row[0]);
            m.put("totalApplications", ((Number) row[1]).longValue());
            result.add(m);
        }
        return result;
    }

    // ── Student rankings (window function equivalent) ─────────
    public List<Map<String, Object>> getStudentRankings() {
        List<Map<String, Object>> result = new ArrayList<>();
        int rank = 1;
        for (Object[] row : repo.rankStudentsByApplicationCount()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("rank",        rank++);
            m.put("studentName", row[0]);
            m.put("year",        row[1]);
            m.put("totalApplications", ((Number) row[2]).longValue());
            result.add(m);
        }
        return result;
    }

    private String cap(String s) {
        return s == null || s.isEmpty() ? s : s.charAt(0) + s.substring(1).toLowerCase();
    }

    // ── Monthly trend ─────────────────────────────────────────
    public List<Map<String, Object>> getMonthlyTrend() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : repo.countByMonth()) {
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("month", row[0]);
            m.put("count", ((Number) row[1]).longValue());
            result.add(m);
        }
        return result;
    }

    // ── Department-wise participation ─────────────────────────
    public List<Map<String, Object>> getDepartmentStats() {
        List<Map<String, Object>> result = new ArrayList<>();
        for (Object[] row : repo.countByDepartment()) {
            if (row[0] == null) continue;
            Map<String, Object> m = new LinkedHashMap<>();
            m.put("department", row[0]);
            m.put("count",      ((Number) row[1]).longValue());
            result.add(m);
        }
        return result;
    }

    // ── Hackathon stats ───────────────────────────────────────
    public Map<String, Object> getHackathonStats() {
        long totalHackathons = hackathonRepo.count();
        long hackathonApps   = repo.findByHackathonIsNotNull().size();
        long internshipApps  = repo.findByHackathonIsNull().size();

        Map<String, Object> m = new LinkedHashMap<>();
        m.put("totalHackathons",  totalHackathons);
        m.put("hackathonApps",    hackathonApps);
        m.put("internshipApps",   internshipApps);
        return m;
    }
}
