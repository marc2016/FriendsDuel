-- Counts for the statistics of the site admin, without nicknames, accounts or room codes.
CREATE TABLE usage_rooms (
  id UUID PRIMARY KEY,
  opened_at TIMESTAMPTZ NOT NULL,
  -- The most people who had a seat at the same time, without bots.
  players INTEGER NOT NULL
);

CREATE INDEX usage_rooms_opened_at ON usage_rooms (opened_at);

CREATE TABLE usage_games (
  evening UUID NOT NULL,
  round_index INTEGER NOT NULL,
  game TEXT NOT NULL,
  started_at TIMESTAMPTZ NOT NULL,
  -- FINISHED, SKIPPED or ABANDONED; empty while the game is running.
  ending TEXT,
  PRIMARY KEY (evening, round_index)
);

CREATE INDEX usage_games_started_at ON usage_games (started_at);
