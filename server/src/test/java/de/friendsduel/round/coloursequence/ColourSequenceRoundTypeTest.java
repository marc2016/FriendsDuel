package de.friendsduel.round.coloursequence;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.coloursequence.ColourSequenceEffect.PadLit;
import de.friendsduel.round.coloursequence.ColourSequenceEffect.PlayerOut;
import de.friendsduel.round.coloursequence.ColourSequenceEffect.SequenceResult;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Between;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Over;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Repeating;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Result;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Watching;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class ColourSequenceRoundTypeTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-19T20:00:00Z");
  private static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final ColourSequenceSettings SETTINGS =
      new ColourSequenceSettings(3, 12, 20, true);
  private static final List<Pad> SEQUENCE =
      List.of(
          Pad.RED,
          Pad.BLUE,
          Pad.RED,
          Pad.YELLOW,
          Pad.YELLOW,
          Pad.GREEN,
          Pad.BLUE,
          Pad.RED,
          Pad.GREEN,
          Pad.GREEN,
          Pad.YELLOW,
          Pad.BLUE);

  private final ColourSequenceRoundType colours = new ColourSequenceRoundType();

  private static Instant at(long millis) {
    return START.plusMillis(millis);
  }

  private static Map<String, PlayerRun> fresh() {
    Map<String, PlayerRun> runs = new HashMap<>();
    for (Nickname player : List.of(ANNA, BEN, CARLA, DIRK)) {
      runs.put(player.value(), PlayerRun.FRESH);
    }
    return runs;
  }

  /** Repeating a pass of {@code length} from START, for 3 s + 1 s per field. */
  private static ColourSequence repeating(int length, Map<String, PlayerRun> runs) {
    return repeating(length, runs, SETTINGS);
  }

  private static ColourSequence repeating(
      int length, Map<String, PlayerRun> runs, ColourSequenceSettings settings) {
    return new ColourSequence(
        settings,
        SEQUENCE,
        FOUR,
        Map.copyOf(runs),
        new Repeating(length, new TimeLimit(START, START.plusSeconds(3 + length))));
  }

  private RoundStep<ColourSequence> tap(
      ColourSequence round, Nickname player, Pad pad, int place, long millis) {
    return colours.handle(
        round,
        new PlayerActed(
            player,
            RoundAction.SUGGEST,
            new RoundInput(String.valueOf(place), pad.ordinal()),
            at(millis)));
  }

  /** Taps the first {@code count} fields of the sequence, 200 ms apart from {@code from}. */
  private ColourSequence tapAll(ColourSequence round, Nickname player, int count, long from) {
    ColourSequence now = round;
    for (int i = 0; i < count; i++) {
      now = tap(now, player, SEQUENCE.get(i), i + 1, from + 200L * i).state();
    }
    return now;
  }

  private static List<Record> shown(RoundStep<ColourSequence> step) {
    return step.effects().stream().map(e -> ((RoundEffect.ForEveryone) e).content()).toList();
  }

  private static PlayerRun run(ColourSequence round, Nickname player) {
    return round.runs().get(player.value());
  }

  @Test
  void aNewEntryHasStartLengthThreeUpToTwelveTwentyPointsAndShowsOnPhones() {
    assertThat(colours.defaultSettings()).isEqualTo(new ColourSequenceSettings(3, 12, 20, true));
    assertThat(colours.id()).isEqualTo("colourSequence");
    assertThat(colours.name()).isEqualTo("Farbfolge");
  }

  @Test
  void invalidSettingsAreRejectedWithTheReason() {
    assertThatThrownBy(() -> new ColourSequenceSettings(1, 12, 20, true))
        .hasMessage("Die Startlänge muss zwischen 2 und 6 liegen.");
    assertThatThrownBy(() -> new ColourSequenceSettings(7, 12, 20, true))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new ColourSequenceSettings(3, 21, 20, true))
        .hasMessage("Die Höchstlänge muss zwischen der Startlänge und 20 liegen.");
    assertThatThrownBy(() -> new ColourSequenceSettings(5, 4, 20, true))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new ColourSequenceSettings(3, 12, 0, true))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new ColourSequenceSettings(3, 12, 101, true))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void theSequenceIsDrawnFromTheSeedAsLongAsTheLongestPass() {
    ColourSequence one = colours.start(SETTINGS, new RoundStart(FOUR, START, 7));
    ColourSequence again = colours.start(SETTINGS, new RoundStart(FOUR, START, 7));
    ColourSequence other = colours.start(SETTINGS, new RoundStart(FOUR, START, 8));

    assertThat(one.sequence()).hasSize(12).isEqualTo(again.sequence());
    assertThat(other.sequence()).isNotEqualTo(one.sequence());
  }

  @Test
  void aPassOfFiveIsPlayedFieldByFieldAfterWatchClosely() {
    ColourSequence round =
        new ColourSequence(
            SETTINGS, SEQUENCE, FOUR, Map.copyOf(fresh()), new Watching(5, 0, null, at(1_500)));
    List<Record> lit = new ArrayList<>();
    List<String> seen = new ArrayList<>();
    Instant now = at(1_500);
    while (round.phase() instanceof Watching) {
      assertThat(colours.wakeUpAt(round)).contains(now);
      RoundStep<ColourSequence> step = colours.handle(round, new WakeUp(now));
      lit.addAll(shown(step));
      round = step.state();
      ColourSequenceView view = colours.viewFor(round, new Viewer.Spectator());
      seen.add(view.step() + ":" + view.lit());
      now = colours.wakeUpAt(round).orElse(now);
    }

    assertThat(lit)
        .containsExactly(
            new PadLit(Pad.RED, 1),
            new PadLit(Pad.BLUE, 2),
            new PadLit(Pad.RED, 3),
            new PadLit(Pad.YELLOW, 4),
            new PadLit(Pad.YELLOW, 5));
    // Two equal fields in a row show as two, with the dark pause between them.
    assertThat(seen).containsSubsequence("4:YELLOW", "4:null", "5:YELLOW", "5:null");
    Repeating repeating = (Repeating) round.phase();
    // 1.5 s plus 5 times 0.75 s.
    assertThat(repeating.timeLimit().start()).isEqualTo(at(1_500 + 5 * 750));
    assertThat(repeating.timeLimit().end()).isEqualTo(at(1_500 + 5 * 750 + 8_000));
  }

  @Test
  void nothingAheadIsInAnyViewWhileWatching() {
    ColourSequence round =
        new ColourSequence(
            SETTINGS, SEQUENCE, FOUR, Map.copyOf(fresh()), new Watching(5, 3, Pad.RED, at(4_000)));

    ColourSequenceView view = colours.viewFor(round, new Viewer.Player(ANNA, Team.RED));

    assertThat(view.lit()).isEqualTo(Pad.RED);
    assertThat(view.step()).isEqualTo(3);
    assertThat(view.myTaps()).isEmpty();
    assertThat(JSON.writeValueAsString(view)).doesNotContain("YELLOW");
  }

  @Test
  void nobodyMayTapWhileWatching() {
    ColourSequence round =
        new ColourSequence(
            SETTINGS, SEQUENCE, FOUR, Map.copyOf(fresh()), new Watching(3, 1, Pad.RED, at(2_000)));

    assertThat(colours.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(tap(round, ANNA, Pad.RED, 1, 2_100).state()).isEqualTo(round);
  }

  @Test
  void aPlayerWhoRepeatsThePassIsDoneAndMayNotTapAgain() {
    ColourSequence round = tapAll(repeating(4, fresh()), ANNA, 4, 100);

    assertThat(run(round, ANNA).done()).isTrue();
    assertThat(colours.allows(round, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(colours.allows(round, BEN, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void aWrongTapPutsThePlayerOutWithTheCountedTaps() {
    ColourSequence round = tapAll(repeating(4, fresh()), BEN, 2, 100);

    RoundStep<ColourSequence> step = tap(round, BEN, Pad.GREEN, 3, 600);

    assertThat(run(step.state(), BEN).outAt()).isEqualTo(4);
    assertThat(run(step.state(), BEN).taps()).isEqualTo(2);
    assertThat(shown(step)).containsExactly(new PlayerOut("Ben", Team.RED, 4));
    assertThat(colours.allows(step.state(), BEN, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aTapWithinOneHundredMillisecondsOfTheLastIsDropped() {
    ColourSequence round = tap(repeating(4, fresh()), ANNA, Pad.RED, 1, 1_000).state();

    ColourSequence tooFast = tap(round, ANNA, Pad.GREEN, 2, 1_060).state();

    assertThat(tooFast).isEqualTo(round);
    assertThat(run(tooFast, ANNA).in()).isTrue();
  }

  @Test
  void aTapMustNameTheNextOpenPlace() {
    ColourSequence round = tapAll(repeating(4, fresh()), ANNA, 2, 100);

    assertThatThrownBy(() -> check(round, ANNA, Pad.BLUE, "2"))
        .hasMessage("Dieser Tipp ist schon angekommen.");
    assertThatThrownBy(() -> check(round, ANNA, Pad.BLUE, "4")).hasMessage("Ein Tipp fehlt noch.");
    assertThatThrownBy(
            () -> colours.checkInput(round, ANNA, RoundAction.SUGGEST, new RoundInput("3", 4)))
        .hasMessage("Dieses Feld gibt es nicht.");
    check(round, ANNA, Pad.RED, "3");
    assertThat(tap(round, ANNA, Pad.BLUE, 2, 2_000).state()).isEqualTo(round);
  }

  private void check(ColourSequence round, Nickname player, Pad pad, String place) {
    colours.checkInput(round, player, RoundAction.SUGGEST, new RoundInput(place, pad.ordinal()));
  }

  @Test
  void whenTheTimeIsUpEveryoneNotDoneGoesOut() {
    ColourSequence round = tapAll(repeating(4, fresh()), ANNA, 4, 100);
    round = tapAll(round, BEN, 4, 100);
    round = tapAll(round, CARLA, 3, 100);

    RoundStep<ColourSequence> step = colours.handle(round, new TimeUp(at(7_000)));

    assertThat(run(step.state(), CARLA).outAt()).isEqualTo(4);
    assertThat(run(step.state(), CARLA).taps()).isEqualTo(3);
    assertThat(shown(step))
        .contains(new PlayerOut("Carla", Team.BLUE, 4), new PlayerOut("Dirk", Team.BLUE, 4));
  }

  @Test
  void whenEveryoneIsDoneOrOutThePassEndsAtOnceAndTheNextBeginsTwoSecondsLater() {
    ColourSequence round = repeating(5, fresh());
    for (Nickname player : List.of(ANNA, BEN, CARLA)) {
      round = tapAll(round, player, 5, 100);
    }
    round = tapAll(round, DIRK, 5, 3_000);

    assertThat(round.phase()).isEqualTo(new Between(5, at(3_800 + 2_000)));
    ColourSequence next = colours.handle(round, new WakeUp(at(5_800))).state();
    assertThat(next.phase()).isEqualTo(new Watching(6, 0, null, at(5_800 + 1_500)));
  }

  @Test
  void theTeamLeftAloneWins() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Ben", new PlayerRun(0, false, 4, false, null));
    ColourSequence round = repeating(6, runs);
    round = tapAll(round, ANNA, 6, 100);
    round = tap(round, CARLA, Pad.GREEN, 1, 100).state();

    RoundStep<ColourSequence> step = tap(round, DIRK, Pad.GREEN, 1, 200);

    assertThat(step.state().phase()).isInstanceOf(Result.class);
    assertThat(shown(step)).contains(new SequenceResult(List.of(Team.RED)));
    ColourSequence over = colours.handle(step.state(), new TimeUp(at(5_200))).state();
    assertThat(over.phase()).isEqualTo(new Over(6, List.of(Team.RED)));
    assertThat(colours.pointsOnceOver(over)).contains(Map.of(Team.RED, 20, Team.BLUE, 0));
  }

  @Test
  void whenTheLastGoOutTogetherTheMoreCountedTapsWin() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Ben", new PlayerRun(0, false, 5, false, null));
    runs.put("Carla", new PlayerRun(0, false, 5, false, null));
    ColourSequence round = repeating(8, runs);
    round = tapAll(round, ANNA, 5, 100);
    round = tap(round, ANNA, Pad.YELLOW, 6, 2_000).state();
    round = tapAll(round, DIRK, 6, 100);
    round = tap(round, DIRK, Pad.YELLOW, 7, 2_000).state();

    assertThat(((Result) round.phase()).winners()).containsExactly(Team.BLUE);
  }

  @Test
  void asFarAsEachOtherIsATieWithHalfThePointsRoundedUp() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Ben", new PlayerRun(0, false, 5, false, null));
    runs.put("Carla", new PlayerRun(0, false, 5, false, null));
    ColourSequence round = repeating(8, runs, new ColourSequenceSettings(3, 12, 25, true));
    round = tapAll(round, ANNA, 5, 100);
    round = tap(round, ANNA, Pad.YELLOW, 6, 2_000).state();
    round = tapAll(round, DIRK, 5, 100);
    round = tap(round, DIRK, Pad.YELLOW, 6, 2_000).state();

    Result result = (Result) round.phase();
    assertThat(result.winners()).containsExactly(Team.RED, Team.BLUE);
    ColourSequence over = colours.handle(round, new TimeUp(at(9_000))).state();
    assertThat(colours.pointsOnceOver(over)).contains(Map.of(Team.RED, 13, Team.BLUE, 13));
  }

  @Test
  void bothTeamsThroughTheLongestPassIsATie() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Anna", new PlayerRun(0, false, 9, false, null));
    runs.put("Dirk", new PlayerRun(0, false, 9, false, null));
    ColourSequence round = repeating(12, runs);
    round = tapAll(round, BEN, 12, 100);
    round = tapAll(round, CARLA, 12, 100);

    assertThat(((Result) round.phase()).winners()).containsExactly(Team.RED, Team.BLUE);
  }

  @Test
  void onlyOneTeamThroughTheLongestPassWins() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Anna", new PlayerRun(0, false, 9, false, null));
    runs.put("Dirk", new PlayerRun(0, false, 9, false, null));
    ColourSequence round = repeating(12, runs);
    round = tapAll(round, BEN, 12, 100);
    round = tap(round, CARLA, Pad.YELLOW, 1, 100).state();

    assertThat(((Result) round.phase()).winners()).containsExactly(Team.RED);
  }

  @Test
  void aRemovedLastPlayerOfATeamLosesEvenIfTheOtherTeamMistypes() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Ben", new PlayerRun(0, false, 4, false, null));
    runs.put("Carla", new PlayerRun(0, false, 4, false, null));
    ColourSequence round = repeating(6, runs);
    round = tapAll(round, DIRK, 5, 100);
    round = colours.handle(round, new PlayerLeft(DIRK, at(1_200))).state();
    assertThat(run(round, DIRK).removed()).isTrue();

    round = tap(round, ANNA, Pad.YELLOW, 1, 1_500).state();

    assertThat(((Result) round.phase()).winners()).containsExactly(Team.RED);
  }

  @Test
  void othersSeeOnlyNumbersWhileTheTapperSeesTheOwnFields() {
    ColourSequence round = tapAll(repeating(5, fresh()), ANNA, 3, 100);

    ColourSequenceView anna = colours.viewFor(round, new Viewer.Player(ANNA, Team.RED));
    ColourSequenceView ben = colours.viewFor(round, new Viewer.Player(BEN, Team.RED));
    ColourSequenceView screen = colours.viewFor(round, new Viewer.Spectator());

    assertThat(anna.myTaps()).containsExactly(Pad.RED, Pad.BLUE, Pad.RED);
    assertThat(ben.myTaps()).isEmpty();
    assertThat(screen.myTaps()).isEmpty();
    assertThat(ben.players().getFirst())
        .isEqualTo(
            new ColourSequenceView.ColourSequencePlayer("Anna", Team.RED, 3, false, null, false));
    assertThat(screen.phase()).isEqualTo("repeating");
    assertThat(screen.length()).isEqualTo(5);
    assertThat(JSON.writeValueAsString(ben)).doesNotContain("BLUE\",\"RED");
  }

  @Test
  void aRoundSurvivesARestart() {
    Map<String, PlayerRun> runs = fresh();
    runs.put("Ben", new PlayerRun(0, false, 4, false, null));
    ColourSequence round = tapAll(repeating(6, runs), ANNA, 3, 100);

    ColourSequence read = JSON.readValue(JSON.writeValueAsString(round), ColourSequence.class);

    assertThat(read).isEqualTo(round);
    assertThat(tap(read, ANNA, SEQUENCE.get(3), 4, 2_000).state())
        .isEqualTo(tap(round, ANNA, SEQUENCE.get(3), 4, 2_000).state());
  }

  @Test
  void theTimeLimitRunsOnlyWhileRepeatingAndInTheResult() {
    ColourSequence watching =
        new ColourSequence(
            SETTINGS, SEQUENCE, FOUR, Map.copyOf(fresh()), new Watching(3, 0, null, at(1_500)));
    assertThat(colours.timeLimit(watching)).isEmpty();
    assertThat(colours.timeLimit(repeating(3, fresh()))).isPresent();
  }
}
