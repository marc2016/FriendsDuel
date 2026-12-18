package de.friendsduel.round;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;

public interface RoundType<S extends Record, R> {

  String id();

  String name();

  /**
   * Short description, lineup and duration that every view shows next to the name; required for
   * every round type, see docs/rundentypen.md. The cover motif lives in the web app under {@code
   * web/src/rounds/<id>/cover/}.
   */
  RoundTypePresentation presentation();

  default boolean offered() {
    return true;
  }

  /** Why the round type is not offered right now; only shown while {@link #offered()} is false. */
  default String notOfferedReason() {
    return "Wird gerade nicht angeboten.";
  }

  S defaultSettings();

  Class<S> settingsType();

  default void checkSettings(S settings) {}

  default Optional<Record> settingsChoices() {
    return Optional.empty();
  }

  Class<R> stateType();

  R start(S settings, RoundStart start);

  RoundStep<R> handle(R state, RoundEvent event);

  boolean allows(R state, Nickname player, RoundAction action);

  default void checkInput(R state, Nickname player, RoundAction action, RoundInput input) {}

  Record viewFor(R state, Viewer viewer);

  Optional<TimeLimit> timeLimit(R state);

  default Optional<Instant> wakeUpAt(R state) {
    return Optional.empty();
  }

  Optional<Map<Team, Integer>> pointsOnceOver(R state);
}
