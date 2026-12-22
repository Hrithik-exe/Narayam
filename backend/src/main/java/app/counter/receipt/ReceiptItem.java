package app.counter.receipt;

import java.time.Instant;

public record ReceiptItem(
        int id,
        int receiptId,
        Integer poojaId,
        String nameMl,
        String nameEn,
        int pricePaise,
        String devoteeName,
        int nakshathra,
        Instant poojaDate
) {}