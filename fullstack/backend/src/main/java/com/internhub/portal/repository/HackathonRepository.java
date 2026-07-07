package com.internhub.portal.repository;

import com.internhub.portal.entity.Hackathon;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface HackathonRepository extends MongoRepository<Hackathon, String> {
    List<Hackathon> findByEligibleYear(String eligibleYear);
    List<Hackathon> findByPostedBy(String postedBy);
    List<Hackathon> findByTitleContainingIgnoreCase(String title);
    List<Hackathon> findByTitleContainingIgnoreCaseOrOrganizerContainingIgnoreCase(String title, String organizer);
}
