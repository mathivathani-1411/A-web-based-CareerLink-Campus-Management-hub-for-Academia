package com.internhub.portal.controller;

import com.internhub.portal.dto.RecommendationDto;
import com.internhub.portal.service.DataScienceService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/datascience")
@CrossOrigin(origins = "*")
public class DataScienceController {

    private final DataScienceService dataScienceService;

    public DataScienceController(DataScienceService dataScienceService) {
        this.dataScienceService = dataScienceService;
    }

    @GetMapping("/recommendations/internships/{studentId}")
    public ResponseEntity<List<RecommendationDto>> getInternshipRecommendations(
        @PathVariable String studentId,
        @RequestParam(defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(dataScienceService.recommendInternshipsForStudent(studentId, limit));
    }

    @GetMapping("/recommendations/hackathons/{studentId}")
    public ResponseEntity<List<RecommendationDto>> getHackathonRecommendations(
        @PathVariable String studentId,
        @RequestParam(defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(dataScienceService.recommendHackathonsForStudent(studentId, limit));
    }

    @GetMapping("/analytics/applications/status")
    public ResponseEntity<Map<String, Long>> getApplicationStatusDistribution() {
        return ResponseEntity.ok(dataScienceService.applicationStatusDistribution());
    }

    @GetMapping("/analytics/applications/companies")
    public ResponseEntity<Map<String, Long>> getTopCompaniesByApplications(
        @RequestParam(defaultValue = "5") int limit
    ) {
        return ResponseEntity.ok(dataScienceService.topCompaniesByApplications(limit));
    }

    @GetMapping("/analytics/skills/internships")
    public ResponseEntity<Map<String, Long>> getMostRequestedInternshipSkills(
        @RequestParam(defaultValue = "10") int limit
    ) {
        return ResponseEntity.ok(dataScienceService.mostRequestedInternshipSkills(limit));
    }
}
