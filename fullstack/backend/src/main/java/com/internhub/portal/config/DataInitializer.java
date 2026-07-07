package com.internhub.portal.config;

import com.internhub.portal.entity.*;
import com.internhub.portal.entity.Application.ApplicationStatus;
import com.internhub.portal.entity.User.UserRole;
import com.internhub.portal.repository.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

import java.time.LocalDate;

@Component
public class DataInitializer implements CommandLineRunner {

    private final UserRepository        userRepo;
    private final InternshipRepository  internshipRepo;
    private final HackathonRepository   hackathonRepo;
    private final ApplicationRepository applicationRepo;

    public DataInitializer(UserRepository u, InternshipRepository i,
                           HackathonRepository h, ApplicationRepository a) {
        this.userRepo        = u;
        this.internshipRepo  = i;
        this.hackathonRepo   = h;
        this.applicationRepo = a;
    }

    @Override
    public void run(String... args) {
        if (userRepo.count() > 0) return; // already seeded

        // ── Demo Users ───────────────────────────────────────
        User student = new User();
        student.setName("Arun Kumar");
        student.setEmail("student@college.edu");
        student.setPassword("student123");
        student.setRole(UserRole.STUDENT);
        student.setRegisterNumber("21CS001");
        student.setDepartment("Computer Science & Engineering");
        student.setYear("III");
        student.setPhone("9876543210");
        student.setSkills("Python, React, Machine Learning, SQL");
        userRepo.save(student);

        User faculty = new User();
        faculty.setName("Dr. Priya Sharma");
        faculty.setEmail("faculty@college.edu");
        faculty.setPassword("faculty123");
        faculty.setRole(UserRole.FACULTY);
        faculty.setDepartment("Computer Science & Engineering");
        faculty.setDesignation("Associate Professor");
        faculty.setPhone("9876500001");
        userRepo.save(faculty);

        // ── Sample Internships ───────────────────────────────
        Internship google = internship("Google", "Machine Learning Intern",
            "Work with Google's AI Research team on cutting-edge ML models.",
            "Python, TensorFlow, ML", "3 Months", "III",
            "https://careers.google.com", faculty.getName(), 0);

        Internship microsoft = internship("Microsoft", "Software Engineering Intern",
            "Join the Azure team to design and build scalable cloud infrastructure.",
            "React, Node.js, Azure, TypeScript", "6 Months", "II",
            "https://careers.microsoft.com", faculty.getName(), 1);

        Internship tcs = internship("TCS", "Cybersecurity Intern",
            "Work with TCS's security team on vulnerability assessment.",
            "Linux, Networking, Python", "3 Months", "III",
            "https://tcs.com/careers", faculty.getName(), 2);

        Internship zoho = internship("Zoho", "UI/UX Design Intern",
            "Design intuitive user interfaces for Zoho's product suite.",
            "Figma, CSS, Prototyping", "3 Months", "I",
            "https://zoho.com/careers", faculty.getName(), 3);

        internshipRepo.save(google);
        internshipRepo.save(microsoft);
        internshipRepo.save(tcs);
        internshipRepo.save(zoho);

        // ── Sample Hackathon ─────────────────────────────────
        Hackathon hack = new Hackathon();
        hack.setTitle("Smart India Hackathon 2025");
        hack.setOrganizer("Ministry of Education");
        hack.setDescription("National level hackathon to solve real-world problems using technology.");
        hack.setSkillsRequired("Python, AI, Web Development");
        hack.setStartDate(LocalDate.of(2025, 8, 1));
        hack.setEndDate(LocalDate.of(2025, 8, 3));
        hack.setRegistrationLink("https://sih.gov.in");
        hack.setEligibleYear("III");
        hack.setPostedBy(faculty.getName());
        hack.setPostedDate(LocalDate.now());
        hackathonRepo.save(hack);

        // ── Sample Applications ──────────────────────────────
        Application a1 = application(student, google, "Approved");
        Application a2 = application(student, microsoft, "Pending");
        Application a3 = application(student, tcs, "Rejected");
        applicationRepo.save(a1);
        applicationRepo.save(a2);
        applicationRepo.save(a3);

        System.out.println("✅ MongoDB Atlas seed data initialized successfully!");
    }

    private Internship internship(String company, String role, String desc,
                                   String skills, String duration, String year,
                                   String link, String postedBy, int colorIdx) {
        Internship i = new Internship();
        i.setCompany(company);
        i.setRole(role);
        i.setDescription(desc);
        i.setSkills(skills);
        i.setDuration(duration);
        i.setEligibleYear(year);
        i.setLink(link);
        i.setPostedBy(postedBy);
        i.setPostedDate(LocalDate.now());
        i.setColorIdx(colorIdx);
        return i;
    }

    private Application application(User student, Internship internship, String status) {
        Application a = new Application();
        a.setStudent(student);
        a.setInternship(internship);
        a.setStudentName(student.getName());
        a.setRegisterNumber(student.getRegisterNumber());
        a.setYear(student.getYear());
        a.setCompany(internship.getCompany());
        a.setRole(internship.getRole());
        a.setApplicationDate(LocalDate.now());
        a.setStatus(ApplicationStatus.valueOf(status.toUpperCase()));
        return a;
    }
}
