-- categories, events and site (texts, seller, shipping...) as JSON, one row each
CREATE TABLE content (key TEXT PRIMARY KEY, value TEXT NOT NULL);

-- the panel has its own sessions; members' sessions never open it
CREATE TABLE admin_sessions (
  token_hash TEXT PRIMARY KEY,
  email TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

-- which cached pages are out of date (kept by the OpenNext adapter; this is its own schema)
CREATE TABLE IF NOT EXISTS revalidations (
  tag TEXT NOT NULL,
  revalidatedAt INTEGER NOT NULL,
  stale INTEGER,
  expire INTEGER default NULL,
  UNIQUE(tag) ON CONFLICT REPLACE
);
