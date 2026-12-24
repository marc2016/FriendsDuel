-- Accounts that may use the admin area of the site, and accounts that may no longer sign in.
ALTER TABLE accounts
  ADD COLUMN super_admin BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN blocked BOOLEAN NOT NULL DEFAULT FALSE;

-- What was done in the admin area. The actor is a plain name, so that an entry outlives its account.
CREATE TABLE admin_log (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at TIMESTAMPTZ NOT NULL,
  actor VARCHAR(20) NOT NULL,
  entry TEXT NOT NULL
);

CREATE INDEX admin_log_at ON admin_log (at);
