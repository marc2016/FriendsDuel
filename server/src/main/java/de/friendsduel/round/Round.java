package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.util.Map;
import java.util.Optional;

public record Round<R>(RoundType<?, R> type, R state) {

  public RoundStep<Round<R>> after(RoundEvent event) {
    RoundStep<R> step = type.handle(state, event);
    return new RoundStep<>(new Round<>(type, step.state()), step.effects());
  }

  public boolean allows(Nickname player, RoundAction action) {
    return type.allows(state, player, action);
  }

  public Record viewFor(Viewer viewer) {
    return type.viewFor(state, viewer);
  }

  public Optional<TimeLimit> timeLimit() {
    return type.timeLimit(state);
  }

  public Optional<Map<Team, Integer>> pointsOnceOver() {
    return type.pointsOnceOver(state);
  }
}
