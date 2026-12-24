CREATE TABLE whisper_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE whisper_sentences (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES whisper_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  sentence TEXT NOT NULL
);

CREATE TABLE whisper_usage (
  sentence_id VARCHAR(16) PRIMARY KEY REFERENCES whisper_sentences (id) ON DELETE CASCADE,
  last_offered_at TIMESTAMPTZ NOT NULL,
  times_offered INTEGER NOT NULL
);
