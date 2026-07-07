package com.internhub.portal.repository;

import com.internhub.portal.entity.Internship;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface InternshipRepository extends MongoRepository<Internship, String> {
    List<Internship> findByEligibleYear(String eligibleYear);
    List<Internship> findByPostedBy(String postedBy);
    List<Internship> findByCompanyContainingIgnoreCase(String company);
    List<Internship> findByCompanyContainingIgnoreCaseOrRoleContainingIgnoreCase(String company, String role);
}
