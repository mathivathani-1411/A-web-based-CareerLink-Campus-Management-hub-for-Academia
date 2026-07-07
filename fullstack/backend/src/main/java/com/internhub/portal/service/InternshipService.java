package com.internhub.portal.service;

import com.internhub.portal.entity.Internship;
import com.internhub.portal.repository.InternshipRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class InternshipService {

    private final InternshipRepository internshipRepository;

    public InternshipService(InternshipRepository internshipRepository) {
        this.internshipRepository = internshipRepository;
    }

    public List<Internship> getAllInternships() {
        return internshipRepository.findAll();
    }

    public Optional<Internship> getInternshipById(String id) {
        return internshipRepository.findById(id);
    }

    public List<Internship> getInternshipsByPostedBy(String postedBy) {
        return internshipRepository.findByPostedBy(postedBy);
    }

    public List<Internship> getInternshipsByYear(String year) {
        return internshipRepository.findByEligibleYear(year);
    }

    public List<Internship> searchInternships(String query) {
        return internshipRepository.findByCompanyContainingIgnoreCaseOrRoleContainingIgnoreCase(query, query);
    }

    public Internship createInternship(Internship internship) {
        if (internship.getPostedDate() == null) {
            internship.setPostedDate(LocalDate.now());
        }
        return internshipRepository.save(internship);
    }

    public Internship updateInternship(String id, Internship internshipDetails) {
        Internship internship = internshipRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Internship not found"));

        internship.setCompany(internshipDetails.getCompany());
        internship.setRole(internshipDetails.getRole());
        internship.setDescription(internshipDetails.getDescription());
        internship.setDuration(internshipDetails.getDuration());
        internship.setEligibleYear(internshipDetails.getEligibleYear());
        internship.setSkills(internshipDetails.getSkills());
        internship.setLink(internshipDetails.getLink());

        return internshipRepository.save(internship);
    }

    public void deleteInternship(String id) {
        internshipRepository.deleteById(id);
    }
}
