package com.internhub.portal.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDate;

@Document(collection = "applications")
public class Application {

    @Id
    private String id;

    @DBRef
    @Indexed
    private User student;

    @DBRef
    private Internship internship;

    private String studentName;
    private String registerNumber;
    
    @Indexed
    private String year;
    
    private String company;
    private String role;
    private String studentEmail;
    private String studentDepartment;
    
    @DBRef
    private Hackathon hackathon;
    
    private String teamSize;
    private String projectIdea;
    private String skills;
    private String experience;
    
    private String screenshotName;
    private String screenshotPath;

    @Indexed
    private ApplicationStatus status = ApplicationStatus.PENDING;

    private LocalDate applicationDate;

    public enum ApplicationStatus { PENDING, APPROVED, REJECTED }

    public Application() {}

    // ── Getters & Setters ────────────────────────────────────
    public String getId()                              { return id; }
    public void   setId(String id)                     { this.id = id; }

    public User getStudent()                           { return student; }
    public void setStudent(User student)               { this.student = student; }

    public Internship getInternship()                  { return internship; }
    public void       setInternship(Internship i)      { this.internship = i; }

    public String getStudentName()                     { return studentName; }
    public void   setStudentName(String s)             { this.studentName = s; }

    public String getRegisterNumber()                  { return registerNumber; }
    public void   setRegisterNumber(String r)          { this.registerNumber = r; }

    public String getYear()                            { return year; }
    public void   setYear(String year)                 { this.year = year; }

    public String getCompany()                         { return company; }
    public void   setCompany(String company)           { this.company = company; }

    public String getRole()                            { return role; }
    public void   setRole(String role)                 { this.role = role; }

    public String getStudentEmail()                    { return studentEmail; }
    public void   setStudentEmail(String email)        { this.studentEmail = email; }

    public String getStudentDepartment()               { return studentDepartment; }
    public void   setStudentDepartment(String d)       { this.studentDepartment = d; }

    public Hackathon getHackathon()                    { return hackathon; }
    public void      setHackathon(Hackathon h)         { this.hackathon = h; }

    public String getTeamSize()                        { return teamSize; }
    public void   setTeamSize(String t)                { this.teamSize = t; }

    public String getProjectIdea()                     { return projectIdea; }
    public void   setProjectIdea(String p)             { this.projectIdea = p; }

    public String getSkills()                          { return skills; }
    public void   setSkills(String s)                  { this.skills = s; }

    public String getExperience()                      { return experience; }
    public void   setExperience(String e)              { this.experience = e; }

    public String getScreenshotName()                  { return screenshotName; }
    public void   setScreenshotName(String s)          { this.screenshotName = s; }

    public String getScreenshotPath()                  { return screenshotPath; }
    public void   setScreenshotPath(String s)          { this.screenshotPath = s; }

    public ApplicationStatus getStatus()               { return status; }
    public void              setStatus(ApplicationStatus s) { this.status = s; }

    public LocalDate getApplicationDate()              { return applicationDate; }
    public void      setApplicationDate(LocalDate d)   { this.applicationDate = d; }
}
