package app.counter.audit;

import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/audit")
@PreAuthorize("hasRole('ADMIN')")
class AuditController {

    private final JdbcTemplate jdbc;

    AuditController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    record AuditEntry(
            int id,
            String at,
            String username,
            String action,
            String entity,
            Integer entityId,
            String detail
    ) {}

    @GetMapping
    ResponseEntity<?> list(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        StringBuilder sql = new StringBuilder("SELECT a.id, a.at, u.username, a.action, a.entity, a.entity_id, a.detail ");
        sql.append("FROM audit_log a LEFT JOIN users u ON a.user_id = u.id ");
        sql.append("WHERE 1=1 ");
        if (from != null) sql.append("AND a.at >= ? ");
        if (to != null) sql.append("AND a.at <= ? ");
        sql.append("ORDER BY a.at DESC LIMIT ? OFFSET ? ");

        var params = new java.util.ArrayList<Object>();
        if (from != null) params.add(from);
        if (to != null) params.add(to);
        params.add(size);
        params.add(page * size);

        List<AuditEntry> items = jdbc.query(sql.toString(),
                (rs, rowNum) -> new AuditEntry(
                        rs.getInt("id"),
                        rs.getString("at"),
                        rs.getString("username"),
                        rs.getString("action"),
                        rs.getString("entity"),
                        rs.getObject("entity_id") != null ? rs.getInt("entity_id") : null,
                        rs.getString("detail")
                ), params.toArray());

        Integer total = jdbc.queryForObject("SELECT COUNT(*) FROM audit_log", Integer.class);
        return ResponseEntity.ok(Map.of("items", items, "total", total != null ? total : 0));
    }
}