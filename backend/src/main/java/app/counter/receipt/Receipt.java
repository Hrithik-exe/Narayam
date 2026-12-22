package app.counter.receipt;

import java.time.Instant;
import java.util.List;

public record Receipt(
        int id,
        String type,
        int number,
        Instant createdAt,
        String createdBy,
        String payment,
        int totalPaise,
        String phone,
        String status,
        String cancelReason,
        String cancelledBy,
        Instant cancelledAt,
        List<ReceiptItem> items
) {}