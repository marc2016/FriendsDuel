package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Map;
import java.util.Optional;

public interface RoundType<S extends Record, R> {

  String id();

  String name();

  S defaultSettings();

  Class<S> settingsType();

  Class<R> stateType();

  R start(S settings, RoundStart start);

  RoundStep<R> handle(R state, RoundEvent event);

  boolean allows(R state, Nickname player, RoundAction action);

  Record viewFor(R state, Viewer viewer);

  Optional<TimeLimit> timeLimit(R state);

  Optional<Map<Team, Integer>> pointsOnceOver(R state);
}
