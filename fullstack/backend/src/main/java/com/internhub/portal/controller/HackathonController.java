package com.internhub.portal.controller;

import com.internhub.portal.entity.Hackathon;
import com.internhub.portal.service.HackathonService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/hackathons")
@CrossOrigin(origins = "*")
public class HackathonController {

    private final HackathonService hackathonService;

    public HackathonController(HackathonService hackathonService) {
        this.hackathonService = hackathonService;
    }

    @GetMapping
    public ResponseEntity<List<Hackathon>> getAll() {
        return ResponseEntity.ok(hackathonService.getAllHackathons());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Hackathon> getById(@PathVariable String id) {
        return hackathonService.getHackathonById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/posted-by/{postedBy}")
    public ResponseEntity<List<Hackathon>> getByPostedBy(@PathVariable String postedBy) {
        return ResponseEntity.ok(hackathonService.getHackathonsByPostedBy(postedBy));
    }

    @GetMapping("/year/{year}")
    public ResponseEntity<List<Hackathon>> getByYear(@PathVariable String year) {
        return ResponseEntity.ok(hackathonService.getHackathonsByYear(year));
    }

    @GetMapping("/search")
    public ResponseEntity<List<Hackathon>> search(@RequestParam String query) {
        return ResponseEntity.ok(hackathonService.searchHackathons(query));
    }

    @PostMapping
    public ResponseEntity<Hackathon> create(@RequestBody Hackathon hackathon) {
        return ResponseEntity.status(HttpStatus.CREATED)
            .body(hackathonService.createHackathon(hackathon));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Hackathon> update(@PathVariable String id, @RequestBody Hackathon hackathon) {
        try {
            return ResponseEntity.ok(hackathonService.updateHackathon(id, hackathon));
        } catch (RuntimeException e) {
            return ResponseEntity.notFound().build();
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        hackathonService.deleteHackathon(id);
        return ResponseEntity.noContent().build();
    }
}
