package com.internhub.portal.controller;

import com.internhub.portal.entity.Application;
import com.internhub.portal.entity.Application.ApplicationStatus;
import com.internhub.portal.service.ApplicationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import com.internhub.portal.entity.Internship;
import com.internhub.portal.entity.User;
import java.io.IOException;
import java.util.*;

@RestController
@RequestMapping("/api/applications")
@CrossOrigin(origins = "*")
public class ApplicationController {

    private static final String BASE_URL = "http://localhost:8081/";
    private final ApplicationService applicationService;

    public ApplicationController(ApplicationService applicationService) {
        this.applicationService = applicationService;
    }

    private Map<String, Object> enrich(Application a) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("id",             a.getId());
        m.put("studentName",    a.getStudentName());
        m.put("registerNumber", a.getRegisterNumber());
        m.put("year",           a.getYear());
        m.put("company",        a.getCompany());
        m.put("role",           a.getRole());
        m.put("studentEmail",   a.getStudentEmail());
        m.put("studentDepartment", a.getStudentDepartment());
        m.put("teamSize",       a.getTeamSize());
        m.put("projectIdea",    a.getProjectIdea());
        m.put("skills",         a.getSkills());
        m.put("experience",     a.getExperience());
        m.put("applicationDate",a.getApplicationDate());
        m.put("status",         a.getStatus() != null ? cap(a.getStatus().name()) : "Pending");
        m.put("screenshotName", a.getScreenshotName());
        m.put("screenshotUrl",  a.getScreenshotPath() != null ? BASE_URL + a.getScreenshotPath() : null);
        return m;
    }

    private List<Map<String, Object>> enrichAll(List<Application> list) {
        List<Map<String, Object>> out = new ArrayList<>();
        for (Application a : list) out.add(enrich(a));
        return out;
    }

    private String cap(String s) {
        return s == null || s.isEmpty() ? s : s.charAt(0) + s.substring(1).toLowerCase();
    }

    @GetMapping
    public ResponseEntity<List<Map<String, Object>>> getAll() {
        return ResponseEntity.ok(enrichAll(applicationService.getAllApplications()));
    }

    @GetMapping("/internships")
    public ResponseEntity<List<Map<String, Object>>> getInternships() {
        return ResponseEntity.ok(enrichAll(applicationService.getInternshipApplications()));
    }

    @GetMapping("/hackathons")
    public ResponseEntity<List<Map<String, Object>>> getHackathons() {
        return ResponseEntity.ok(enrichAll(applicationService.getHackathonApplications()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> getById(@PathVariable String id) {
        return applicationService.getApplicationById(id)
            .map(a -> ResponseEntity.ok(enrich(a)))
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/student/{name}")
    public ResponseEntity<List<Map<String, Object>>> getByStudent(@PathVariable String name) {
        return ResponseEntity.ok(enrichAll(applicationService.getApplicationsByStudent(name)));
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Map<String, Object>>> getByStatus(@PathVariable ApplicationStatus status) {
        return ResponseEntity.ok(enrichAll(applicationService.getApplicationsByStatus(status)));
    }

    @GetMapping("/year/{year}")
    public ResponseEntity<List<Map<String, Object>>> getByYear(@PathVariable String year) {
        return ResponseEntity.ok(enrichAll(applicationService.getApplicationsByYear(year)));
    }

    @GetMapping("/stats")
    public ResponseEntity<Map<String, Long>> getStats() {
        return ResponseEntity.ok(Map.of(
            "total",    (long) applicationService.getAllApplications().size(),
            "pending",  applicationService.countByStatus(ApplicationStatus.PENDING),
            "approved", applicationService.countByStatus(ApplicationStatus.APPROVED),
            "rejected", applicationService.countByStatus(ApplicationStatus.REJECTED)
        ));
    }

    @PostMapping(consumes = "multipart/form-data")
    public ResponseEntity<?> create(
            @RequestParam String studentName,
            @RequestParam String registerNumber,
            @RequestParam String year,
            @RequestParam String company,
            @RequestParam String role,
            @RequestParam(required = false) String userId,
            @RequestParam(required = false) String internshipId,
            @RequestParam(required = false) String hackathonId,
            @RequestParam(required = false) String skills,
            @RequestParam(required = false) String experience,
            @RequestParam(required = false) String teamSize,
            @RequestParam(required = false) String projectIdea,
            @RequestParam(required = false) MultipartFile screenshot) {
        try {
            Application app = new Application();
            app.setStudentName(studentName);
            app.setRegisterNumber(registerNumber);
            app.setYear(year);
            app.setCompany(company);
            app.setRole(role);
            app.setSkills(skills);
            app.setExperience(experience);
            app.setTeamSize(teamSize);
            app.setProjectIdea(projectIdea);

            if (userId != null && !userId.isBlank()) {
                User student = new User();
                student.setId(userId);
                app.setStudent(student);
            }

            if (internshipId != null && !internshipId.isBlank()) {
                Internship internship = new Internship();
                internship.setId(internshipId);
                app.setInternship(internship);
            }

            if (hackathonId != null && !hackathonId.isBlank()) {
                com.internhub.portal.entity.Hackathon hackathon = new com.internhub.portal.entity.Hackathon();
                hackathon.setId(hackathonId);
                app.setHackathon(hackathon);
            }

            return ResponseEntity.status(HttpStatus.CREATED)
                .body(enrich(applicationService.createApplication(app, screenshot)));
        } catch (IOException e) {
            return ResponseEntity.status(500).body(Map.of("error", "Upload failed: " + e.getMessage()));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PostMapping(value = "/{id}/screenshot", consumes = "multipart/form-data")
    public ResponseEntity<?> uploadScreenshot(@PathVariable String id,
                                              @RequestParam MultipartFile screenshot) {
        try {
            return ResponseEntity.ok(enrich(applicationService.uploadScreenshot(id, screenshot)));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        } catch (IOException e) {
            return ResponseEntity.badRequest().body(Map.of("error", e.getMessage()));
        }
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<?> updateStatus(@PathVariable String id,
                                          @RequestBody Map<String, String> body) {
        try {
            ApplicationStatus st = ApplicationStatus.valueOf(body.get("status").toUpperCase());
            return ResponseEntity.ok(enrich(applicationService.updateApplicationStatus(id, st)));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        applicationService.deleteApplication(id);
        return ResponseEntity.noContent().build();
    }
}
