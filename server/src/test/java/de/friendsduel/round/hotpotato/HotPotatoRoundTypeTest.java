package de.friendsduel.round.hotpotato;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.hotpotato.HotPotatoEffect.PotatoJumped;
import de.friendsduel.round.hotpotato.HotPotatoEffect.PotatoPopped;
import de.friendsduel.round.hotpotato.HotPotatoEffect.PotatoThrown;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Holding;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Over;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Popped;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class HotPotatoRoundTypeTest {

  static final Nickname ANNA = new Nickname("Anna");
  static final Nickname BEN = new Nickname("Ben");
  static final Nickname CARLA = new Nickname("Carla");
  static final Nickname DIRK = new Nickname("Dirk");

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-19T20:00:00Z");
  private static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final HotPotatoSettings SETTINGS = new HotPotatoSettings(3, 20);

  private final HotPotatoRoundType potato = new HotPotatoRoundType();

  private static Instant at(long millis) {
    return START.plusMillis(millis);
  }

  /** {@code holder} holds the potato since START; it pops at 31 s. */
  private static HotPotato held(Nickname holder, int taps) {
    return new HotPotato(
        SETTINGS,
        FOUR,
        7,
        Set.of(),
        1,
        new Holding(holder, taps, taps == 0 ? null : START, START, at(31_000), 0),
        List.of());
  }

  private RoundStep<HotPotato> act(
      HotPotato round, Nickname player, String text, Integer choice, long millis) {
    return potato.handle(
        round,
        new PlayerActed(player, RoundAction.SUGGEST, new RoundInput(text, choice), at(millis)));
  }

  private RoundStep<HotPotato> tap(HotPotato round, Nickname player, long millis) {
    return act(round, player, "tap", null, millis);
  }

  private RoundStep<HotPotato> throwTo(
      HotPotato round, Nickname player, Nickname target, long millis) {
    return act(round, player, "throw", round.everyone().indexOf(target), millis);
  }

  private void check(HotPotato round, Nickname player, String text, Nickname target) {
    potato.checkInput(
        round,
        player,
        RoundAction.SUGGEST,
        new RoundInput(text, target == null ? null : round.everyone().indexOf(target)));
  }

  private static Holding holding(HotPotato round) {
    return (Holding) round.phase();
  }

  private static List<Record> shown(RoundStep<HotPotato> step) {
    return step.effects().stream().map(e -> ((RoundEffect.ForEveryone) e).content()).toList();
  }

  @Test
  void aNewEntryHasThreePassesAndTwentyPoints() {
    assertThat(potato.defaultSettings()).isEqualTo(new HotPotatoSettings(3, 20));
    assertThat(potato.id()).isEqualTo("hotPotato");
    assertThat(potato.name()).isEqualTo("Heiße Kartoffel");
    assertThat(potato.offered()).isTrue();
  }

  @Test
  void invalidSettingsAreRejectedWithTheReason() {
    assertThatThrownBy(() -> new HotPotatoSettings(0, 20))
        .hasMessage("Die Zahl der Durchgänge muss zwischen 1 und 5 liegen.");
    assertThatThrownBy(() -> new HotPotatoSettings(6, 20)).isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> new HotPotatoSettings(3, 0))
        .hasMessage("Die Punkte müssen zwischen 1 und 100 liegen.");
    assertThatThrownBy(() -> new HotPotatoSettings(3, 101)).isInstanceOf(RejectionException.class);
  }

  @Test
  void withOneTeamEmptyTheRoundEndsAtOnceWithoutPoints() {
    HotPotato round =
        potato.start(SETTINGS, new RoundStart(Map.of(Team.RED, List.of(ANNA, BEN)), START, 7));

    assertThat(round.phase()).isInstanceOf(Over.class);
    assertThat(potato.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void theFirstPassStartsWithOneDrawnHolderAndASecretFuseOfTwentyToFortyFiveSeconds() {
    for (long seed = 0; seed < 50; seed++) {
      HotPotato round = potato.start(SETTINGS, new RoundStart(FOUR, START, seed));
      Holding holding = holding(round);
      assertThat(List.of(ANNA, BEN, CARLA, DIRK)).contains(holding.holder());
      assertThat(holding.taps()).isZero();
      assertThat(Duration.between(START, holding.popsAt()))
          .isBetween(Duration.ofSeconds(20), Duration.ofSeconds(45));
      assertThat(Duration.between(START, holding.popsAt()).toMillis() % 100).isZero();
      assertThat(potato.start(SETTINGS, new RoundStart(FOUR, START, seed))).isEqualTo(round);
    }
  }

  @Test
  void eightTapsAtAHumanPaceCoolThePotatoDown() {
    HotPotato round = held(BEN, 0);
    for (int i = 1; i <= 8; i++) {
      round = tap(round, BEN, i * 150L).state();
    }

    assertThat(holding(round).taps()).isEqualTo(8);
    assertThat(holding(round).cool()).isTrue();
    round = tap(round, BEN, 2_000).state();
    assertThat(holding(round).taps()).isEqualTo(8);
  }

  @Test
  void aTapLessThanEightyMillisecondsAfterTheLastDoesNotCount() {
    HotPotato round = held(BEN, 3);
    round = tap(round, BEN, 1_000).state();
    round = tap(round, BEN, 1_030).state();

    assertThat(holding(round).taps()).isEqualTo(4);
    assertThat(holding(round).lastTapAt()).isEqualTo(at(1_000));
  }

  @Test
  void onlyTheHolderMayTapAndThrow() {
    HotPotato round = held(BEN, 0);

    assertThat(potato.allows(round, BEN, RoundAction.SUGGEST)).isTrue();
    assertThat(potato.allows(round, CARLA, RoundAction.SUGGEST)).isFalse();
    assertThat(potato.allows(round, BEN, RoundAction.BUZZ)).isFalse();
    assertThat(tap(round, CARLA, 500).state()).isEqualTo(round);
    assertThatThrownBy(() -> check(round, CARLA, "tap", null))
        .hasMessage("Du hast die Kartoffel gerade nicht.");
    assertThatThrownBy(() -> check(round, BEN, "kick", null))
        .hasMessage("Diesen Spielzug gibt es nicht.");
  }

  @Test
  void aCoolPotatoGoesToTheChosenOpponentWhoStartsAtZero() {
    HotPotato round = held(BEN, 8);
    check(round, BEN, "throw", CARLA);

    RoundStep<HotPotato> step = throwTo(round, BEN, CARLA, 2_000);

    Holding now = holding(step.state());
    assertThat(now.holder()).isEqualTo(CARLA);
    assertThat(now.taps()).isZero();
    assertThat(now.heldSince()).isEqualTo(at(2_000));
    assertThat(now.popsAt()).isEqualTo(at(31_000));
    assertThat(shown(step)).containsExactly(new PotatoThrown("Ben", "Carla"));
  }

  @Test
  void aThrowBeforeCoolingDownIsRejectedWithTheTapsMissing() {
    HotPotato round = held(BEN, 5);

    assertThatThrownBy(() -> check(round, BEN, "throw", CARLA))
        .hasMessage("Erst abkühlen: noch 3× tippen.");
  }

  @Test
  void aThrowToTheOwnTeamOrNowhereIsRejected() {
    HotPotato round = held(BEN, 8);

    assertThatThrownBy(() -> check(round, BEN, "throw", ANNA))
        .hasMessage("Nur an einen Spieler des anderen Teams.");
    assertThatThrownBy(
            () -> potato.checkInput(round, BEN, RoundAction.SUGGEST, new RoundInput("throw", 9)))
        .hasMessage("Nur an einen Spieler des anderen Teams.");
    assertThatThrownBy(
            () -> potato.checkInput(round, BEN, RoundAction.SUGGEST, new RoundInput("throw", null)))
        .hasMessage("Nur an einen Spieler des anderen Teams.");
  }

  @Test
  void ofTwoThrowsInARowTheFirstCounts() {
    HotPotato round = throwTo(held(BEN, 8), BEN, CARLA, 2_000).state();

    assertThat(holding(round).holder()).isEqualTo(CARLA);
    assertThatThrownBy(() -> check(round, BEN, "throw", DIRK))
        .hasMessage("Du hast die Kartoffel gerade nicht.");
    assertThat(throwTo(round, BEN, DIRK, 2_010).state()).isEqualTo(round);
  }

  @Test
  void whenTheFuseRunsOutThePotatoPopsAtTheHolder() {
    HotPotato round = held(CARLA, 0);
    assertThat(potato.wakeUpAt(round)).contains(at(10_000));
    round = throwTo(held(DIRK, 8), DIRK, BEN, 25_000).state();
    round =
        throwTo(
                new HotPotato(
                    SETTINGS,
                    FOUR,
                    7,
                    Set.of(),
                    1,
                    new Holding(BEN, 8, at(26_000), at(25_000), at(31_000), 1),
                    List.of()),
                BEN,
                CARLA,
                27_000)
            .state();
    assertThat(potato.wakeUpAt(round)).contains(at(31_000));

    RoundStep<HotPotato> step = potato.handle(round, new WakeUp(at(31_000)));

    assertThat(step.state().phase()).isEqualTo(new Popped(CARLA, Team.BLUE, at(35_000)));
    assertThat(step.state().pops()).containsExactly(new Pop(CARLA, Team.BLUE));
    assertThat(shown(step)).containsExactly(new PotatoPopped("Carla", Team.BLUE, 20));
    assertThat(potato.wakeUpAt(step.state())).contains(at(35_000));
  }

  @Test
  void aThrowArrivingAfterThePopDoesNotCount() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            1,
            new Holding(CARLA, 8, at(29_000), at(25_000), at(31_000), 0),
            List.of());

    assertThat(throwTo(round, CARLA, BEN, 31_000).state()).isEqualTo(round);
    HotPotato popped = potato.handle(round, new WakeUp(at(31_000))).state();
    assertThat(((Popped) popped.phase()).holder()).isEqualTo(CARLA);
    assertThat(throwTo(popped, CARLA, BEN, 31_050).state()).isEqualTo(popped);
  }

  @Test
  void theTimeLimitStaysEmptySoNothingShowsTheFuse() {
    HotPotato round = potato.start(SETTINGS, new RoundStart(FOUR, START, 7));
    assertThat(potato.timeLimit(round)).isEmpty();
    HotPotato popped = potato.handle(round, new WakeUp(holding(round).popsAt())).state();
    assertThat(potato.timeLimit(popped)).isEmpty();
  }

  @Test
  void noViewHoldsAPointInTimeOrADuration() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            2,
            new Holding(ANNA, 6, at(3_100), at(2_000), at(33_400), 1),
            List.of(new Pop(CARLA, Team.BLUE)));
    HotPotato popped = potato.handle(round, new WakeUp(at(33_400))).state();
    HotPotato over = popped.in(new Over());
    for (HotPotato state : List.of(round, popped, over)) {
      for (Viewer viewer : List.of(new Viewer.Spectator(), new Viewer.Player(BEN, Team.RED))) {
        String json = JSON.writeValueAsString(potato.viewFor(state, viewer));
        assertThat(json)
            .doesNotContain("2026")
            .doesNotContain("33400")
            .doesNotContain("31.4")
            .doesNotContain("popsAt")
            .doesNotContain("heldSince");
      }
    }
  }

  @Test
  void theNextPassBeginsFourSecondsAfterThePopWithANewHolderAndFuse() {
    HotPotato round = potato.start(SETTINGS, new RoundStart(FOUR, START, 7));
    Instant popsAt = holding(round).popsAt();
    HotPotato popped = potato.handle(round, new WakeUp(popsAt)).state();

    assertThat(potato.handle(popped, new WakeUp(popsAt.plusMillis(3_999))).state())
        .isEqualTo(popped);
    HotPotato next = potato.handle(popped, new WakeUp(popsAt.plusSeconds(4))).state();

    assertThat(next.pass()).isEqualTo(2);
    Holding second = holding(next);
    assertThat(second.taps()).isZero();
    assertThat(second.heldSince()).isEqualTo(popsAt.plusSeconds(4));
    assertThat(Duration.between(second.heldSince(), second.popsAt()))
        .isBetween(Duration.ofSeconds(20), Duration.ofSeconds(45))
        .isEqualTo(PotatoDraw.fuse(7, 2));
  }

  @Test
  void afterThreePassesTheOtherTeamGetsThePointsForEveryPop() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            3,
            new Popped(DIRK, Team.BLUE, at(90_000)),
            List.of(new Pop(CARLA, Team.BLUE), new Pop(ANNA, Team.RED), new Pop(DIRK, Team.BLUE)));
    assertThat(potato.pointsOnceOver(round)).isEmpty();

    HotPotato over = potato.handle(round, new WakeUp(at(90_000))).state();

    assertThat(over.phase()).isInstanceOf(Over.class);
    assertThat(potato.wakeUpAt(over)).isEmpty();
    assertThat(potato.pointsOnceOver(over)).contains(Map.of(Team.RED, 40, Team.BLUE, 20));
  }

  @Test
  void anIdleHolderLosesThePotatoToADrawnOpponentAfterTenSeconds() {
    HotPotato round = throwTo(held(BEN, 8), BEN, DIRK, 2_000).state();
    assertThat(potato.wakeUpAt(round)).contains(at(12_000));

    RoundStep<HotPotato> step = potato.handle(round, new WakeUp(at(12_000)));

    Holding now = holding(step.state());
    assertThat(now.holder()).isIn(ANNA, BEN);
    assertThat(now.taps()).isZero();
    assertThat(now.popsAt()).isEqualTo(at(31_000));
    assertThat(shown(step)).containsExactly(new PotatoJumped("Dirk", now.holder().value()));
    assertThat(potato.handle(round, new WakeUp(at(12_000)))).isEqualTo(step);
  }

  @Test
  void anEarlyWakeUpChangesNothing() {
    HotPotato round = held(BEN, 2);
    assertThat(potato.handle(round, new WakeUp(at(9_999))).state()).isEqualTo(round);
  }

  @Test
  void poppingWinsOverJumping() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            1,
            new Holding(DIRK, 0, null, at(24_000), at(31_000), 1),
            List.of());
    assertThat(potato.wakeUpAt(round)).contains(at(31_000));
    HotPotato tie =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            1,
            new Holding(DIRK, 0, null, at(21_000), at(31_000), 1),
            List.of());
    assertThat(potato.wakeUpAt(tie)).contains(at(31_000));

    HotPotato popped = potato.handle(tie, new WakeUp(at(31_000))).state();

    assertThat(((Popped) popped.phase()).holder()).isEqualTo(DIRK);
  }

  @Test
  void aRemovedHolderPassesThePotatoToATeamMate() {
    RoundStep<HotPotato> step = potato.handle(held(CARLA, 5), new PlayerLeft(CARLA, at(3_000)));

    Holding now = holding(step.state());
    assertThat(now.holder()).isEqualTo(DIRK);
    assertThat(now.taps()).isZero();
    assertThat(shown(step)).containsExactly(new PotatoJumped("Carla", "Dirk"));
    HotPotatoView view = potato.viewFor(step.state(), new Viewer.Player(ANNA, Team.RED));
    assertThat(view.players())
        .contains(new HotPotatoView.HotPotatoPlayer("Carla", Team.BLUE, true));
  }

  @Test
  void aRemovedPlayerIsNoLongerATarget() {
    HotPotato round = potato.handle(held(BEN, 8), new PlayerLeft(CARLA, at(1_000))).state();

    assertThatThrownBy(() -> check(round, BEN, "throw", CARLA))
        .hasMessage("Nur an einen Spieler des anderen Teams.");
    for (int jumps = 0; jumps < 20; jumps++) {
      HotPotato idle =
          new HotPotato(
              SETTINGS,
              FOUR,
              jumps,
              round.removed(),
              1,
              new Holding(BEN, 0, null, START, at(31_000), jumps),
              List.of());
      assertThat(holding(potato.handle(idle, new WakeUp(at(10_000))).state()).holder())
          .isEqualTo(DIRK);
    }
  }

  @Test
  void whenATeamRunsEmptyTheRoundEndsWithThePointsOfFinishedPasses() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(CARLA),
            2,
            new Holding(DIRK, 0, null, at(40_000), at(70_000), 0),
            List.of(new Pop(DIRK, Team.BLUE)));

    HotPotato over = potato.handle(round, new PlayerLeft(DIRK, at(45_000))).state();

    assertThat(over.phase()).isInstanceOf(Over.class);
    assertThat(potato.pointsOnceOver(over)).contains(Map.of(Team.RED, 20, Team.BLUE, 0));
  }

  @Test
  void aRoundSurvivesARestartWithHolderTapsPassPopsAndTheSecretFuse() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            2,
            new Holding(ANNA, 6, at(3_100), at(2_000), at(33_400), 1),
            List.of(new Pop(CARLA, Team.BLUE)));

    HotPotato read = JSON.readValue(JSON.writeValueAsString(round), HotPotato.class);

    assertThat(read).isEqualTo(round);
    assertThat(potato.wakeUpAt(read)).isEqualTo(potato.wakeUpAt(round));
    HotPotato over = read.in(new Over());
    assertThat(JSON.readValue(JSON.writeValueAsString(over), HotPotato.class)).isEqualTo(over);
  }

  @Test
  void theViewShowsHolderTapsPopsAndTheLastPop() {
    HotPotato round =
        new HotPotato(
            SETTINGS,
            FOUR,
            7,
            Set.of(),
            2,
            new Holding(BEN, 5, at(3_100), at(2_000), at(33_400), 1),
            List.of(new Pop(CARLA, Team.BLUE)));

    HotPotatoView view = potato.viewFor(round, new Viewer.Player(CARLA, Team.BLUE));

    assertThat(view.phase()).isEqualTo("holding");
    assertThat(view.pass()).isEqualTo(2);
    assertThat(view.passes()).isEqualTo(3);
    assertThat(view.players())
        .extracting(HotPotatoView.HotPotatoPlayer::nickname)
        .containsExactly("Anna", "Ben", "Carla", "Dirk");
    assertThat(view.holder()).isEqualTo("Ben");
    assertThat(view.taps()).isEqualTo(5);
    assertThat(view.tapsNeeded()).isEqualTo(8);
    assertThat(view.bluePops()).isEqualTo(1);
    assertThat(view.redPops()).isZero();
    assertThat(view.me()).isEqualTo("Carla");
    assertThat(view.lastPop()).isNull();

    HotPotato popped = potato.handle(round, new WakeUp(at(33_400))).state();
    HotPotatoView after = potato.viewFor(popped, new Viewer.Spectator());
    assertThat(after.phase()).isEqualTo("popped");
    assertThat(after.holder()).isNull();
    assertThat(after.lastPop()).isEqualTo(new HotPotatoView.HotPotatoPop("Ben", Team.RED, 20));
    assertThat(after.me()).isNull();
  }
}
