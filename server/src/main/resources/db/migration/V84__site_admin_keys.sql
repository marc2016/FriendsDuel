-- The devices that stay signed in to the admin area. An entry without an account belongs to someone
-- who signed in with the secret.
CREATE TABLE site_admin_keys (
  key_hash VARCHAR(64) PRIMARY KEY,
  account_id UUID REFERENCES accounts (id) ON DELETE CASCADE,
  expires_at TIMESTAMPTZ NOT NULL
);
CREATE INDEX site_admin_keys_of_account ON site_admin_keys (account_id);
