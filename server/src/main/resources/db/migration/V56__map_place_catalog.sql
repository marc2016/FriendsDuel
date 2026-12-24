CREATE TABLE map_place_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE map_places (
  id VARCHAR(32) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES map_place_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE map_place_usage (
  place_id VARCHAR(32) PRIMARY KEY REFERENCES map_places (id) ON DELETE CASCADE,
  last_asked_at TIMESTAMPTZ NOT NULL,
  times_asked INTEGER NOT NULL
);
