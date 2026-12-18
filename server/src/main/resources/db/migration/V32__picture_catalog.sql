CREATE TABLE picture_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE pictures (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES picture_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE picture_usage (
  picture_id VARCHAR(16) PRIMARY KEY REFERENCES pictures (id) ON DELETE CASCADE,
  last_shown_at TIMESTAMPTZ NOT NULL,
  times_shown INTEGER NOT NULL
);
