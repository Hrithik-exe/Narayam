package app.counter.receipt;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;

import app.counter.pooja.PoojaRepository;

@RestController
@RequestMapping("/api/receipts")
@Validated
class ReceiptController {

    private final ReceiptRepository repo;
    private final PoojaRepository poojaRepo;
    private final JdbcTemplate jdbc;

    ReceiptController(ReceiptRepository repo, PoojaRepository poojaRepo, JdbcTemplate jdbc) {
        this.repo = repo;
        this.poojaRepo = poojaRepo;
        this.jdbc = jdbc;
    }

    record ReceiptItemRequest(
            Integer poojaId,
            @NotBlank @Size(max = 100) String devoteeName,
            @NotNull @Min(1) @Min(27) Integer nakshathra,
            @NotNull @Pattern(regexp = "\\d{4}-\\d{2}-\\d{2}") String poojaDate,
            Integer amountPaise
    ) {}

    record ReceiptRequest(
            @NotBlank @Size(max = 64) String clientRequestId,
            @NotBlank @Pattern(regexp = "POOJA|DONATION") String type,
            @NotBlank @Pattern(regexp = "CASH|UPI") String payment,
            @Size(max = 20) String phone,
            @NotNull @Size(min = 1) List<ReceiptItemRequest> items
    ) {}

    record ReceiptItemResponse(
            int id,
            Integer poojaId,
            String nameMl,
            String nameEn,
            int pricePaise,
            String devoteeName,
            int nakshathra,
            String poojaDate
    ) {}

    record ReceiptResponse(
            int id,
            String type,
            int number,
            String createdAt,
            String createdBy,
            String payment,
            int totalPaise,
            String phone,
            String status,
            String cancelReason,
            String cancelledBy,
            String cancelledAt,
            List<ReceiptItemResponse> items
    ) {}

    record SearchResponse(
            List<ReceiptResponse> items,
            int total
    ) {}

    @PostMapping
    @Transactional
    ResponseEntity<?> create(@Valid @RequestBody ReceiptRequest req, Authentication auth) {
        // Idempotency: check clientRequestId
        var existing = repo.findByClientRequestId(req.clientRequestId());
        if (existing != null) {
            return ResponseEntity.ok(toResponse(existing));
        }

        // Validate items and calculate total
        int totalPaise = 0;
        var items = new java.util.ArrayList<ReceiptItem>();
        int nakshathraCount = 0;

        for (ReceiptItemRequest itemReq : req.items()) {
            if (itemReq.nakshathra() < 1 || itemReq.nakshathra() > 27) {
                return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                        .body(Map.of("code", "NAKSHATHRA_INVALID", "fields", Map.of("nakshathra", "NAKSHATHRA_INVALID")));
            }
            LocalDate poojaDate = LocalDate.parse(itemReq.poojaDate());
            String nameMl, nameEn;
            int pricePaise;
            Integer poojaId = null;

            if (req.type().equals("POOJA")) {
                if (itemReq.poojaId() == null) {
                    return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                            .body(Map.of("code", "POOJA_ID_REQUIRED"));
                }
                var poojaOpt = poojaRepo.findById(itemReq.poojaId());
                if (poojaOpt.isEmpty() || !poojaOpt.get().active()) {
                    return ResponseEntity.status(HttpStatus.NOT_FOUND)
                            .body(Map.of("code", "POOJA_NOT_FOUND"));
                }
                // Allow if active, regardless of needsReview
                if (!poojaOpt.get().active()) {
                    return ResponseEntity.status(HttpStatus.CONFLICT)
                            .body(Map.of("code", "POOJA_INACTIVE"));
                }
                poojaId = itemReq.poojaId();
                nameMl = poojaOpt.get().nameMl();
                nameEn = poojaOpt.get().nameEn();
                pricePaise = poojaOpt.get().pricePaise();
            } else { // DONATION
                if (itemReq.amountPaise() == null || itemReq.amountPaise() <= 0) {
                    return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                            .body(Map.of("code", "AMOUNT_INVALID", "fields", Map.of("amountPaise", "AMOUNT_INVALID")));
                }
                nameMl = "തര്‍പ്പണ";
                nameEn = "Donation";
                pricePaise = itemReq.amountPaise();
            }

            totalPaise += pricePaise;
            items.add(new ReceiptItem(
                    0, 0, poojaId, nameMl, nameEn, pricePaise,
                    itemReq.devoteeName(), itemReq.nakshathra(), poojaDate.atStartOfDay().atZone(java.time.ZoneOffset.of("+05:30")).toInstant()
            ));
            nakshathraCount++;
        }

        if (items.isEmpty()) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(Map.of("code", "ITEMS_EMPTY"));
        }

        // Get next number in series
        int number = repo.getNextNumber(req.type());

        // Create receipt
        Receipt receipt = new Receipt(
                0, req.type(), number, Instant.now(), auth.getName(),
                req.payment(), totalPaise, req.phone(), "ACTIVE",
                null, null, null, items
        );
        Receipt created = repo.create(receipt);

        return ResponseEntity.status(HttpStatus.CREATED).body(toResponse(created));
    }

    @GetMapping
    SearchResponse search(
            @RequestParam(required = false) String from,
            @RequestParam(required = false) String to,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "50") int size
    ) {
        var receipts = repo.search(from, to, q, type, status, page, size);
        int total = repo.countSearch(from, to, q, type, status);
        var items = receipts.stream().map(this::toResponse).toList();
        return new SearchResponse(items, total);
    }

    @GetMapping("/{id}")
    ResponseEntity<?> get(@PathVariable int id) {
        var opt = repo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("code", "RECEIPT_NOT_FOUND"));
        }
        return ResponseEntity.ok(toResponse(opt.get()));
    }

    @PostMapping("/{id}/cancel")
    ResponseEntity<?> cancel(@PathVariable int id, @RequestBody Map<String, String> body, Authentication auth) {
        String reason = body.get("reason");
        if (reason == null || reason.isBlank()) {
            return ResponseEntity.status(HttpStatus.UNPROCESSABLE_ENTITY)
                    .body(Map.of("code", "REASON_REQUIRED"));
        }
        var opt = repo.findById(id);
        if (opt.isEmpty()) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of("code", "RECEIPT_NOT_FOUND"));
        }
        Receipt r = opt.get();
        if ("CANCELLED".equals(r.status())) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of("code", "RECEIPT_ALREADY_CANCELLED"));
        }
        repo.cancel(id, reason, auth.getName());
        return ResponseEntity.ok(toResponse(repo.findById(id).orElseThrow()));
    }

    private ReceiptResponse toResponse(Receipt r) {
        var items = r.items().stream().map(i -> new ReceiptItemResponse(
                i.id(), i.poojaId(), i.nameMl(), i.nameEn(), i.pricePaise(),
                i.devoteeName(), i.nakshathra(), i.poojaDate() != null ? i.poojaDate().toString().substring(0, 10) : null
        )).toList();
        return new ReceiptResponse(
                r.id(), r.type(), r.number(), r.createdAt() != null ? r.createdAt().toString() : null,
                r.createdBy(), r.payment(), r.totalPaise(), r.phone(), r.status(),
                r.cancelReason(), r.cancelledBy(), r.cancelledAt() != null ? r.cancelledAt().toString() : null,
                items
        );
    }
}