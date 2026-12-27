CREATE TABLE quiz_topics (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE quiz_questions (
  id VARCHAR(32) PRIMARY KEY,
  topic VARCHAR(32) NOT NULL REFERENCES quiz_topics (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE quiz_usage (
  question_id VARCHAR(32) PRIMARY KEY REFERENCES quiz_questions (id) ON DELETE CASCADE,
  last_asked_at TIMESTAMPTZ NOT NULL,
  times_asked INTEGER NOT NULL
);
