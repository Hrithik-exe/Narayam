package app.counter.auth;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;

@Component
class SessionLockFilter extends OncePerRequestFilter {

    private final JdbcTemplate jdbc;

    SessionLockFilter(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        String path = request.getRequestURI();
        // Skip lock check for login, setup, health, logout, unlock
        // Use startsWith to handle potential trailing slashes or context path variations
        if (path.startsWith("/api/auth/login") || path.startsWith("/api/auth/logout") ||
            path.startsWith("/api/auth/unlock") || path.startsWith("/api/setup") ||
            path.startsWith("/api/health")) {
            filterChain.doFilter(request, response);
            return;
        }

        HttpSession session = request.getSession(false);
        if (session != null) {
            Long lastActivity = (Long) session.getAttribute("lastActivity");
            Integer lockMinutes = (Integer) session.getAttribute("lockMinutes");
            if (lastActivity != null && lockMinutes != null && lockMinutes > 0) {
                long elapsedMinutes = (Instant.now().toEpochMilli() - lastActivity) / 60000;
                if (elapsedMinutes >= lockMinutes) {
                    // Session locked - invalidate and return 401
                    session.invalidate();
                    response.setStatus(401);
                    response.setContentType("application/json");
                    response.getWriter().write("{\"code\":\"SESSION_LOCKED\"}");
                    return;
                }
            }
            // Update last activity
            session.setAttribute("lastActivity", Instant.now().toEpochMilli());
        }

        filterChain.doFilter(request, response);
    }
}