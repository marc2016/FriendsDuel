package de.friendsduel.round.reactionround;

import static de.friendsduel.round.reactionround.ReactionScoringTest.ANNA;
import static de.friendsduel.round.reactionround.ReactionScoringTest.BEN;
import static de.friendsduel.round.reactionround.ReactionScoringTest.CARLA;
import static de.friendsduel.round.reactionround.ReactionScoringTest.DIRK;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.assertj.core.api.Assertions.tuple;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.reactionround.ReactionRoundEffect.ReactionRoundScored;
import de.friendsduel.round.reactionround.ReactionRoundView.ReactionRoundRanked;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class ReactionRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant ROUND_START = Instant.parse("2026-12-18T20:00:00Z");
  private static final RoundStart START =
      new RoundStart(
          Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK)), ROUND_START, 99);
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_BEN = new Viewer.Player(BEN, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);

  private final ReactionRoundType reaction = new ReactionRoundType();

  private ReactionRound started(int heats) {
    return reaction.start(new ReactionRoundSettings(heats, 10), START);
  }

  private Instant signalOf(ReactionRound round) {
    return reaction.signalAt(round).orElseThrow();
  }

  private RoundStep<ReactionRound> press(ReactionRound round, Nickname player, int millis) {
    return reaction.handle(
        round,
        new PlayerActed(
            player,
            RoundAction.BUZZ,
            RoundInput.measured(millis),
            signalOf(round).plusMillis(millis + 50)));
  }

  private ReactionRound pressed(ReactionRound round, Nickname player, int millis) {
    return press(round, player, millis).state();
  }

  @Test
  void isOfferedWithFiveHeatsOfTenPoints() {
    assertThat(reaction.id()).isEqualTo("reactionRound");
    assertThat(reaction.name()).isEqualTo("Reaktionsrunde");
    assertThat(reaction.offered()).isTrue();
    assertThat(reaction.defaultSettings()).isEqualTo(new ReactionRoundSettings(5, 10));
  }

  @Test
  void rejectsSettingsOutsideTheLimits() {
    assertThatThrownBy(() -> new ReactionRoundSettings(0, 10))
        .hasMessage("Die Zahl der Durchgänge muss zwischen 1 und 10 liegen.");
    assertThatThrownBy(() -> new ReactionRoundSettings(11, 10))
        .hasMessage("Die Zahl der Durchgänge muss zwischen 1 und 10 liegen.");
    assertThatThrownBy(() -> new ReactionRoundSettings(5, 0))
        .hasMessage("Die Punkte je Durchgang müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new ReactionRoundSettings(5, 101))
        .hasMessage("Die Punkte je Durchgang müssen zwischen 1 und 100 liegen.");
  }

  @Test
  void aHeatWaitsTwoToSevenSecondsAndShowsNoTimeLimit() {
    ReactionRound round = started(3);

    assertThat(signalOf(round))
        .isBetween(ROUND_START.plusSeconds(2), ROUND_START.plusSeconds(7))
        .isEqualTo(ROUND_START.plus(WaitingTime.of(99, 0)));
    assertThat(reaction.timeLimit(round)).isEmpty();
    assertThat(reaction.wakeUpAt(round)).contains(signalOf(round).plusSeconds(5));
    assertThat(reaction.viewFor(round, AS_ANNA).phase()).isEqualTo("waiting");
  }

  @Test
  void scoresOnceEveryoneHasPressed() {
    ReactionRound round = started(3);
    round = pressed(round, ANNA, 312);
    round = pressed(round, BEN, 287);
    round = pressed(round, CARLA, 241);
    RoundStep<ReactionRound> last = press(round, DIRK, 305);

    assertThat(last.state().phase()).isInstanceOf(ReactionPhase.Showing.class);
    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(
                new ReactionRoundScored(List.of("Carla"), List.of(Team.BLUE), List.of())));
    assertThat(last.state().roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
    Instant scoredAt = signalOf(round).plusMillis(355);
    assertThat(reaction.timeLimit(last.state()))
        .contains(new TimeLimit(scoredAt, scoredAt.plus(Duration.ofSeconds(6))));
    assertThat(reaction.signalAt(last.state())).isEmpty();
    assertThat(reaction.wakeUpAt(last.state())).isEmpty();
  }

  @Test
  void aLaterArrivingShorterPressWins() {
    ReactionRound round = started(1);
    Instant signal = signalOf(round);
    round = act(round, ANNA, 260, signal.plusMillis(280));
    round = act(round, CARLA, 230, signal.plusMillis(630));

    ReactionRound scored =
        reaction.handle(round, new WakeUp(signal.plus(Duration.ofSeconds(5)))).state();

    assertThat(reaction.viewFor(scored, AS_BEN).result().ranking())
        .extracting(ReactionRoundRanked::nickname, ReactionRoundRanked::millis)
        .containsExactly(
            tuple("Carla", 230), tuple("Anna", 260), tuple("Ben", null), tuple("Dirk", null));
    assertThat(scored.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 10));
  }

  private ReactionRound act(ReactionRound round, Nickname player, int millis, Instant at) {
    return reaction
        .handle(round, new PlayerActed(player, RoundAction.BUZZ, RoundInput.measured(millis), at))
        .state();
  }

  @Test
  void scoresAtTheDeadlineWithoutTheMissingPress() {
    ReactionRound round = started(1);
    round = pressed(round, ANNA, 300);
    round = pressed(round, BEN, 310);
    round = pressed(round, CARLA, 320);

    assertThat(round.phase()).isInstanceOf(ReactionPhase.Waiting.class);
    ReactionRound scored =
        reaction.handle(round, new WakeUp(reaction.wakeUpAt(round).orElseThrow())).state();

    assertThat(reaction.viewFor(scored, AS_ANNA).result().ranking().getLast())
        .isEqualTo(
            new ReactionRoundRanked("Dirk", Team.BLUE, ReactionOutcome.NO_TIME, null, false));
  }

  @Test
  void showsTheRankingSixSecondsThenStartsTheNextHeat() {
    ReactionRound round = started(3);
    round = reaction.handle(round, new WakeUp(reaction.wakeUpAt(round).orElseThrow())).state();
    Instant end = reaction.timeLimit(round).orElseThrow().end();

    ReactionRound next = reaction.handle(round, new TimeUp(end)).state();

    assertThat(reaction.viewFor(next, AS_ANNA).heatNumber()).isEqualTo(2);
    assertThat(reaction.viewFor(next, AS_ANNA).phase()).isEqualTo("waiting");
    assertThat(signalOf(next)).isEqualTo(end.plus(WaitingTime.of(99, 1)));
    assertThat(next.presses()).isEmpty();
    assertThat(reaction.pointsOnceOver(next)).isEmpty();
  }

  @Test
  void endsAfterTheLastHeatWithTheSumOfAllHeats() {
    ReactionRound round = started(3);
    round = winHeat(round, ANNA, CARLA);
    round = winHeat(round, CARLA, ANNA);
    round = pressed(round, ANNA, 250);
    round = pressed(round, BEN, 400);
    round = pressed(round, CARLA, 250);
    round = pressed(round, DIRK, 400);
    round =
        reaction.handle(round, new TimeUp(reaction.timeLimit(round).orElseThrow().end())).state();

    assertThat(reaction.pointsOnceOver(round)).contains(Map.of(Team.RED, 20, Team.BLUE, 20));
    assertThat(reaction.viewFor(round, AS_ANNA).phase()).isEqualTo("over");
  }

  private ReactionRound winHeat(ReactionRound round, Nickname winner, Nickname loser) {
    ReactionRound heat = pressed(round, winner, 200);
    heat = pressed(heat, loser, 300);
    heat = reaction.handle(heat, new WakeUp(reaction.wakeUpAt(heat).orElseThrow())).state();
    return reaction.handle(heat, new TimeUp(reaction.timeLimit(heat).orElseThrow().end())).state();
  }

  @Test
  void aFalseStartBringsNoPenaltyAndThePlayerPlaysTheNextHeat() {
    ReactionRound round = started(2);
    round = pressed(round, BEN, -800);
    round = reaction.handle(round, new WakeUp(reaction.wakeUpAt(round).orElseThrow())).state();

    assertThat(round.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    round =
        reaction.handle(round, new TimeUp(reaction.timeLimit(round).orElseThrow().end())).state();
    assertThat(reaction.allows(round, BEN, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void acceptsOnePressPerPlayerWithAPlausibleDuration() {
    ReactionRound round = started(1);

    assertThatThrownBy(() -> reaction.checkInput(round, ANNA, RoundAction.BUZZ, RoundInput.none()))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Bitte drücke den Knopf der Runde.");
    assertThatThrownBy(
            () -> reaction.checkInput(round, ANNA, RoundAction.BUZZ, RoundInput.measured(60_001)))
        .hasMessage("Diese Zeit kann nicht stimmen.");
    assertThatThrownBy(
            () -> reaction.checkInput(round, ANNA, RoundAction.BUZZ, RoundInput.measured(-10_001)))
        .hasMessage("Diese Zeit kann nicht stimmen.");
    ReactionRound afterAnna = pressed(round, ANNA, 250);
    assertThatThrownBy(
            () -> reaction.checkInput(afterAnna, ANNA, RoundAction.BUZZ, RoundInput.measured(260)))
        .hasMessage("Du hast in diesem Durchgang schon gedrückt.");
  }

  @Test
  void onlyPlayersOfTheRoundMayPressAndOnlyWhileAHeatWaits() {
    ReactionRound round = started(1);

    assertThat(reaction.allows(round, ANNA, RoundAction.BUZZ)).isTrue();
    assertThat(reaction.allows(round, ANNA, RoundAction.ANSWER)).isFalse();
    assertThat(reaction.allows(round, new Nickname("Fritz"), RoundAction.BUZZ)).isFalse();
    ReactionRound scored =
        reaction.handle(round, new WakeUp(reaction.wakeUpAt(round).orElseThrow())).state();
    assertThat(reaction.allows(scored, ANNA, RoundAction.BUZZ)).isFalse();
  }

  @Test
  void stillOffersThePressAfterPressingSoThatNobodyLearnsOfIt() {
    ReactionRound round = pressed(started(1), ANNA, 230);

    assertThat(reaction.allows(round, ANNA, RoundAction.BUZZ)).isTrue();
  }

  @Test
  void showsOwnPressOnlyToThePlayerAndNoOtherPressBeforeScoring() {
    ReactionRound round = pressed(started(1), ANNA, 230);

    assertThat(reaction.viewFor(round, AS_ANNA).ownPress()).isEqualTo(230);
    for (Viewer viewer : List.of(AS_BEN, AS_CARLA, new Viewer.Spectator())) {
      ReactionRoundView view = reaction.viewFor(round, viewer);
      assertThat(view.ownPress()).isNull();
      assertThat(view.result()).isNull();
      assertThat(JSON.writeValueAsString(view)).doesNotContain("230");
    }
  }

  @Test
  void aRemovedPlayersPressNoLongerCountsAndTheRoundStopsWaitingForHim() {
    ReactionRound round = started(1);
    round = pressed(round, DIRK, 210);
    round = pressed(round, ANNA, 290);
    round = pressed(round, BEN, 300);

    ReactionRound withoutDirk =
        reaction.handle(round, new PlayerLeft(DIRK, signalOf(round).plusSeconds(1))).state();
    assertThat(withoutDirk.phase()).isInstanceOf(ReactionPhase.Waiting.class);
    RoundStep<ReactionRound> scored =
        reaction.handle(withoutDirk, new PlayerLeft(CARLA, signalOf(round).plusSeconds(2)));

    assertThat(scored.state().phase()).isInstanceOf(ReactionPhase.Showing.class);
    assertThat(reaction.viewFor(scored.state(), AS_ANNA).result().ranking())
        .extracting(ReactionRoundRanked::nickname)
        .containsExactly("Anna", "Ben");
    assertThat(scored.state().roundPoints()).isEqualTo(Map.of(Team.RED, 10, Team.BLUE, 0));
  }

  @Test
  void survivesSavingAndReading() throws Exception {
    ReactionRound round = started(3);
    round = winHeat(round, ANNA, CARLA);
    round = pressed(round, BEN, -100);

    ReactionRound read = JSON.readValue(JSON.writeValueAsString(round), reaction.stateType());

    assertThat(read).isEqualTo(round);
    ReactionRound shown =
        reaction.handle(read, new WakeUp(reaction.wakeUpAt(read).orElseThrow())).state();
    assertThat(JSON.readValue(JSON.writeValueAsString(shown), reaction.stateType()))
        .isEqualTo(shown);
  }

  @Test
  void aBotReactsAfterTheSignalFasterTheHigherItsLevelAndPressesOnce() {
    ReactionRound round = started(1);
    long hardMillis = 0;
    long easyMillis = 0;
    for (int bot = 0; bot < 40; bot++) {
      var name = new Nickname("Bot " + bot);
      var players =
          Map.of(Team.RED, List.of(name), Team.BLUE, List.of(CARLA));
      ReactionRound withBot =
          reaction.start(new ReactionRoundSettings(1, 10), new RoundStart(players, ROUND_START, 99));
      var hard = reaction.botMove(withBot, name, BotLevel.HARD).orElseThrow();
      var easy = reaction.botMove(withBot, name, BotLevel.EASY).orElseThrow();
      assertThat(hard.action()).isEqualTo(RoundAction.BUZZ);
      assertThat(hard.at())
          .isEqualTo(signalOf(withBot).plusMillis(hard.input().durationMillis()));
      assertThat(reaction.botMove(withBot, name, BotLevel.HARD)).contains(hard);
      hardMillis += Math.max(0, hard.input().durationMillis());
      easyMillis += Math.max(0, easy.input().durationMillis());
      ReactionRound pressed =
          reaction
              .handle(
                  withBot, new PlayerActed(name, RoundAction.BUZZ, hard.input(), hard.at()))
              .state();
      assertThat(reaction.botMove(pressed, name, BotLevel.HARD)).isEmpty();
    }
    assertThat(hardMillis).isLessThan(easyMillis);
    assertThat(reaction.botsCanPlay()).isTrue();
    assertThat(reaction.botMove(round, new Nickname("Fritz"), BotLevel.HARD)).isEmpty();
  }
}
