package com.servify.controller;

import com.servify.dto.ServifyDtos.ComplaintDto;
import com.servify.entity.Complaint;
import com.servify.repository.ComplaintRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.concurrent.ThreadLocalRandom;

@RestController
@RequestMapping("/api/complaints")
public class ComplaintController {

    private final ComplaintRepository complaintRepo;

    public ComplaintController(ComplaintRepository complaintRepo) {
        this.complaintRepo = complaintRepo;
    }

    @GetMapping
    public List<ComplaintDto> listComplaints() {
        return complaintRepo.findAllByOrderByCreatedAtDesc()
            .stream()
            .map(ComplaintDto::from)
            .toList();
    }

    @PostMapping
    public ResponseEntity<ComplaintDto> submitComplaint(@RequestBody Map<String, String> body) {
        String subject = body.getOrDefault("subject", "").trim();
        if (subject.isEmpty()) {
            throw new IllegalArgumentException("Complaint subject is required.");
        }

        Complaint c = new Complaint();
        c.setComplaintCode("CMP-" + ThreadLocalRandom.current().nextInt(210, 999));
        c.setCustomerName(body.getOrDefault("customerName", "Customer"));
        c.setProviderName(body.getOrDefault("providerName", "Service Provider"));
        c.setSubject(subject);
        c.setStatus(Complaint.Status.OPEN);

        return ResponseEntity.status(HttpStatus.CREATED).body(ComplaintDto.from(complaintRepo.save(c)));
    }

    @PatchMapping("/{code}/resolve")
    public ComplaintDto resolveComplaint(@PathVariable String code) {
        Complaint c = complaintRepo.findByComplaintCode(code)
            .orElseThrow(() -> new IllegalArgumentException("Complaint not found: " + code));
        c.setStatus(Complaint.Status.RESOLVED);
        return ComplaintDto.from(complaintRepo.save(c));
    }
}
