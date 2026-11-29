package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.List;
import java.util.Map;

public record RoundStart(Map<Team, List<Nickname>> teams, Instant at, long seed) {}
