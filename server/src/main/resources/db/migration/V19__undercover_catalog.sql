CREATE TABLE undercover_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE undercover_pairs (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES undercover_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE undercover_usage (
  pair_id VARCHAR(16) PRIMARY KEY REFERENCES undercover_pairs (id) ON DELETE CASCADE,
  last_asked_at TIMESTAMPTZ NOT NULL,
  times_asked INTEGER NOT NULL
);
