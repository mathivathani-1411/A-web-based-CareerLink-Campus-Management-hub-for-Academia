package com.internhub.portal.controller;

import com.internhub.portal.entity.Internship;
import com.internhub.portal.service.InternshipService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/internships")
@CrossOrigin(origins = "*")
public class InternshipController {

    private final InternshipService internshipService;

    public InternshipController(InternshipService internshipService) {
        this.internshipService = internshipService;
    }

    @GetMapping
    public ResponseEntity<List<Internship>> getAllInternships() {
        return ResponseEntity.ok(internshipService.getAllInternships());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Internship> getInternshipById(@PathVariable String id) {
        return internshipService.getInternshipById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/posted-by/{postedBy}")
    public ResponseEntity<List<Internship>> getInternshipsByPostedBy(@PathVariable String postedBy) {
        return ResponseEntity.ok(internshipService.getInternshipsByPostedBy(postedBy));
    }

    @GetMapping("/year/{year}")
    public ResponseEntity<List<Internship>> getInternshipsByYear(@PathVariable String year) {
        return ResponseEntity.ok(internshipService.getInternshipsByYear(year));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Internship>> searchInternships(@RequestParam String query) {
        return ResponseEntity.ok(internshipService.searchInternships(query));
    }

    @PostMapping
    public ResponseEntity<Internship> createInternship(@RequestBody Internship internship) {
        return ResponseEntity.status(HttpStatus.CREATED).body(internshipService.createInternship(internship));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Internship> updateInternship(@PathVariable String id, @RequestBody Internship internship) {
        try {
            return ResponseEntity.ok(internshipService.updateInternship(id, internship));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteInternship(@PathVariable String id) {
        internshipService.deleteInternship(id);
        return ResponseEntity.noContent().build();
    }
}
