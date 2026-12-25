package de.friendsduel.room;

import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Optional;

final class TimeUpForPointsRound
    implements RoundType<TimeUpForPointsRound.Settings, TimeUpForPointsRound.State> {

  static final Duration TIME_LIMIT = Duration.ofSeconds(10);

  record Settings(int points) {}

  record State(int points, TimeLimit timeLimit, boolean timeIsUp) {}

  private static final TimeUpForPointsRound TYPE = new TimeUpForPointsRound();

  static Round<?> start(PlaylistEntry entry, RoundStart start) {
    int points = ((Number) entry.settings().get("points")).intValue();
    return new Round<>(TYPE, TYPE.start(new Settings(points), start));
  }

  @Override
  public String id() {
    return "timeUpForPoints";
  }

  @Override
  public String name() {
    return "Punkte für Rot, wenn die Zeit um ist";
  }

  @Override
  public GameLevel level() {
    return GameLevel.BEGINNER;
  }

  @Override
  public RoundTypePresentation presentation() {
    return new RoundTypePresentation(
        "Eine Runde nur für Tests, in der die Plattform ihre Regeln zeigt.",
        List.of(
            "Eine Runde nur für Tests beginnt.",
            "Jeder spielt nach ihren Regeln.",
            "Am Ende gibt es Punkte."),
        Lineup.EVERYONE,
        1);
  }

  @Override
  public Settings defaultSettings() {
    return new Settings(10);
  }

  @Override
  public Class<Settings> settingsType() {
    return Settings.class;
  }

  @Override
  public Class<State> stateType() {

    return State.class;
  }

  @Override
  public State start(Settings settings, RoundStart start) {
    return new State(
        settings.points(), new TimeLimit(start.at(), start.at().plus(TIME_LIMIT)), false);
  }

  @Override
  public RoundStep<State> handle(State state, RoundEvent event) {
    return RoundStep.withoutEffects(
        event instanceof TimeUp ? new State(state.points(), state.timeLimit(), true) : state);
  }

  @Override
  public boolean allows(State state, Nickname player, RoundAction action) {
    return false;
  }

  @Override
  public Record viewFor(State state, Viewer viewer) {
    return state;
  }

  @Override
  public Optional<TimeLimit> timeLimit(State state) {
    return state.timeIsUp() ? Optional.empty() : Optional.of(state.timeLimit());
  }

  @Override
  public Optional<Instant> questionStartsAt(State state) {
    return timeLimit(state).map(TimeLimit::start);
  }

  // The whole time limit counts as showing the result, so that a room can hold once it is up.
  @Override
  public Optional<Instant> resultEndsAt(State state) {
    return timeLimit(state).map(TimeLimit::end);
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(State state) {
    return state.timeIsUp() ? Optional.of(Map.of(Team.RED, state.points())) : Optional.empty();
  }
}
