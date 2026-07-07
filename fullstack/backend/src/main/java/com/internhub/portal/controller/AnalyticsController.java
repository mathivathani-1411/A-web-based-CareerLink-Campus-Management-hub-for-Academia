package com.internhub.portal.controller;

import com.internhub.portal.service.AnalyticsService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/analytics")
@CrossOrigin(origins = "*")
public class AnalyticsController {

    private final AnalyticsService svc;

    public AnalyticsController(AnalyticsService svc) { this.svc = svc; }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> summary() {
        return ResponseEntity.ok(svc.getSummary());
    }

    @GetMapping("/status-distribution")
    public ResponseEntity<List<Map<String, Object>>> statusDist() {
        return ResponseEntity.ok(svc.getStatusDistribution());
    }

    @GetMapping("/year-distribution")
    public ResponseEntity<List<Map<String, Object>>> yearDist() {
        return ResponseEntity.ok(svc.getYearDistribution());
    }

    @GetMapping("/top-internships")
    public ResponseEntity<List<Map<String, Object>>> topInternships() {
        return ResponseEntity.ok(svc.getTopInternships());
    }

    /** Subquery / CTE equivalent — total applications per student */
    @GetMapping("/applications")
    public ResponseEntity<List<Map<String, Object>>> applicationsPerStudent() {
        return ResponseEntity.ok(svc.getApplicationsPerStudent());
    }

    /** Window function equivalent — ranked student leaderboard */
    @GetMapping("/rankings")
    public ResponseEntity<List<Map<String, Object>>> rankings() {
        return ResponseEntity.ok(svc.getStudentRankings());
    }

    /** Year-wise application count */
    @GetMapping("/year-wise")
    public ResponseEntity<List<Map<String, Object>>> yearWise() {
        return ResponseEntity.ok(svc.getYearDistribution());
    }

    /** Monthly application trend */
    @GetMapping("/monthly-trend")
    public ResponseEntity<List<Map<String, Object>>> monthlyTrend() {
        return ResponseEntity.ok(svc.getMonthlyTrend());
    }

    /** Department-wise participation */
    @GetMapping("/department-stats")
    public ResponseEntity<List<Map<String, Object>>> departmentStats() {
        return ResponseEntity.ok(svc.getDepartmentStats());
    }

    /** Hackathon vs internship application split */
    @GetMapping("/hackathon-stats")
    public ResponseEntity<Map<String, Object>> hackathonStats() {
        return ResponseEntity.ok(svc.getHackathonStats());
    }
}
