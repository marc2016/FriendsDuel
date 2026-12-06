CREATE TABLE evenings (
  id UUID PRIMARY KEY,
  room_code VARCHAR(16) NOT NULL,
  finished_at TIMESTAMPTZ NOT NULL,
  red_score INTEGER NOT NULL,
  blue_score INTEGER NOT NULL,
  winner VARCHAR(8)
);

CREATE TABLE evening_players (
  evening_id UUID NOT NULL REFERENCES evenings (id) ON DELETE CASCADE,
  seat INTEGER NOT NULL,
  nickname VARCHAR(20) NOT NULL,
  team VARCHAR(8) NOT NULL,
  account_id UUID REFERENCES accounts (id) ON DELETE SET NULL,
  PRIMARY KEY (evening_id, seat)
);

CREATE INDEX evening_players_of_account ON evening_players (account_id);
