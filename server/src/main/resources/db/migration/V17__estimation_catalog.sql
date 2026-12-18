CREATE TABLE estimation_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE estimation_questions (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES estimation_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE estimation_usage (
  question_id VARCHAR(16) PRIMARY KEY REFERENCES estimation_questions (id) ON DELETE CASCADE,
  last_asked_at TIMESTAMPTZ NOT NULL,
  times_asked INTEGER NOT NULL
);
