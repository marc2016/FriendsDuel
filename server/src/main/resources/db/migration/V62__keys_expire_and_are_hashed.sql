-- Whoever is signed in at the update stays so for the usual time.
ALTER TABLE account_sessions ADD COLUMN expires_at TIMESTAMPTZ NOT NULL DEFAULT now() + INTERVAL '90 days';
ALTER TABLE account_sessions ALTER COLUMN expires_at DROP DEFAULT;

-- Only the hash is kept, as hexadecimal SHA-256 like KeyHash computes it. The browsers keep their
-- keys, so every player returns to the seat as before.
ALTER TABLE seat_keys RENAME COLUMN session_key TO session_key_hash;
UPDATE seat_keys SET session_key_hash = encode(sha256(convert_to(session_key_hash, 'UTF8')), 'hex');
