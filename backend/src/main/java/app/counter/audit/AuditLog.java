package app.counter.audit;

import jakarta.servlet.http.HttpServletRequest;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.context.request.RequestContextHolder;
import org.springframework.web.context.request.ServletRequestAttributes;

import java.time.Instant;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;

@Aspect
@Component
class AuditLog {

    private final JdbcTemplate jdbc;

    AuditLog(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Pointcut("@annotation(org.springframework.web.bind.annotation.PostMapping) || " +
              "@annotation(org.springframework.web.bind.annotation.PutMapping) || " +
              "@annotation(org.springframework.web.bind.annotation.DeleteMapping) || " +
              "@annotation(org.springframework.web.bind.annotation.PatchMapping)")
    public void mutatingEndpoint() {}

    @AfterReturning(pointcut = "mutatingEndpoint()", returning = "result")
    public void log(JoinPoint joinPoint, Object result) {
        // Only log for /api endpoints (not health, setup, auth)
        ServletRequestAttributes attrs = (ServletRequestAttributes) RequestContextHolder.getRequestAttributes();
        if (attrs == null) return;

        HttpServletRequest request = attrs.getRequest();
        String path = request.getRequestURI();
        if (!path.startsWith("/api/") || path.startsWith("/api/health") || path.startsWith("/api/setup") ||
            path.startsWith("/api/auth/")) {
            return;
        }

        String method = request.getMethod();
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        Integer userId = null;
        String username = "anonymous";
        if (auth != null && auth.isAuthenticated() && auth.getPrincipal() instanceof org.springframework.security.core.userdetails.UserDetails) {
            username = auth.getName();
            var row = jdbc.queryForList("SELECT id FROM users WHERE username = ?", username);
            if (!row.isEmpty()) {
                userId = ((Number) row.get(0).get("id")).intValue();
            }
        }

        // Extract entity and entity_id from path
        String entity = "";
        Integer entityId = null;
        String[] parts = path.split("/");
        if (parts.length >= 3) {
            entity = parts[2]; // /api/{entity}/...
            if (parts.length >= 4) {
                try {
                    entityId = Integer.parseInt(parts[3]);
                } catch (NumberFormatException ignored) {}
            }
        }

        String action = switch (method) {
            case "POST" -> "CREATE";
            case "PUT", "PATCH" -> "UPDATE";
            case "DELETE" -> "DELETE";
            default -> method;
        };

        String detail = result != null ? result.toString() : "";

        jdbc.update(
                "INSERT INTO audit_log (at, user_id, action, entity, entity_id, detail) VALUES (?, ?, ?, ?, ?, ?)",
                DateTimeFormatter.ISO_INSTANT.withZone(ZoneOffset.UTC).format(Instant.now()),
                userId, action, entity, entityId, detail);
    }
}