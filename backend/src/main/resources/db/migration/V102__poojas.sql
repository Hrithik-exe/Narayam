-- V102: Poojas table

CREATE TABLE poojas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name_ml TEXT NOT NULL,
    name_en TEXT NOT NULL,
    price_paise INTEGER NOT NULL,
    active INTEGER NOT NULL DEFAULT 1,
    festival INTEGER NOT NULL DEFAULT 0,
    needs_review INTEGER NOT NULL DEFAULT 0,
    created_by TEXT NOT NULL,
    created_at TEXT NOT NULL
);

CREATE INDEX idx_poojas_active ON poojas(active);
CREATE INDEX idx_poojas_needs_review ON poojas(needs_review);