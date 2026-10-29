-- Run independently against staging and production D1 databases.
CREATE TABLE IF NOT EXISTS enquiries (
 id TEXT PRIMARY KEY, reference TEXT NOT NULL UNIQUE,
 name TEXT NOT NULL, email TEXT NOT NULL, phone TEXT NOT NULL DEFAULT '',
 service TEXT NOT NULL, message TEXT NOT NULL, consent_at TEXT NOT NULL,
 environment TEXT NOT NULL, created_at TEXT NOT NULL DEFAULT (datetime('now')),
 status TEXT NOT NULL DEFAULT 'new'
);
CREATE INDEX IF NOT EXISTS idx_enquiries_created_at ON enquiries(created_at);
CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status);
CREATE TABLE IF NOT EXISTS request_limits (
 ip_hash TEXT NOT NULL, hour_bucket INTEGER NOT NULL, count INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(ip_hash,hour_bucket)
);
