CREATE TABLE whoami_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE whoami_terms (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES whoami_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE whoami_usage (
  term_id VARCHAR(16) PRIMARY KEY REFERENCES whoami_terms (id) ON DELETE CASCADE,
  last_played_at TIMESTAMPTZ NOT NULL,
  times_played INTEGER NOT NULL
);
