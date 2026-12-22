-- V103: Receipts, receipt_items, number_series

CREATE TABLE number_series (
    type TEXT PRIMARY KEY CHECK (type IN ('POOJA','DONATION')),
    next_number INTEGER NOT NULL DEFAULT 1
);

CREATE TABLE receipts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL CHECK (type IN ('POOJA','DONATION')),
    number INTEGER NOT NULL,
    created_at TEXT NOT NULL,
    created_by TEXT NOT NULL,
    payment TEXT NOT NULL CHECK (payment IN ('CASH','UPI')),
    total_paise INTEGER NOT NULL,
    phone TEXT,
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK (status IN ('ACTIVE','CANCELLED')),
    cancel_reason TEXT,
    cancelled_by TEXT,
    cancelled_at TEXT,
    client_request_id TEXT UNIQUE
);

CREATE UNIQUE INDEX idx_receipts_type_number ON receipts(type, number);
CREATE INDEX idx_receipts_created_at ON receipts(created_at);
CREATE INDEX idx_receipts_status ON receipts(status);
CREATE INDEX idx_receipts_client_request_id ON receipts(client_request_id);

CREATE TABLE receipt_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    receipt_id INTEGER NOT NULL,
    pooja_id INTEGER,
    name_ml TEXT NOT NULL,
    name_en TEXT NOT NULL,
    price_paise INTEGER NOT NULL,
    devotee_name TEXT NOT NULL,
    nakshathra INTEGER NOT NULL CHECK (nakshathra BETWEEN 1 AND 27),
    pooja_date TEXT NOT NULL,
    FOREIGN KEY (receipt_id) REFERENCES receipts(id) ON DELETE CASCADE,
    FOREIGN KEY (pooja_id) REFERENCES poojas(id)
);

CREATE INDEX idx_receipt_items_receipt ON receipt_items(receipt_id);
CREATE INDEX idx_receipt_items_pooja_date ON receipt_items(pooja_date);