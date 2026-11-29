package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;

public record Round<R>(RoundType<?, R> type, R state) {

  public Round<R> after(RoundEvent event) {
    return new Round<>(type, type.handle(state, event));
  }

  public boolean allows(Nickname player, RoundAction action) {
    return type.allows(state, player, action);
  }

  public Record viewFor(Viewer viewer) {
    return type.viewFor(state, viewer);
  }

  public Optional<Instant> deadline() {
    return type.deadline(state);
  }

  public Optional<Map<Team, Integer>> pointsOnceOver() {
    return type.pointsOnceOver(state);
  }
}
