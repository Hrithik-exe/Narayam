package app.counter.pooja;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/poojas")
@Validated
class PoojaController {

    private final PoojaRepository repo;
    private final JdbcTemplate jdbc;

    PoojaController(PoojaRepository repo, JdbcTemplate jdbc) {
        this.repo = repo;
        this.jdbc = jdbc;
    }

    record PoojaRequest(
            @NotBlank @Min(1) String nameMl,
            @NotBlank @Min(1) String nameEn,
            @NotNull @Min(1) Integer pricePaise,
            Boolean festival
    ) {}

    record PoojaResponse(
            int id,
            String nameMl,
            String nameEn,
            int pricePaise,
            boolean active,
            boolean festival,
            boolean needsReview,
            String createdBy,
            String createdAt
    ) {}

    @GetMapping
    List<PoojaResponse> list(@RequestParam(defaultValue = "true") boolean active) {
        return repo.findAll(active).stream().map(this::toResponse).toList();
    }

    @PostMapping
    ResponseEntity<?> create(@Valid @RequestBody PoojaRequest req, Authentication auth) {
        // Check for duplicate
        if (repo.existsByName(req.nameMl(), req.nameEn())) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("code", "NAME_EXISTS", "fields", Map.of("nameMl", "NAME_EXISTS", "nameEn", "NAME_EXISTS")));
        }
        // Counter users create with needsReview=true, admins create without
        boolean needsReview = auth.getAuthorities().stream()
                .noneMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
        int id = repo.create(req.nameMl(), req.nameEn(), req.pricePaise(), req.festival() != null && req.festival(), needsReview, auth.getName());
        PoojaResponse response = toResponse(repo.findById(id).orElseThrow());
        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> update(@PathVariable int id, @Valid @RequestBody PoojaRequest req) {
        if (repo.findById(id).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("code", "POOJA_NOT_FOUND"));
        }
        repo.update(id, req.nameMl(), req.nameEn(), req.pricePaise(), req.festival() != null && req.festival());
        return ResponseEntity.ok(toResponse(repo.findById(id).orElseThrow()));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> deactivate(@PathVariable int id) {
        if (repo.findById(id).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("code", "POOJA_NOT_FOUND"));
        }
        repo.deactivate(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/review")
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> approve(@PathVariable int id) {
        if (repo.findById(id).isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("code", "POOJA_NOT_FOUND"));
        }
        repo.approve(id);
        return ResponseEntity.ok(toResponse(repo.findById(id).orElseThrow()));
    }

    private PoojaResponse toResponse(Pooja p) {
        return new PoojaResponse(
                p.id(), p.nameMl(), p.nameEn(), p.pricePaise(), p.active(), p.festival(),
                p.needsReview(), p.createdBy(), p.createdAt() != null ? p.createdAt().toString() : null);
    }
}