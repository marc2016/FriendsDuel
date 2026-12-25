package de.friendsduel.round.testround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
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
import de.friendsduel.round.testround.TestRound.Open;
import de.friendsduel.round.testround.TestRound.TimedOut;
import de.friendsduel.round.testround.TestRound.Won;
import de.friendsduel.round.testround.TestRoundEffect.Buzzed;
import de.friendsduel.siteadmin.SiteSettings;
import java.time.Duration;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.stereotype.Component;

@Component
class TestRoundType implements RoundType<TestRoundSettings, TestRound> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Eine kurze Runde zum Ausprobieren: Wer zuerst buzzert, holt die Punkte für sein Team.",
          List.of(
              "Alle warten mit dem Finger auf dem Buzzer.",
              "Wer zuerst buzzert, ist dran.",
              "Sein Team bekommt die Punkte."),
          Lineup.EVERYONE,
          1);

  private static final Duration TIME_LIMIT = Duration.ofSeconds(20);

  private final SiteSettings siteSettings;

  TestRoundType(SiteSettings siteSettings) {
    this.siteSettings = siteSettings;
  }

  @Override
  public String id() {
    return "testRound";
  }

  @Override
  public String name() {
    return "Testrunde";
  }

  @Override
  public GameLevel level() {
    return GameLevel.BEGINNER;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public boolean offered() {
    return siteSettings.testRoundEnabled();
  }

  @Override
  public String notOfferedReason() {
    return "Im Admin-Bereich ausgeschaltet.";
  }

  @Override
  public TestRoundSettings defaultSettings() {
    return new TestRoundSettings(10);
  }

  @Override
  public Class<TestRoundSettings> settingsType() {
    return TestRoundSettings.class;
  }

  @Override
  public Class<TestRound> stateType() {

    return TestRound.class;
  }

  @Override
  public TestRound start(TestRoundSettings settings, RoundStart start) {
    return new Open(
        settings.points(), start.teams(), new TimeLimit(start.at(), start.at().plus(TIME_LIMIT)));
  }

  @Override
  public RoundStep<TestRound> handle(TestRound state, RoundEvent event) {
    if (!(state instanceof Open open)) {
      return RoundStep.withoutEffects(state);
    }
    return switch (event) {
      case PlayerActed acted ->
          new RoundStep<>(
              new Won(open.points(), acted.player(), teamOf(open, acted.player()).orElseThrow()),
              List.of(new ForEveryone(new Buzzed(acted.player().value()))));
      case TimeUp timeUp -> RoundStep.withoutEffects(new TimedOut());
      case WakeUp wakeUp -> RoundStep.withoutEffects(open);
      case PlayerLeft left -> RoundStep.withoutEffects(open);
    };
  }

  @Override
  public boolean allows(TestRound state, Nickname player, RoundAction action) {
    return action == RoundAction.BUZZ
        && state instanceof Open open
        && teamOf(open, player).isPresent();
  }

  @Override
  public TestRoundView viewFor(TestRound state, Viewer viewer) {
    return switch (state) {
      case Open open -> new TestRoundView(null);
      case Won won -> new TestRoundView(won.firstBuzzer().value());
      case TimedOut timedOut -> new TestRoundView(null);
    };
  }

  @Override
  public Optional<TimeLimit> timeLimit(TestRound state) {
    return state instanceof Open open ? Optional.of(open.timeLimit()) : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(TestRound state) {
    return switch (state) {
      case Open open -> Optional.empty();
      case Won won -> Optional.of(Map.of(won.team(), won.points()));
      case TimedOut timedOut -> Optional.of(Map.of());
    };
  }

  private static Optional<Team> teamOf(Open open, Nickname player) {
    return open.teams().entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst();
  }
}
