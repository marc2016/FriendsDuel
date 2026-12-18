CREATE TABLE word_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE word_categories (
  id VARCHAR(32) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES word_packs (id),
  position INTEGER NOT NULL,
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE word_category_usage (
  category_id VARCHAR(32) PRIMARY KEY REFERENCES word_categories (id) ON DELETE CASCADE,
  last_played_at TIMESTAMPTZ NOT NULL,
  times_played INTEGER NOT NULL
);
