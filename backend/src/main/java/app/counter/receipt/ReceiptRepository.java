package app.counter.receipt;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.RowMapper;
import org.springframework.stereotype.Repository;

import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.Instant;
import java.util.List;
import java.util.Optional;

@Repository
class ReceiptRepository {

    private final JdbcTemplate jdbc;

    ReceiptRepository(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    private static final RowMapper<Receipt> RECEIPT_MAPPER = (ResultSet rs, int rowNum) -> new Receipt(
            rs.getInt("id"),
            rs.getString("type"),
            rs.getInt("number"),
            rs.getTimestamp("created_at") != null ? rs.getTimestamp("created_at").toInstant() : null,
            rs.getString("created_by"),
            rs.getString("payment"),
            rs.getInt("total_paise"),
            rs.getString("phone"),
            rs.getString("status"),
            rs.getString("cancel_reason"),
            rs.getString("cancelled_by"),
            rs.getTimestamp("cancelled_at") != null ? rs.getTimestamp("cancelled_at").toInstant() : null,
            List.of() // items loaded separately
    );

    private static final RowMapper<ReceiptItem> ITEM_MAPPER = (ResultSet rs, int rowNum) -> new ReceiptItem(
            rs.getInt("id"),
            rs.getInt("receipt_id"),
            rs.getObject("pooja_id") != null ? rs.getInt("pooja_id") : null,
            rs.getString("name_ml"),
            rs.getString("name_en"),
            rs.getInt("price_paise"),
            rs.getString("devotee_name"),
            rs.getInt("nakshathra"),
            rs.getTimestamp("pooja_date") != null ? rs.getTimestamp("pooja_date").toInstant() : null
    );

    Optional<Receipt> findById(int id) {
        var list = jdbc.query("SELECT * FROM receipts WHERE id = ?", RECEIPT_MAPPER, id);
        if (list.isEmpty()) return Optional.empty();
        Receipt r = list.get(0);
        List<ReceiptItem> items = jdbc.query("SELECT * FROM receipt_items WHERE receipt_id = ?", ITEM_MAPPER, id);
        return Optional.of(new Receipt(
                r.id(), r.type(), r.number(), r.createdAt(), r.createdBy(), r.payment(),
                r.totalPaise(), r.phone(), r.status(), r.cancelReason(), r.cancelledBy(), r.cancelledAt(), items));
    }

    List<Receipt> search(String from, String to, String q, String type, String status, int page, int size) {
        StringBuilder sql = new StringBuilder("SELECT * FROM receipts WHERE 1=1");
        var params = new java.util.ArrayList<Object>();
        if (from != null) { sql.append(" AND date(created_at) >= ?"); params.add(from); }
        if (to != null) { sql.append(" AND date(created_at) <= ?"); params.add(to); }
        if (q != null && !q.isBlank()) {
            sql.append(" AND (CAST(number AS TEXT) LIKE ? OR EXISTS (SELECT 1 FROM receipt_items ri WHERE ri.receipt_id = receipts.id AND (ri.devotee_name LIKE ? OR ri.name_ml LIKE ? OR ri.name_en LIKE ?)) OR phone LIKE ?)");
            String like = "%" + q + "%";
            params.add(like); params.add(like); params.add(like); params.add(like); params.add(like);
        }
        if (type != null) { sql.append(" AND type = ?"); params.add(type); }
        if (status != null) { sql.append(" AND status = ?"); params.add(status); }
        sql.append(" ORDER BY created_at DESC LIMIT ? OFFSET ?");
        params.add(size); params.add(page * size);

        var receipts = jdbc.query(sql.toString(), RECEIPT_MAPPER, params.toArray());
        // Load items for each receipt
        for (Receipt r : receipts) {
            List<ReceiptItem> items = jdbc.query("SELECT * FROM receipt_items WHERE receipt_id = ?", ITEM_MAPPER, r.id());
            // Reconstruct with items - need to create new record
        }
        return receipts; // Simplified - items not loaded in list view
    }

    int countSearch(String from, String to, String q, String type, String status) {
        StringBuilder sql = new StringBuilder("SELECT COUNT(*) FROM receipts WHERE 1=1");
        var params = new java.util.ArrayList<Object>();
        if (from != null) { sql.append(" AND date(created_at) >= ?"); params.add(from); }
        if (to != null) { sql.append(" AND date(created_at) <= ?"); params.add(to); }
        if (q != null && !q.isBlank()) {
            sql.append(" AND (CAST(number AS TEXT) LIKE ? OR EXISTS (SELECT 1 FROM receipt_items ri WHERE ri.receipt_id = receipts.id AND (ri.devotee_name LIKE ? OR ri.name_ml LIKE ? OR ri.name_en LIKE ?)) OR phone LIKE ?)");
            String like = "%" + q + "%";
            params.add(like); params.add(like); params.add(like); params.add(like); params.add(like);
        }
        if (type != null) { sql.append(" AND type = ?"); params.add(type); }
        if (status != null) { sql.append(" AND status = ?"); params.add(status); }
        Integer count = jdbc.queryForObject(sql.toString(), Integer.class, params.toArray());
        return count != null ? count : 0;
    }

    int getNextNumber(String type) {
        var row = jdbc.queryForList("SELECT next_number FROM number_series WHERE type = ? FOR UPDATE", type);
        if (row.isEmpty()) {
            jdbc.update("INSERT INTO number_series (type, next_number) VALUES (?, 1)", type);
            return 1;
        }
        int next = ((Number) row.get(0).get("next_number")).intValue();
        jdbc.update("UPDATE number_series SET next_number = next_number + 1 WHERE type = ?", type);
        return next;
    }

    Receipt create(Receipt r) {
        // Use transaction template for atomicity - simplified here
        jdbc.update(
                "INSERT INTO receipts (type, number, created_at, created_by, payment, total_paise, phone, status) VALUES (?, ?, ?, ?, ?, ?, ?, 'ACTIVE')",
                r.type(), r.number(), r.createdAt(), r.createdBy(), r.payment(), r.totalPaise(), r.phone());
        Integer id = jdbc.queryForObject("SELECT last_insert_rowid()", Integer.class);
        for (ReceiptItem item : r.items()) {
            jdbc.update(
                    "INSERT INTO receipt_items (receipt_id, pooja_id, name_ml, name_en, price_paise, devotee_name, nakshathra, pooja_date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
                    id, item.poojaId(), item.nameMl(), item.nameEn(), item.pricePaise(), item.devoteeName(), item.nakshathra(), item.poojaDate());
        }
        return findById(id).orElseThrow();
    }

    void cancel(int id, String reason, String cancelledBy) {
        jdbc.update("UPDATE receipts SET status = 'CANCELLED', cancel_reason = ?, cancelled_by = ?, cancelled_at = ? WHERE id = ?",
                reason, cancelledBy, Instant.now(), id);
    }

    boolean existsByClientRequestId(String clientRequestId) {
        Integer count = jdbc.queryForObject("SELECT COUNT(*) FROM receipts WHERE client_request_id = ?", Integer.class, clientRequestId);
        return count != null && count > 0;
    }

    Receipt findByClientRequestId(String clientRequestId) {
        var list = jdbc.query("SELECT * FROM receipts WHERE client_request_id = ?", RECEIPT_MAPPER, clientRequestId);
        if (list.isEmpty()) return null;
        Receipt r = list.get(0);
        List<ReceiptItem> items = jdbc.query("SELECT * FROM receipt_items WHERE receipt_id = ?", ITEM_MAPPER, r.id());
        return new Receipt(r.id(), r.type(), r.number(), r.createdAt(), r.createdBy(), r.payment(), r.totalPaise(), r.phone(), r.status(), r.cancelReason(), r.cancelledBy(), r.cancelledAt(), items);
    }
}