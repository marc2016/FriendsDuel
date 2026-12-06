CREATE TABLE accounts (
  id UUID PRIMARY KEY,
  username VARCHAR(20) NOT NULL,
  nickname VARCHAR(20) NOT NULL,
  avatar JSONB,
  password_hash VARCHAR(100) NOT NULL,
  registered_at TIMESTAMPTZ NOT NULL
);

CREATE UNIQUE INDEX accounts_username_in_any_spelling ON accounts (lower(username));

CREATE TABLE account_sessions (
  sign_in_key_hash VARCHAR(64) PRIMARY KEY,
  account_id UUID NOT NULL REFERENCES accounts (id) ON DELETE CASCADE
);

CREATE INDEX account_sessions_of_account ON account_sessions (account_id);
