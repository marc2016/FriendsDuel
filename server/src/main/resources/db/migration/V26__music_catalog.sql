CREATE TABLE music_packs (
  id VARCHAR(32) PRIMARY KEY,
  name VARCHAR(64) NOT NULL,
  position INTEGER NOT NULL UNIQUE
);

CREATE TABLE music_songs (
  id VARCHAR(16) PRIMARY KEY,
  pack VARCHAR(32) NOT NULL REFERENCES music_packs (id),
  enabled BOOLEAN NOT NULL DEFAULT TRUE,
  deezer_track_id BIGINT,
  content JSONB NOT NULL
);

CREATE TABLE music_usage (
  song_id VARCHAR(16) PRIMARY KEY REFERENCES music_songs (id) ON DELETE CASCADE,
  last_played_at TIMESTAMPTZ,
  times_played INTEGER NOT NULL DEFAULT 0,
  preview_missing_at TIMESTAMPTZ
);
