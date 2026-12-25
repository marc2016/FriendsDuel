-- Problems players reported from a room. Room, player and entries are kept as they were, so that a
-- report outlives the room and stays readable once an entry is corrected.
CREATE TABLE problem_reports (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  at TIMESTAMPTZ NOT NULL,
  kind VARCHAR(20) NOT NULL,
  room_code VARCHAR(16) NOT NULL,
  nickname VARCHAR(64) NOT NULL,
  evening UUID,
  round_index INTEGER,
  game VARCHAR(64),
  entries JSONB NOT NULL,
  message TEXT NOT NULL,
  device TEXT NOT NULL,
  version TEXT NOT NULL,
  done_at TIMESTAMPTZ,
  done_by VARCHAR(20)
);

CREATE INDEX problem_reports_at ON problem_reports (at);
