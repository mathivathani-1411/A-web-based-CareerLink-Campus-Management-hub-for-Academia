package com.internhub.portal.service;

import com.internhub.portal.dto.RecommendationDto;
import com.internhub.portal.entity.Application;
import com.internhub.portal.entity.Hackathon;
import com.internhub.portal.entity.Internship;
import com.internhub.portal.entity.User;
import com.internhub.portal.repository.ApplicationRepository;
import com.internhub.portal.repository.HackathonRepository;
import com.internhub.portal.repository.InternshipRepository;
import com.internhub.portal.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class DataScienceService {

    private final UserRepository userRepository;
    private final InternshipRepository internshipRepository;
    private final HackathonRepository hackathonRepository;
    private final ApplicationRepository applicationRepository;

    public DataScienceService(
        UserRepository userRepository,
        InternshipRepository internshipRepository,
        HackathonRepository hackathonRepository,
        ApplicationRepository applicationRepository
    ) {
        this.userRepository = userRepository;
        this.internshipRepository = internshipRepository;
        this.hackathonRepository = hackathonRepository;
        this.applicationRepository = applicationRepository;
    }

    public List<RecommendationDto> recommendInternshipsForStudent(String studentId, int limit) {
        User student = userRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Student not found: " + studentId));

        Set<String> studentSkills = splitSkills(student.getSkills());
        String studentYear = student.getYear();
        Set<String> appliedInternshipIds = applicationRepository.findByStudent_Id(studentId).stream()
            .map(a -> a.getInternship() != null ? a.getInternship().getId() : null)
            .filter(Objects::nonNull)
            .collect(Collectors.toSet());

        return internshipRepository.findAll().stream()
            .filter(internship -> !appliedInternshipIds.contains(internship.getId()))
            .map(internship -> buildInternshipRecommendation(internship, studentSkills, studentYear))
            .filter(Objects::nonNull)
            .sorted(Comparator.comparingDouble(RecommendationDto::matchScore).reversed())
            .limit(limit)
            .collect(Collectors.toList());
    }

    public List<RecommendationDto> recommendHackathonsForStudent(String studentId, int limit) {
        User student = userRepository.findById(studentId)
            .orElseThrow(() -> new RuntimeException("Student not found: " + studentId));

        Set<String> studentSkills = splitSkills(student.getSkills());
        String studentYear = student.getYear();

        return hackathonRepository.findAll().stream()
            .map(hackathon -> buildHackathonRecommendation(hackathon, studentSkills, studentYear))
            .filter(Objects::nonNull)
            .sorted(Comparator.comparingDouble(RecommendationDto::matchScore).reversed())
            .limit(limit)
            .collect(Collectors.toList());
    }

    public Map<String, Long> applicationStatusDistribution() {
        return applicationRepository.countByStatusGroup().stream()
            .collect(Collectors.toMap(
                row -> row[0].toString(),
                row -> ((Number) row[1]).longValue()
            ));
    }

    public Map<String, Long> topCompaniesByApplications(int topN) {
        return applicationRepository.countByCompany().stream()
            .sorted((a, b) -> Long.compare(((Number) b[1]).longValue(), ((Number) a[1]).longValue()))
            .limit(topN)
            .collect(Collectors.toMap(
                row -> (String) row[0],
                row -> ((Number) row[1]).longValue(),
                (left, right) -> left,
                LinkedHashMap::new
            ));
    }

    public Map<String, Long> mostRequestedInternshipSkills(int topN) {
        return internshipRepository.findAll().stream()
            .flatMap(internship -> splitSkills(internship.getSkills()).stream())
            .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
            .entrySet().stream()
            .sorted(Map.Entry.<String, Long>comparingByValue().reversed())
            .limit(topN)
            .collect(Collectors.toMap(
                Map.Entry::getKey,
                Map.Entry::getValue,
                (left, right) -> left,
                LinkedHashMap::new
            ));
    }

    private RecommendationDto buildInternshipRecommendation(Internship internship, Set<String> studentSkills, String studentYear) {
        Set<String> internshipSkills = splitSkills(internship.getSkills());
        if (internshipSkills.isEmpty() || studentSkills.isEmpty()) {
            return null;
        }

        Set<String> matched = new HashSet<>(studentSkills);
        matched.retainAll(internshipSkills);
        if (matched.isEmpty()) {
            return null;
        }

        double score = calculateMatchScore(internshipSkills, matched, studentYear, internship.getEligibleYear());

        return new RecommendationDto(
            internship.getId(),
            internship.getRole(),
            internship.getCompany(),
            "internship",
            score,
            new ArrayList<>(matched),
            internship.getEligibleYear(),
            internship.getLink()
        );
    }

    private RecommendationDto buildHackathonRecommendation(Hackathon hackathon, Set<String> studentSkills, String studentYear) {
        Set<String> hackathonSkills = splitSkills(hackathon.getSkillsRequired());
        if (hackathonSkills.isEmpty() || studentSkills.isEmpty()) {
            return null;
        }

        Set<String> matched = new HashSet<>(studentSkills);
        matched.retainAll(hackathonSkills);
        if (matched.isEmpty()) {
            return null;
        }

        double score = calculateMatchScore(hackathonSkills, matched, studentYear, hackathon.getEligibleYear());

        return new RecommendationDto(
            hackathon.getId(),
            hackathon.getTitle(),
            hackathon.getOrganizer(),
            "hackathon",
            score,
            new ArrayList<>(matched),
            hackathon.getEligibleYear(),
            hackathon.getRegistrationLink()
        );
    }

    private double calculateMatchScore(Set<String> opportunitySkills, Set<String> matchedSkills, String studentYear, String opportunityYear) {
        double baseScore = (double) matchedSkills.size() / opportunitySkills.size();
        if (opportunityYear != null && !opportunityYear.isBlank() && studentYear != null && !studentYear.equalsIgnoreCase(opportunityYear)) {
            baseScore *= 0.85;
        }
        return Math.round(baseScore * 100.0 * 100.0) / 100.0;
    }

    private Set<String> splitSkills(String rawSkills) {
        if (rawSkills == null || rawSkills.isBlank()) {
            return Collections.emptySet();
        }

        return Arrays.stream(rawSkills.split(","))
            .map(String::trim)
            .filter(s -> !s.isEmpty())
            .map(String::toLowerCase)
            .collect(Collectors.toCollection(LinkedHashSet::new));
    }
}
