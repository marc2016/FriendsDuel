CREATE TABLE rooms (
  code VARCHAR(16) PRIMARY KEY,
  saved JSONB NOT NULL
);

CREATE TABLE seat_keys (
  session_key VARCHAR(64) PRIMARY KEY,
  room_code VARCHAR(16) NOT NULL,
  nickname VARCHAR(64) NOT NULL,
  of_removed_player BOOLEAN NOT NULL
);
