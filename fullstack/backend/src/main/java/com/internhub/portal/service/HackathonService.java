package com.internhub.portal.service;

import com.internhub.portal.entity.Hackathon;
import com.internhub.portal.repository.HackathonRepository;
import org.springframework.stereotype.Service;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Service
public class HackathonService {

    private final HackathonRepository hackathonRepository;

    public HackathonService(HackathonRepository hackathonRepository) {
        this.hackathonRepository = hackathonRepository;
    }

    public List<Hackathon> getAllHackathons() {
        return hackathonRepository.findAll();
    }

    public Optional<Hackathon> getHackathonById(String id) {
        return hackathonRepository.findById(id);
    }

    public List<Hackathon> getHackathonsByPostedBy(String postedBy) {
        return hackathonRepository.findByPostedBy(postedBy);
    }

    public List<Hackathon> getHackathonsByYear(String year) {
        return hackathonRepository.findByEligibleYear(year);
    }

    public List<Hackathon> searchHackathons(String query) {
        return hackathonRepository.findByTitleContainingIgnoreCaseOrOrganizerContainingIgnoreCase(query, query);
    }

    public Hackathon createHackathon(Hackathon hackathon) {
        if (hackathon.getPostedDate() == null) {
            hackathon.setPostedDate(LocalDate.now());
        }
        return hackathonRepository.save(hackathon);
    }

    public Hackathon updateHackathon(String id, Hackathon details) {
        Hackathon h = hackathonRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Hackathon not found"));
        h.setTitle(details.getTitle());
        h.setOrganizer(details.getOrganizer());
        h.setDescription(details.getDescription());
        h.setSkillsRequired(details.getSkillsRequired());
        h.setStartDate(details.getStartDate());
        h.setEndDate(details.getEndDate());
        h.setRegistrationLink(details.getRegistrationLink());
        h.setEligibleYear(details.getEligibleYear());
        return hackathonRepository.save(h);
    }

    public void deleteHackathon(String id) {
        hackathonRepository.deleteById(id);
    }
}
