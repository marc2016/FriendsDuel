CREATE TABLE drawing_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE drawing_terms (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES drawing_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  difficulty VARCHAR(8) NOT NULL,
  content JSONB NOT NULL
);

CREATE TABLE drawing_usage (
  term_id VARCHAR(16) PRIMARY KEY REFERENCES drawing_terms (id) ON DELETE CASCADE,
  last_drawn_at TIMESTAMPTZ NOT NULL,
  times_drawn INTEGER NOT NULL
);
