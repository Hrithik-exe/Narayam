package app.counter.auth;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/users")
@Validated
class UsersController {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;

    UsersController(JdbcTemplate jdbc, PasswordEncoder encoder) {
        this.jdbc = jdbc;
        this.encoder = encoder;
    }

    record UserDto(int id, String username, String role, boolean active) {}

    record UserRequest(
            @NotBlank @Size(max = 50) String username,
            @NotBlank @Size(min = 8, max = 100) String password,
            @NotBlank String role
    ) {}

    record UserUpdateRequest(
            String role,
            Boolean active,
            @Size(min = 8, max = 100) String password
    ) {}

    @GetMapping
    @PreAuthorize("hasRole('ADMIN')")
    List<UserDto> list() {
        return jdbc.query(
                "SELECT id, username, role, active FROM users ORDER BY id",
                (rs, rowNum) -> new UserDto(
                        rs.getInt("id"),
                        rs.getString("username"),
                        rs.getString("role"),
                        rs.getInt("active") == 1
                ));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> create(@Valid @RequestBody UserRequest req) {
        if (!req.role().equals("ADMIN") && !req.role().equals("COUNTER")) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(Map.of("code", "VALIDATION_FAILED", "fields", Map.of("role", "INVALID_ROLE")));
        }
        if (jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE username = ?", Integer.class, req.username()) > 0) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("code", "USERNAME_TAKEN"));
        }
        String hash = encoder.encode(req.password());
        jdbc.update("INSERT INTO users (username, password_hash, role, active) VALUES (?, ?, ?, 1)",
                req.username(), hash, req.role());
        Integer id = jdbc.queryForObject("SELECT last_insert_rowid()", Integer.class);
        return ResponseEntity.status(HttpStatus.CREATED).body(new UserDto(id, req.username(), req.role(), true));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> update(@PathVariable int id, @Valid @RequestBody UserUpdateRequest req) {
        var existing = jdbc.queryForList("SELECT * FROM users WHERE id = ?", id);
        if (existing.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("code", "USER_NOT_FOUND"));
        }
        var user = existing.get(0);

        if (req.role() != null) {
            if (!req.role().equals("ADMIN") && !req.role().equals("COUNTER")) {
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body(Map.of("code", "VALIDATION_FAILED", "fields", Map.of("role", "INVALID_ROLE")));
            }
            // Prevent removing last admin
            if (!req.role().equals("ADMIN") && user.get("role").equals("ADMIN")) {
                Integer adminCount = jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE role = 'ADMIN' AND active = 1", Integer.class);
                if (adminCount != null && adminCount <= 1) {
                    return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("code", "LAST_ADMIN"));
                }
            }
            jdbc.update("UPDATE users SET role = ? WHERE id = ?", req.role(), id);
        }

        if (req.active() != null) {
            if (!req.active() && user.get("role").equals("ADMIN")) {
                Integer adminCount = jdbc.queryForObject("SELECT COUNT(*) FROM users WHERE role = 'ADMIN' AND active = 1", Integer.class);
                if (adminCount != null && adminCount <= 1) {
                    return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("code", "LAST_ADMIN"));
                }
            }
            jdbc.update("UPDATE users SET active = ? WHERE id = ?", req.active() ? 1 : 0, id);
        }

        if (req.password() != null && !req.password().isBlank()) {
            String hash = encoder.encode(req.password());
            jdbc.update("UPDATE users SET password_hash = ? WHERE id = ?", hash, id);
        }

        var updated = jdbc.queryForMap("SELECT id, username, role, active FROM users WHERE id = ?", id);
        return ResponseEntity.ok(new UserDto(
                ((Number) updated.get("id")).intValue(),
                (String) updated.get("username"),
                (String) updated.get("role"),
                ((Number) updated.get("active")).intValue() == 1
        ));
    }
}