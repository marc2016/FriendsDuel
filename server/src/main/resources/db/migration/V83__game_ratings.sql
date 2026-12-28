-- The stars players gave a game after playing it, without nicknames, accounts or room codes.
CREATE TABLE game_ratings (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  game TEXT NOT NULL,
  stars SMALLINT NOT NULL CHECK (stars BETWEEN 1 AND 5),
  rated_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX game_ratings_game ON game_ratings (game);
