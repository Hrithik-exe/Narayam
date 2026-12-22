package app.counter.pooja;

import java.time.Instant;

public record Pooja(
        Integer id,
        String nameMl,
        String nameEn,
        int pricePaise,
        boolean active,
        boolean festival,
        boolean needsReview,
        String createdBy,
        Instant createdAt
) {}