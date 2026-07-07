package com.internhub.portal.service;

import com.internhub.portal.entity.Application;
import com.internhub.portal.entity.Application.ApplicationStatus;
import com.internhub.portal.entity.Internship;
import com.internhub.portal.entity.User;
import com.internhub.portal.repository.ApplicationRepository;
import com.internhub.portal.repository.HackathonRepository;
import com.internhub.portal.repository.InternshipRepository;
import com.internhub.portal.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
public class ApplicationService {

    private static final String UPLOAD_DIR = "uploads/";
    private static final long   MAX_SIZE   = 10 * 1024 * 1024L;

    private final ApplicationRepository applicationRepository;
    private final UserRepository        userRepository;
    private final InternshipRepository  internshipRepository;
    private final HackathonRepository   hackathonRepository;

    public ApplicationService(ApplicationRepository applicationRepository,
                               UserRepository userRepository,
                               InternshipRepository internshipRepository,
                               HackathonRepository hackathonRepository) {
        this.applicationRepository = applicationRepository;
        this.userRepository        = userRepository;
        this.internshipRepository  = internshipRepository;
        this.hackathonRepository   = hackathonRepository;
        try { Files.createDirectories(Paths.get(UPLOAD_DIR)); } catch (IOException ignored) {}
    }

    public List<Application> getAllApplications()                        { return applicationRepository.findAll(); }
    public Optional<Application> getApplicationById(String id)          { return applicationRepository.findById(id); }
    public List<Application> getApplicationsByStudent(String name)      { return applicationRepository.findByStudentName(name); }
    public List<Application> getApplicationsByStudentId(String id)      { return applicationRepository.findByStudent_Id(id); }
    public List<Application> getApplicationsByStatus(ApplicationStatus s){ return applicationRepository.findByStatus(s); }
    public List<Application> getApplicationsByYear(String year)         { return applicationRepository.findByYear(year); }
    public long countByStatus(ApplicationStatus status)                 { return applicationRepository.countByStatus(status); }
    public List<Application> getInternshipApplications()                { return applicationRepository.findAll().stream().filter(a -> a.getInternship() != null).toList(); }
    public List<Application> getHackathonApplications()                 { return applicationRepository.findAll().stream().filter(a -> a.getHackathon() != null).toList(); }

    public Application createApplication(Application app, MultipartFile file) throws IOException {
        if (app.getApplicationDate() == null) app.setApplicationDate(LocalDate.now());
        if (app.getStatus() == null)          app.setStatus(ApplicationStatus.PENDING);

        // Resolve FK relations if IDs provided
        if (app.getStudent() != null && app.getStudent().getId() != null) {
            userRepository.findById(app.getStudent().getId()).ifPresent(u -> {
                app.setStudent(u);
                if (app.getStudentEmail() == null) app.setStudentEmail(u.getEmail());
                if (app.getStudentDepartment() == null) app.setStudentDepartment(u.getDepartment());
            });
        } else if (app.getStudent() == null && app.getStudentName() != null) {
            userRepository.findAll().stream()
                .filter(u -> u.getName().equals(app.getStudentName()))
                .findFirst().ifPresent(u -> {
                    app.setStudent(u);
                    if (app.getStudentEmail() == null) app.setStudentEmail(u.getEmail());
                    if (app.getStudentDepartment() == null) app.setStudentDepartment(u.getDepartment());
                });
        }

        if (app.getInternship() != null && app.getInternship().getId() != null) {
            internshipRepository.findById(app.getInternship().getId()).ifPresent(app::setInternship);
        }

        if (app.getHackathon() != null && app.getHackathon().getId() != null) {
            hackathonRepository.findById(app.getHackathon().getId()).ifPresent(app::setHackathon);
        }

        Application saved = applicationRepository.save(app);
        if (file != null && !file.isEmpty()) return saveFile(saved, file);
        return saved;
    }

    public Application uploadScreenshot(String id, MultipartFile file) throws IOException {
        Application app = applicationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Application not found: " + id));
        return saveFile(app, file);
    }

    public Application updateApplicationStatus(String id, ApplicationStatus status) {
        Application app = applicationRepository.findById(id)
            .orElseThrow(() -> new RuntimeException("Application not found: " + id));
        app.setStatus(status);
        return applicationRepository.save(app);
    }

    public void deleteApplication(String id) { applicationRepository.deleteById(id); }

    private Application saveFile(Application app, MultipartFile file) throws IOException {
        if (file.getSize() > MAX_SIZE) throw new IllegalArgumentException("File exceeds 10 MB limit");
        String original = file.getOriginalFilename() != null ? file.getOriginalFilename() : "file";
        String ext      = original.contains(".") ? original.substring(original.lastIndexOf('.')) : "";
        String filename = "application_" + app.getId() + "_" + UUID.randomUUID().toString().substring(0, 8) + ext;
        Files.copy(file.getInputStream(), Paths.get(UPLOAD_DIR + filename), StandardCopyOption.REPLACE_EXISTING);
        app.setScreenshotName(original);
        app.setScreenshotPath(UPLOAD_DIR + filename);
        return applicationRepository.save(app);
    }
}
