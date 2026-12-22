package app.counter.pooja;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
public class PoojaRepository {

    private final JdbcTemplate jdbc;

    PoojaRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final RowMapper<Pooja> MAPPER = (ResultSet rs, int rowNum) -> new Pooja(
            rs.getInt("id"),
            rs.getString("name_ml"),
            rs.getString("name_en"),
            rs.getInt("price_paise"),
            rs.getInt("active") == 1,
            rs.getInt("festival") == 1,
            rs.getInt("needs_review") == 1,
            rs.getString("created_by"),
            rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toInstant() : null
    );

    List<Pooja> findAll(boolean activeOnly) {
        String sql = activeOnly
                ? "SELECT * FROM poojas WHERE active = 1 ORDER BY name_ml"
                : "SELECT * FROM poojas ORDER BY name_ml";
        return jdbc.query(sql, MAPPER);
    }

    public Optional<Pooja> findById(int id) {
        return jdbc.query("SELECT * FROM poojas WHERE id = ?", MAPPER, id).stream().findFirst();
    }

    int create(String nameMl, String nameEn, int pricePaise, boolean festival, boolean needsReview, String createdBy) {
        jdbc.update(
                "INSERT INTO poojas (name_ml, name_en, price_paise, active, festival, needs_review, created_by, created_at) VALUES (?, ?, ?, 1, ?, ?, ?, ?)",
                nameMl, nameEn, pricePaise, festival ? 1 : 0, needsReview ? 1 : 0, createdBy, Instant.now());
        Integer id = jdbc.queryForObject("SELECT last_insert_rowid()", Integer.class);
        return id != null ? id : -1;
    }

    void update(int id, String nameMl, String nameEn, int pricePaise, boolean festival) {
        jdbc.update(
                "UPDATE poojas SET name_ml = ?, name_en = ?, price_paise = ?, festival = ? WHERE id = ?",
                nameMl, nameEn, pricePaise, festival ? 1 : 0, id);
    }

    void deactivate(int id) {
        jdbc.update("UPDATE poojas SET active = 0 WHERE id = ?", id);
    }

    void approve(int id) {
        jdbc.update("UPDATE poojas SET needs_review = 0 WHERE id = ?", id);
    }

    boolean existsByName(String nameMl, String nameEn) {
        Integer count = jdbc.queryForObject(
                "SELECT COUNT(*) FROM poojas WHERE (name_ml = ? OR name_en = ?) AND active = 1",
                Integer.class, nameMl, nameEn);
        return count != null && count > 0;
    }
}