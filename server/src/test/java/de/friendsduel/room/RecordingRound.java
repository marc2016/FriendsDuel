package de.friendsduel.room;

import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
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
import java.util.stream.Stream;

public final class RecordingRound
    implements RoundType<RecordingRound.Settings, RecordingRound.State> {

  public static final Duration TIME_TO_ANSWER = Duration.ofSeconds(20);
  public static final String ANSWER_TOO_LONG = "Die Antwort ist zu lang.";

  public record Gone(String player) {}

  public record Settings(
      boolean passesTurnOnLeaving,
      int wakeUpAfterSeconds,
      int maxAnswerLength,
      boolean takesLatePlayers) {}

  public record State(
      Settings settings,
      Map<Team, List<Nickname>> teams,
      List<Nickname> waiting,
      List<RoundEvent> events,
      Nickname answerer,
      TimeLimit timeLimit,
      Instant wakeUpAt) {

    State with(RoundEvent event) {
      return new State(
          settings,
          teams,
          waiting,
          Stream.concat(events.stream(), Stream.of(event)).toList(),
          answerer,
          timeLimit,
          wakeUpAt);
    }

    State withAnswerer(Nickname nextAnswerer, Instant from) {
      return new State(
          settings,
          teams,
          without(nextAnswerer).waiting(),
          events,
          nextAnswerer,
          new TimeLimit(from, from.plus(TIME_TO_ANSWER)),
          wakeUpAt);
    }

    State withLatePlayer(Nickname player, Team team) {
      return new State(
          settings,
          Team.perTeam(
              each -> each == team ? TurnOrder.appended(teams.get(each), player) : teams.get(each)),
          TurnOrder.appended(waiting, player),
          events,
          answerer,
          timeLimit,
          wakeUpAt);
    }

    State without(Nickname player) {
      return new State(
          settings,
          teams,
          waiting.stream().filter(waiter -> !waiter.equals(player)).toList(),
          events,
          answerer,
          timeLimit,
          wakeUpAt);
    }

    State woken() {
      return new State(settings, teams, waiting, events, answerer, timeLimit, null);
    }

    boolean areTeammates(Nickname player, Nickname other) {
      return teams.values().stream()
          .anyMatch(team -> team.contains(player) && team.contains(other));
    }

    State afterLeaving(Nickname player, Instant at) {
      return settings.passesTurnOnLeaving() && player.equals(answerer)
          ? without(player).withAnswererAfterTimeUp(at)
          : without(player);
    }

    State withAnswererAfterTimeUp(Instant from) {
      return waiting.isEmpty() ? withNobodyAnswering() : withAnswerer(waiting.getFirst(), from);
    }

    State withNobodyAnswering() {
      return new State(settings, teams, waiting, events, null, null, wakeUpAt);
    }
  }

  private static final RecordingRound TYPE = new RecordingRound();

  static Round<?> start(PlaylistEntry entry, RoundStart start) {
    return new Round<>(
        TYPE,
        TYPE.start(
            new Settings(
                Boolean.TRUE.equals(entry.settings().get("passesTurnOnLeaving")),
                ((Number) entry.settings().getOrDefault("wakeUpAfterSeconds", 0)).intValue(),
                ((Number) entry.settings().getOrDefault("maxAnswerLength", 0)).intValue(),
                Boolean.TRUE.equals(entry.settings().get("takesLatePlayers"))),
            start));
  }

  @Override
  public String id() {
    return "recordingRound";
  }

  @Override
  public String name() {
    return "Aufzeichnende Runde";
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
    return new Settings(false, 0, 0, false);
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
        settings,
        start.teams(),
        Stream.of(Team.values()).flatMap(team -> start.teams().get(team).stream()).toList(),
        List.of(),
        null,
        null,
        settings.wakeUpAfterSeconds() > 0
            ? start.at().plusSeconds(settings.wakeUpAfterSeconds())
            : null);
  }

  @Override
  public RoundStep<State> handle(State state, RoundEvent event) {
    State recorded = state.with(event);
    if (event instanceof PlayerLeft left) {
      return new RoundStep<>(
          recorded.afterLeaving(left.player(), left.at()),
          List.of(new ForEveryone(new Gone(left.player().value()))));
    }
    return RoundStep.withoutEffects(
        switch (event) {
          case PlayerActed acted when acted.action() == RoundAction.BUZZ ->
              recorded.withAnswerer(acted.player(), acted.at());
          case TimeUp timeUp -> recorded.withAnswererAfterTimeUp(timeUp.at());
          case WakeUp wakeUp -> recorded.woken();
          default -> recorded;
        });
  }

  @Override
  public Optional<State> withLatePlayer(State state, Nickname player, Team team) {
    return state.settings().takesLatePlayers()
        ? Optional.of(state.withLatePlayer(player, team))
        : Optional.empty();
  }

  @Override
  public boolean allows(State state, Nickname player, RoundAction action) {
    if (action == RoundAction.ACCEPT_ANSWER) {
      return true;
    }
    if (state.answerer() == null) {
      return action == RoundAction.BUZZ;
    }
    if (player.equals(state.answerer())) {
      return action == RoundAction.ANSWER;
    }
    return action == RoundAction.SUGGEST && state.areTeammates(player, state.answerer());
  }

  @Override
  public void checkInput(State state, Nickname player, RoundAction action, RoundInput input) {
    int maxAnswerLength = state.settings().maxAnswerLength();
    if (maxAnswerLength > 0 && input.text() != null && input.text().length() > maxAnswerLength) {
      throw new RejectionException(ANSWER_TOO_LONG);
    }
  }

  @Override
  public Record viewFor(State state, Viewer viewer) {
    return state;
  }

  @Override
  public Optional<TimeLimit> timeLimit(State state) {
    return Optional.ofNullable(state.timeLimit());
  }

  @Override
  public Optional<Instant> wakeUpAt(State state) {
    return Optional.ofNullable(state.wakeUpAt());
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(State state) {
    return Optional.empty();
  }
}
