CREATE TABLE wavelength_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE wavelength_scales (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES wavelength_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  content JSONB NOT NULL
);

CREATE TABLE wavelength_usage (
  scale_id VARCHAR(16) PRIMARY KEY REFERENCES wavelength_scales (id) ON DELETE CASCADE,
  last_drawn_at TIMESTAMPTZ NOT NULL,
  times_drawn INTEGER NOT NULL
);
