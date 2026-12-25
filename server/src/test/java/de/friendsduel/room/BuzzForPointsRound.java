package de.friendsduel.room;

import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import java.util.List;
import java.util.Map;
import java.util.Optional;

public final class BuzzForPointsRound
    implements RoundType<BuzzForPointsRound.Settings, BuzzForPointsRound.State> {

  record Settings(int points) {}

  record State(int points, Map<Team, List<Nickname>> teams, Team winner, boolean timedOut) {}

  private static final BuzzForPointsRound TYPE = new BuzzForPointsRound();

  public static Round<?> start(PlaylistEntry entry, RoundStart start) {
    int points = ((Number) entry.settings().get("points")).intValue();
    return new Round<>(TYPE, TYPE.start(new Settings(points), start));
  }

  static PlaylistEntry entryOf(int points) {
    return new PlaylistEntry("buzzForPoints", Map.of("points", points), 1);
  }

  @Override
  public String id() {
    return "buzzForPoints";
  }

  @Override
  public String name() {
    return "Punkte für den Buzzer";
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
    return new State(settings.points(), start.teams(), null, false);
  }

  @Override
  public RoundStep<State> handle(State state, RoundEvent event) {
    return RoundStep.withoutEffects(
        switch (event) {
          case TimeUp timeUp -> new State(state.points(), state.teams(), null, true);
          case WakeUp wakeUp -> state;
          case PlayerLeft left -> state;
          case PlayerActed acted ->
              new State(
                  state.points(),
                  state.teams(),
                  state.teams().entrySet().stream()
                      .filter(team -> team.getValue().contains(acted.player()))
                      .map(Map.Entry::getKey)
                      .findFirst()
                      .orElseThrow(),
                  false);
        });
  }

  @Override
  public boolean allows(State state, Nickname player, RoundAction action) {
    return state.winner() == null && !state.timedOut();
  }

  @Override
  public Record viewFor(State state, Viewer viewer) {
    return state;
  }

  @Override
  public Optional<TimeLimit> timeLimit(State state) {
    return Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(State state) {
    if (state.timedOut()) {
      return Optional.of(Map.of());
    }
    return Optional.ofNullable(state.winner()).map(winner -> Map.of(winner, state.points()));
  }
}
