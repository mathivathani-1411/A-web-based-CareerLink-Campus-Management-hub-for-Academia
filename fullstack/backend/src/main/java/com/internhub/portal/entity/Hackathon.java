package com.internhub.portal.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDate;

@Document(collection = "hackathons")
public class Hackathon {

    @Id
    private String id;

    private String title;
    private String organizer;
    private String description;
    private String skillsRequired;
    private LocalDate startDate;
    private LocalDate endDate;
    private String registrationLink;

    @Indexed
    private String eligibleYear;
    
    private String postedBy;
    private LocalDate postedDate;

    public Hackathon() {}

    // ── Getters & Setters ────────────────────────────────────
    public String getId()                              { return id; }
    public void   setId(String id)                     { this.id = id; }

    public String getTitle()                           { return title; }
    public void   setTitle(String title)               { this.title = title; }

    public String getOrganizer()                       { return organizer; }
    public void   setOrganizer(String organizer)       { this.organizer = organizer; }

    public String getDescription()                     { return description; }
    public void   setDescription(String description)   { this.description = description; }

    public String getSkillsRequired()                  { return skillsRequired; }
    public void   setSkillsRequired(String skills)     { this.skillsRequired = skills; }

    public LocalDate getStartDate()                    { return startDate; }
    public void      setStartDate(LocalDate d)         { this.startDate = d; }

    public LocalDate getEndDate()                      { return endDate; }
    public void      setEndDate(LocalDate d)           { this.endDate = d; }

    public String getRegistrationLink()                { return registrationLink; }
    public void   setRegistrationLink(String l)        { this.registrationLink = l; }

    public String getEligibleYear()                    { return eligibleYear; }
    public void   setEligibleYear(String year)         { this.eligibleYear = year; }

    public String getPostedBy()                        { return postedBy; }
    public void   setPostedBy(String postedBy)         { this.postedBy = postedBy; }

    public LocalDate getPostedDate()                   { return postedDate; }
    public void      setPostedDate(LocalDate d)        { this.postedDate = d; }
}
