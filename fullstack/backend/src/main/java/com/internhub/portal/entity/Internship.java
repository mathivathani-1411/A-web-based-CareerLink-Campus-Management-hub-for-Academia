package com.internhub.portal.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.time.LocalDate;

@Document(collection = "internships")
public class Internship {

    @Id
    private String id;

    private String company;
    private String role;
    private String description;
    private String skills;
    private String duration;
    
    @Indexed
    private String eligibleYear;
    
    private String link;
    private String postedBy;
    private LocalDate postedDate;
    private Integer colorIdx;

    public Internship() {}

    // ── Getters & Setters ────────────────────────────────────
    public String getId()                              { return id; }
    public void   setId(String id)                     { this.id = id; }

    public String getCompany()                         { return company; }
    public void   setCompany(String company)           { this.company = company; }

    public String getRole()                            { return role; }
    public void   setRole(String role)                 { this.role = role; }

    public String getDescription()                     { return description; }
    public void   setDescription(String description)   { this.description = description; }

    public String getSkills()                          { return skills; }
    public void   setSkills(String skills)             { this.skills = skills; }

    public String getDuration()                        { return duration; }
    public void   setDuration(String duration)         { this.duration = duration; }

    public String getEligibleYear()                    { return eligibleYear; }
    public void   setEligibleYear(String eligibleYear) { this.eligibleYear = eligibleYear; }

    public String getLink()                            { return link; }
    public void   setLink(String link)                 { this.link = link; }

    public String getPostedBy()                        { return postedBy; }
    public void   setPostedBy(String postedBy)         { this.postedBy = postedBy; }

    public LocalDate getPostedDate()                   { return postedDate; }
    public void      setPostedDate(LocalDate postedDate) { this.postedDate = postedDate; }

    public Integer getColorIdx()                       { return colorIdx; }
    public void    setColorIdx(Integer colorIdx)       { this.colorIdx = colorIdx; }
}
