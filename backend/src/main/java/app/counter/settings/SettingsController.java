package app.counter.settings;

import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@Validated
class SettingsController {

    private final JdbcTemplate jdbc;

    SettingsController(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    record SettingsDto(
            @NotBlank String templeNameMl,
            @NotBlank String templeNameEn,
            @NotBlank String addressMl,
            @NotBlank String addressEn,
            @NotBlank String upiId,
            int lockMinutes,
            String printerName
    ) {}

    @GetMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    SettingsDto getSettings() {
        return new SettingsDto(
                get("templeNameMl", ""),
                get("templeNameEn", ""),
                get("addressMl", ""),
                get("addressEn", ""),
                get("upiId", ""),
                Integer.parseInt(get("lockMinutes", "15")),
                get("printerName", "")
        );
    }

    @PutMapping("/settings")
    @PreAuthorize("hasRole('ADMIN')")
    ResponseEntity<?> putSettings(@Valid @RequestBody SettingsDto dto) {
        set("templeNameMl", dto.templeNameMl());
        set("templeNameEn", dto.templeNameEn());
        set("addressMl", dto.addressMl());
        set("addressEn", dto.addressEn());
        set("upiId", dto.upiId());
        set("lockMinutes", String.valueOf(dto.lockMinutes()));
        set("printerName", dto.printerName());
        return ResponseEntity.ok(dto);
    }

    private String get(String key, String def) {
        return jdbc.queryForObject("SELECT value FROM settings WHERE key = ?", String.class, key, def);
    }

    private void set(String key, String value) {
        int updated = jdbc.update("UPDATE settings SET value = ? WHERE key = ?", value, key);
        if (updated == 0) {
            jdbc.update("INSERT INTO settings (key, value) VALUES (?, ?)", key, value);
        }
    }
}