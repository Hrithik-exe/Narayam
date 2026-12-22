package app.counter.auth;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api")
@Validated
class AuthController {

    private final JdbcTemplate jdbc;
    private final PasswordEncoder encoder;
    private final AuthenticationManager authManager;

    AuthController(JdbcTemplate jdbc, PasswordEncoder encoder, AuthenticationManager authManager) {
        this.jdbc = jdbc;
        this.encoder = encoder;
        this.authManager = authManager;
    }

    record SetupRequest(@NotBlank @Size(max = 50) String username,
                        @NotBlank @Size(min = 8, max = 100) String password) {}

    record LoginRequest(@NotBlank String username, @NotBlank String password) {}

    record UnlockRequest(@NotBlank String password) {}

    record MeResponse(String username, String role, int lockMinutes) {}

    @GetMapping("/setup")
    Map<String, Boolean> setupNeeded() {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM users", Integer.class);
        return Map.of("needed", count == null || count == 0);
    }

    @PostMapping("/setup")
    ResponseEntity<?> setup(@Valid @RequestBody SetupRequest req, HttpServletResponse response) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM users", Integer.class);
        if (count != null && count > 0) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("code", "SETUP_ALREADY_DONE"));
        }
        String hash = encoder.encode(req.password());
        jdbc.update("INSERT INTO users (username, password_hash, role, active) VALUES (?, ?, 'ADMIN', 1)",
                req.username(), hash);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(Map.of("username", req.username(), "role", "ADMIN"));
    }

    @PostMapping("/auth/login")
    ResponseEntity<?> login(@Valid @RequestBody LoginRequest req, HttpServletRequest request, HttpServletResponse response) {
        try {
            Authentication auth = authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(req.username(), req.password()));
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            SecurityContextHolder.setContext(context);

            HttpSession session = request.getSession(true);
            session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
            session.setAttribute("lastActivity", Instant.now().toEpochMilli());

            // Get lock minutes from settings
            Integer lockMinutes = jdbc.queryForObject(
                    "SELECT CAST(value AS INTEGER) FROM settings WHERE key = 'lockMinutes'", Integer.class);
            session.setAttribute("lockMinutes", lockMinutes != null ? lockMinutes : 15);

            var row = jdbc.queryForMap("SELECT username, role FROM users WHERE username = ?", req.username());
            return ResponseEntity.ok(Map.of("username", row.get("username"), "role", row.get("role")));
        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("code", "INVALID_CREDENTIALS"));
        } catch (org.springframework.security.authentication.DisabledException e) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN).body(Map.of("code", "ACCOUNT_INACTIVE"));
        }
    }

    @PostMapping("/auth/logout")
    ResponseEntity<Void> logout(HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session != null) {
            session.invalidate();
        }
        SecurityContextHolder.clearContext();
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/auth/me")
    MeResponse me(Authentication auth, HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        Integer lockMinutes = 15;
        if (session != null) {
            Object lm = session.getAttribute("lockMinutes");
            if (lm instanceof Integer) lockMinutes = (Integer) lm;
        }
        return new MeResponse(auth.getName(), auth.getAuthorities().iterator().next().getAuthority().replace("ROLE_", ""), lockMinutes);
    }

    @PostMapping("/auth/unlock")
    ResponseEntity<?> unlock(@Valid @RequestBody UnlockRequest req, HttpServletRequest request) {
        HttpSession session = request.getSession(false);
        if (session == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("code", "NOT_LOGGED_IN"));
        }
        String username = (String) session.getAttribute("SPRING_SECURITY_LAST_USERNAME");
        if (username == null) {
            // Try to get from security context
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated()) {
                username = auth.getName();
            }
        }
        if (username == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("code", "NOT_LOGGED_IN"));
        }

        try {
            Authentication auth = authManager.authenticate(
                    new UsernamePasswordAuthenticationToken(username, req.password()));
            SecurityContext context = SecurityContextHolder.createEmptyContext();
            context.setAuthentication(auth);
            SecurityContextHolder.setContext(context);
            session.setAttribute(HttpSessionSecurityContextRepository.SPRING_SECURITY_CONTEXT_KEY, context);
            session.setAttribute("lastActivity", Instant.now().toEpochMilli());
            return ResponseEntity.noContent().build();
        } catch (org.springframework.security.authentication.BadCredentialsException e) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("code", "INVALID_CREDENTIALS"));
        }
    }
}