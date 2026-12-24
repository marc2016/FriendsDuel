CREATE TABLE outline_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE outline_entries (
  id VARCHAR(24) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES outline_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE outline_usage (
  entry_id VARCHAR(24) PRIMARY KEY REFERENCES outline_entries (id) ON DELETE CASCADE,
  last_drawn_at TIMESTAMPTZ NOT NULL,
  times_drawn INTEGER NOT NULL
);
