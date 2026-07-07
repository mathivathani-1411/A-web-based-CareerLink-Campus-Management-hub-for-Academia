package com.internhub.portal.entity;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.Document;
import org.springframework.data.mongodb.core.index.Indexed;
import java.util.ArrayList;
import java.util.List;

@Document(collection = "users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    private String password;

    private UserRole role;

    private String registerNumber;
    private String phone;
    private String department;
    private String year;
    private String designation;

    private String skills;
    private String avatar;

    public enum UserRole { STUDENT, FACULTY }

    public User() {}

    // ── Getters & Setters ────────────────────────────────────
    public String getId()                        { return id; }
    public void   setId(String id)               { this.id = id; }

    public String getName()                      { return name; }
    public void   setName(String name)           { this.name = name; }

    public String getEmail()                     { return email; }
    public void   setEmail(String email)         { this.email = email; }

    public String getPassword()                  { return password; }
    public void   setPassword(String password)   { this.password = password; }

    public UserRole getRole()                    { return role; }
    public void     setRole(UserRole role)       { this.role = role; }

    public String getRegisterNumber()            { return registerNumber; }
    public void   setRegisterNumber(String r)    { this.registerNumber = r; }

    public String getPhone()                     { return phone; }
    public void   setPhone(String phone)         { this.phone = phone; }

    public String getDepartment()                { return department; }
    public void   setDepartment(String d)        { this.department = d; }

    public String getYear()                      { return year; }
    public void   setYear(String year)           { this.year = year; }

    public String getDesignation()               { return designation; }
    public void   setDesignation(String d)       { this.designation = d; }

    public String getSkills()                    { return skills; }
    public void   setSkills(String skills)       { this.skills = skills; }

    public String getAvatar()                    { return avatar; }
    public void   setAvatar(String avatar)       { this.avatar = avatar; }
}
