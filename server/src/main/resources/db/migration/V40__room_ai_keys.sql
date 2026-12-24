-- The keys of AI providers that a room admin saved for the thinking bots of the room. They go with
-- the room.
CREATE TABLE room_ai_keys (
  room_code VARCHAR(16) NOT NULL REFERENCES rooms (code) ON DELETE CASCADE,
  provider VARCHAR(20) NOT NULL,
  model VARCHAR(100) NOT NULL,
  api_key TEXT NOT NULL,
  in_use BOOLEAN NOT NULL,
  PRIMARY KEY (room_code, provider)
);
