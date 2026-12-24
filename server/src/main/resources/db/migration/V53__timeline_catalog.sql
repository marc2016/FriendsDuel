CREATE TABLE timeline_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE timeline_cards (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES timeline_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE timeline_usage (
  card_id VARCHAR(16) PRIMARY KEY REFERENCES timeline_cards (id) ON DELETE CASCADE,
  last_played_at TIMESTAMPTZ NOT NULL,
  times_played INTEGER NOT NULL
);
