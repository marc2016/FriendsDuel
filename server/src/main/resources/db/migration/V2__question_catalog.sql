CREATE TABLE categories (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE questions (
  id VARCHAR(16) PRIMARY KEY,
  category VARCHAR(32) NOT NULL REFERENCES categories (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE question_usage (
  question_id VARCHAR(16) PRIMARY KEY REFERENCES questions (id) ON DELETE CASCADE,
  last_asked_at TIMESTAMPTZ NOT NULL,
  times_asked INTEGER NOT NULL
);
