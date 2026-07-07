package com.internhub.portal.repository;

import com.internhub.portal.entity.Application;
import com.internhub.portal.entity.Application.ApplicationStatus;
import org.springframework.data.mongodb.repository.MongoRepository;
import org.springframework.data.mongodb.repository.Aggregation;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ApplicationRepository extends MongoRepository<Application, String> {
    List<Application> findByStudentName(String studentName);
    List<Application> findByStudent_Id(String studentId);
    List<Application> findByStatus(ApplicationStatus status);
    List<Application> findByYear(String year);
    long countByStatus(ApplicationStatus status);

    @Aggregation(pipeline = { "{ '$group': { '_id': '$status', 'count': { '$sum': 1 } } }" })
    List<Object[]> countByStatusGroup();

    @Aggregation(pipeline = { "{ '$group': { '_id': '$year', 'count': { '$sum': 1 } } }" })
    List<Object[]> countByYearGroup();

    @Aggregation(pipeline = { "{ '$group': { '_id': '$company', 'count': { '$sum': 1 } } }" })
    List<Object[]> countByCompany();

    @Aggregation(pipeline = { "{ '$group': { '_id': '$studentName', 'count': { '$sum': 1 } } }" })
    List<Object[]> countApplicationsPerStudent();

    @Aggregation(pipeline = {
        "{ '$group': { '_id': '$studentName', 'count': { '$sum': 1 }, 'year': { '$first': '$year' } } }",
        "{ '$sort': { 'count': -1 } }"
    })
    List<Object[]> rankStudentsByApplicationCount();

    // Monthly trend: group by YYYY-MM substring of applicationDate string
    @Aggregation(pipeline = {
        "{ '$addFields': { 'monthStr': { '$substr': ['$applicationDate', 0, 7] } } }",
        "{ '$group': { '_id': '$monthStr', 'count': { '$sum': 1 } } }",
        "{ '$sort': { '_id': 1 } }"
    })
    List<Object[]> countByMonth();

    // Department-wise: group by studentDepartment
    @Aggregation(pipeline = {
        "{ '$group': { '_id': '$studentDepartment', 'count': { '$sum': 1 } } }",
        "{ '$sort': { 'count': -1 } }"
    })
    List<Object[]> countByDepartment();

    // Internship applications only (hackathon field is null)
    List<Application> findByHackathonIsNull();

    // Hackathon applications only (hackathon field is not null)
    List<Application> findByHackathonIsNotNull();
}
