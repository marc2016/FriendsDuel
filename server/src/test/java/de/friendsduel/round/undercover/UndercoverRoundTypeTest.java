package de.friendsduel.round.undercover;

import static de.friendsduel.round.undercover.PlannedWordPairCatalog.COFFEE;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.ShowPace;
import de.friendsduel.round.SuspenseView.UncoveredAnswer;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.undercover.UndercoverChoices.UndercoverPackChoice;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverClueGiven;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverGuessAccepted;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverRevealed;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverUnmasked;
import de.friendsduel.round.undercover.UndercoverEffect.UndercoverVoted;
import de.friendsduel.round.undercover.UndercoverView.UndercoverClue;
import de.friendsduel.round.undercover.UndercoverView.UndercoverVote;
import de.friendsduel.undercover.UndercoverPack;
import java.time.Duration;
import java.time.Instant;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.LongStream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

class UndercoverRoundTypeTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final Instant START = Instant.parse("2026-12-18T20:00:00Z");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CARLA = new Nickname("Carla");
  private static final Nickname DIRK = new Nickname("Dirk");
  private static final Map<Team, List<Nickname>> FOUR =
      Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA, DIRK));
  private static final Viewer AS_ANNA = new Viewer.Player(ANNA, Team.RED);
  private static final Viewer AS_CARLA = new Viewer.Player(CARLA, Team.BLUE);
  private static final Viewer AS_DIRK = new Viewer.Player(DIRK, Team.BLUE);
  private static final Viewer SPECTATOR = new Viewer.Spectator();
  private static final UndercoverSettings DEFAULTS =
      new UndercoverSettings(2, null, null, 2, 30, 45, 20);
  private static final UndercoverSettings ONE_ROUND_OF_CLUES =
      new UndercoverSettings(2, null, null, 1, 30, 45, 20);

  private final PlannedWordPairCatalog catalog = new PlannedWordPairCatalog();
  private final UndercoverRoundType undercover = new UndercoverRoundType(catalog);

  /** Number of a player in votes: red then blue. */
  private static int numberOf(Nickname player) {
    return List.of(ANNA, BEN, CARLA, DIRK).indexOf(player);
  }

  private static long seedWithSpy(Nickname spy) {
    return LongStream.range(0, 1000)
        .filter(seed -> SpyDraw.spyOf(seed, 0, List.of(ANNA, BEN, CARLA, DIRK), null).equals(spy))
        .findFirst()
        .orElseThrow();
  }

  private UndercoverRound started(UndercoverSettings settings) {
    return undercover.start(settings, new RoundStart(FOUR, START, seedWithSpy(CARLA)));
  }

  private RoundStep<UndercoverRound> step(UndercoverRound round, RoundEvent event) {
    return undercover.handle(round, event);
  }

  private UndercoverRound act(
      UndercoverRound round, Nickname player, RoundAction action, RoundInput input, int second) {
    assertThat(undercover.allows(round, player, action)).as(player + " " + action).isTrue();
    undercover.checkInput(round, player, action, input);
    return step(round, new PlayerActed(player, action, input, START.plusSeconds(second))).state();
  }

  private UndercoverRound clue(UndercoverRound round, Nickname player, String text, int second) {
    return act(round, player, RoundAction.ANSWER, new RoundInput(text, null), second);
  }

  private UndercoverRound vote(
      UndercoverRound round, Nickname voter, Nickname suspect, int second) {
    return act(round, voter, RoundAction.SUGGEST, new RoundInput(null, numberOf(suspect)), second);
  }

  private UndercoverRound atClues(UndercoverSettings settings) {
    return step(started(settings), new TimeUp(START.plusSeconds(10))).state();
  }

  private UndercoverRound allCluesGiven() {
    UndercoverRound round = atClues(ONE_ROUND_OF_CLUES);
    round = clue(round, ANNA, "heiß", 12);
    round = clue(round, CARLA, "Tasse", 14);
    round = clue(round, BEN, "Frühstück", 16);
    return clue(round, DIRK, "morgens", 18);
  }

  private UndercoverRound carlaUnmasked() {
    UndercoverRound round = allCluesGiven();
    round = vote(round, ANNA, CARLA, 20);
    round = vote(round, BEN, CARLA, 21);
    round = vote(round, DIRK, CARLA, 22);
    return vote(round, CARLA, BEN, 23);
  }

  @Test
  void theVotesAreUncoveredOneByOneBeforeTheSpyIsUnmasked() {
    var unhurried =
        new UndercoverRoundType(
            catalog, new ShowPace(Duration.ZERO, Duration.ofSeconds(6), Duration.ZERO));
    UndercoverRound round = allCluesGiven();
    round = vote(round, ANNA, CARLA, 20);
    round = vote(round, BEN, CARLA, 21);
    round = vote(round, DIRK, CARLA, 22);
    var forBen = new RoundInput(null, numberOf(BEN));

    UndercoverRound suspense =
        unhurried
            .handle(
                round, new PlayerActed(CARLA, RoundAction.SUGGEST, forBen, START.plusSeconds(23)))
            .state();

    UndercoverView view = unhurried.viewFor(suspense, SPECTATOR);
    assertThat(view.phase()).isEqualTo("suspense");
    assertThat(view.unmasked()).isNull();
    assertThat(view.suspense().answers())
        .containsExactly(
            new UncoveredAnswer("Anna", Team.RED, "Carla"),
            new UncoveredAnswer("Ben", Team.RED, "Carla"),
            new UncoveredAnswer("Dirk", Team.BLUE, "Carla"),
            new UncoveredAnswer("Carla", Team.BLUE, "Ben"));

    UndercoverRound guessing =
        unhurried.handle(suspense, new TimeUp(START.plusSeconds(29))).state();

    assertThat(unhurried.viewFor(guessing, SPECTATOR).phase()).isEqualTo("guessing");
    assertThat(unhurried.viewFor(guessing, SPECTATOR).suspense()).isNull();
  }

  @Test
  void undercoverIsOfferedWhileTheCatalogNamesAPack() {
    assertThat(undercover.offered()).isTrue();
    catalog.names(new UndercoverPack("essen-trinken", "Essen & Trinken", 0));
    assertThat(undercover.offered()).isFalse();
  }

  @Test
  void aNewEntryPlays2PairsFromAllPacksWith2ClueRounds30Seconds45SecondsAnd20Points() {
    assertThat(undercover.defaultSettings()).isEqualTo(DEFAULTS);
    assertThat(undercover.id()).isEqualTo("undercover");
    assertThat(undercover.name()).isEqualTo("Undercover");
  }

  @Test
  void anUnknownPackIsRejectedAndAPackWithoutPairsIsKept() {
    catalog.names(
        new UndercoverPack("essen-trinken", "Essen & Trinken", 104),
        new UndercoverPack("knifflig", "Knifflig: feine Unterschiede", 0));

    assertThatThrownBy(() ->
            undercover.checkSettings(new UndercoverSettings(2, "gibtsnicht", "X", 2, 30, 45, 20)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es im Katalog nicht.");
    undercover.checkSettings(
        new UndercoverSettings(2, "knifflig", "Knifflig: feine Unterschiede", 2, 30, 45, 20));
    assertThat(undercover.settingsChoices())
        .contains(
            new UndercoverChoices(
                List.of(
                    new UndercoverPackChoice("essen-trinken", "Essen & Trinken", true),
                    new UndercoverPackChoice("knifflig", "Knifflig: feine Unterschiede", false))));
  }

  @Test
  void withFewerThan4PlayersTheRoundEndsAtOnceWithoutPointsAndWithoutTheCatalog() {
    UndercoverRound round =
        undercover.start(
            DEFAULTS,
            new RoundStart(
                Map.of(Team.RED, List.of(ANNA, BEN), Team.BLUE, List.of(CARLA)), START, 1));

    assertThat(undercover.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
    assertThat(catalog.picks).isZero();
    assertThat(catalog.markedAsAsked).isEmpty();
  }

  @Test
  void anEmptyCatalogEndsTheRoundAtOnce() {
    catalog.offers();

    assertThat(undercover.pointsOnceOver(started(DEFAULTS))).isPresent();
  }

  @Test
  void theRoundTakesItsPairsFromTheCatalogAndMarksThemAsked() {
    UndercoverRound round =
        started(new UndercoverSettings(2, "essen-trinken", "Essen & Trinken", 2, 30, 45, 20));

    assertThat(catalog.pickedPack).contains("essen-trinken");
    assertThat(catalog.markedAsAsked).containsExactly("uc-et-0001", "uc-et-0002");
    assertThat(undercover.timeLimit(round)).contains(new TimeLimit(START, START.plusSeconds(10)));
    assertThat(undercover.viewFor(round, AS_ANNA).phase()).isEqualTo("reading");
  }

  @Test
  void everyoneSeesOnlyTheirOwnWordAndTheSpectatorNone() {
    UndercoverRound round = started(DEFAULTS);

    assertThat(undercover.viewFor(round, AS_ANNA).ownWord()).isEqualTo("Kaffee");
    assertThat(undercover.viewFor(round, AS_CARLA).ownWord()).isEqualTo("Tee");
    assertThat(undercover.viewFor(round, SPECTATOR).ownWord()).isNull();
    assertThat(undercover.viewFor(round, AS_DIRK).ownWord()).isEqualTo("Kaffee");
  }

  @Test
  void beforeTheRevealNoViewNamesTheOtherWordTheSpyOrALaterPair() {
    UndercoverRound round = allCluesGiven();
    round = vote(round, ANNA, CARLA, 20);
    for (Viewer viewer : List.of(AS_ANNA, AS_CARLA, AS_DIRK, SPECTATOR)) {
      String json = JSON.writeValueAsString(undercover.viewFor(round, viewer));
      assertThat(json).doesNotContain("Wein").doesNotContain("Bier").doesNotContain("spy");
      if (viewer != AS_CARLA) {
        assertThat(json).doesNotContain("\"Tee\"");
      }
      if (viewer != AS_ANNA) {
        assertThat(json).doesNotContain("\"suspect\"").doesNotContain("ownVote\":\"Carla");
      }
    }
    assertThat(JSON.writeValueAsString(undercover.viewFor(round, AS_CARLA)))
        .doesNotContain("Kaffee");
    assertThat(JSON.writeValueAsString(undercover.viewFor(round, SPECTATOR)))
        .doesNotContain("Kaffee");
  }

  @Test
  void theViewsOfSpyAndMajorityHaveTheSameForm() {
    UndercoverRound round = atClues(DEFAULTS);
    UndercoverView spy = undercover.viewFor(round, AS_CARLA);
    UndercoverView majority = undercover.viewFor(round, AS_DIRK);

    assertThat(spy.ownWord()).isEqualTo("Tee");
    assertThat(majority.ownWord()).isEqualTo("Kaffee");
    assertThat(spy)
        .usingRecursiveComparison()
        .ignoringFields("ownWord", "ownNumber")
        .isEqualTo(majority);
  }

  @Test
  void cluesGoRoundOnePlayerOfEachTeamInTurn() {
    UndercoverRound round = atClues(DEFAULTS);
    assertThat(undercover.viewFor(round, AS_ANNA).atClue()).isEqualTo("Anna");
    assertThat(undercover.allows(round, DIRK, RoundAction.ANSWER)).isFalse();

    RoundStep<UndercoverRound> given =
        step(
            round,
            new PlayerActed(
                ANNA, RoundAction.ANSWER, new RoundInput("heiß", null), START.plusSeconds(15)));

    assertThat(given.effects())
        .containsExactly(new ForEveryone(new UndercoverClueGiven("Anna", "heiß")));
    UndercoverView view = undercover.viewFor(given.state(), AS_DIRK);
    assertThat(view.atClue()).isEqualTo("Carla");
    assertThat(view.clues()).containsExactly(List.of(new UndercoverClue("Anna", Team.RED, "heiß")));
    assertThat(undercover.timeLimit(given.state()))
        .contains(new TimeLimit(START.plusSeconds(15), START.plusSeconds(45)));
  }

  @Test
  void whenTheTimeRunsOutThePlayerStandsWithoutAClue() {
    UndercoverRound round = step(atClues(DEFAULTS), new TimeUp(START.plusSeconds(40))).state();

    UndercoverView view = undercover.viewFor(round, AS_ANNA);
    assertThat(view.clues()).containsExactly(List.of(new UndercoverClue("Anna", Team.RED, null)));
    assertThat(view.atClue()).isEqualTo("Carla");
  }

  @Test
  void afterTheLastClueOfTheLastRoundTheVotingBegins() {
    UndercoverRound round = atClues(DEFAULTS);
    round = clue(round, ANNA, "heiß", 12);
    round = clue(round, CARLA, "Tasse", 14);
    round = clue(round, BEN, "Frühstück", 16);
    round = clue(round, DIRK, "morgens", 18);
    assertThat(undercover.viewFor(round, AS_ANNA).clueRound()).isEqualTo(2);
    assertThat(undercover.viewFor(round, AS_ANNA).atClue()).isEqualTo("Anna");
    round = clue(round, ANNA, "Bohne", 20);
    round = clue(round, CARLA, "Blätter", 22);
    round = clue(round, BEN, "wach", 24);
    round = clue(round, DIRK, "Milch", 26);

    assertThat(undercover.viewFor(round, AS_ANNA).phase()).isEqualTo("voting");
    assertThat(undercover.timeLimit(round))
        .contains(new TimeLimit(START.plusSeconds(26), START.plusSeconds(71)));
    assertThat(undercover.viewFor(round, AS_ANNA).clues()).hasSize(2);
  }

  @Test
  void aClueWithTheOwnWordOrOver30CharactersIsRejected() {
    UndercoverRound round = atClues(DEFAULTS);

    for (String text : List.of("Kaffeebohne", "KAFFEE!")) {
      assertThatThrownBy(() ->
              undercover.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput(text, null)))
          .hasMessage("Der Hinweis darf dein Wort nicht enthalten.");
    }
    assertThatThrownBy(() ->
            undercover.checkInput(
                round, ANNA, RoundAction.ANSWER, new RoundInput("x".repeat(31), null)))
        .hasMessage("Der Hinweis ist zu lang.");
    undercover.checkInput(round, ANNA, RoundAction.ANSWER, new RoundInput("kein Tee", null));
  }

  @Test
  void everyoneVotesOnceNotForThemselvesAndTheVotingEndsWithTheLastVote() {
    UndercoverRound round = allCluesGiven();

    assertThatThrownBy(() ->
            undercover.checkInput(
                round, ANNA, RoundAction.SUGGEST, new RoundInput(null, numberOf(ANNA))))
        .hasMessage("Du kannst nicht für dich selbst stimmen.");
    assertThatThrownBy(
            () -> undercover.checkInput(round, ANNA, RoundAction.SUGGEST, new RoundInput(null, 9)))
        .hasMessage("Diesen Spieler gibt es nicht.");

    UndercoverRound voted = vote(round, ANNA, CARLA, 20);
    assertThat(undercover.allows(voted, ANNA, RoundAction.SUGGEST)).isFalse();
    assertThat(undercover.viewFor(voted, AS_ANNA).ownVote()).isEqualTo("Carla");
    assertThat(undercover.viewFor(voted, AS_DIRK).ownVote()).isNull();
    assertThat(undercover.viewFor(voted, SPECTATOR).voted()).containsExactly("Anna");

    RoundStep<UndercoverRound> last =
        step(
            vote(vote(voted, BEN, CARLA, 21), CARLA, BEN, 22),
            new PlayerActed(
                DIRK, RoundAction.SUGGEST, new RoundInput(null, 2), START.plusSeconds(23)));
    assertThat(last.effects())
        .containsExactly(
            new ForEveryone(new UndercoverVoted("Dirk")),
            new ForEveryone(new UndercoverUnmasked("Carla")));
    assertThat(undercover.viewFor(last.state(), SPECTATOR).unmasked()).isEqualTo("Carla");
    assertThat(undercover.viewFor(last.state(), SPECTATOR).phase()).isEqualTo("guessing");
    assertThat(undercover.allows(last.state(), CARLA, RoundAction.SUGGEST)).isTrue();
    assertThat(undercover.allows(last.state(), DIRK, RoundAction.SUGGEST)).isFalse();
  }

  @Test
  void aSpyWhoSurvivesWinsThePointsForHisTeam() {
    UndercoverRound round = allCluesGiven();
    round = vote(round, ANNA, CARLA, 20);
    round = vote(round, BEN, CARLA, 21);
    round = vote(round, CARLA, BEN, 22);
    RoundStep<UndercoverRound> revealed =
        step(
            round,
            new PlayerActed(
                DIRK, RoundAction.SUGGEST, new RoundInput(null, 1), START.plusSeconds(23)));

    assertThat(revealed.effects())
        .contains(
            new ForEveryone(
                new UndercoverRevealed(
                    "Carla", Team.BLUE, false, false, Map.of(Team.RED, 0, Team.BLUE, 20))));
    UndercoverView view = undercover.viewFor(revealed.state(), AS_ANNA);
    assertThat(view.reveal().civilianWord()).isEqualTo("Kaffee");
    assertThat(view.reveal().undercoverWord()).isEqualTo("Tee");
    assertThat(view.reveal().votes()).contains(new UndercoverVote("Anna", "Carla"));
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 20));
  }

  @Test
  void anUnmaskedSpyWhoGuessesWrongLetsTheTeamsScoreAndTheRoomAdminCanAcceptTheGuess() {
    UndercoverRound guessing = carlaUnmasked();
    assertThatThrownBy(() ->
            undercover.checkInput(
                guessing, CARLA, RoundAction.SUGGEST, new RoundInput("x".repeat(41), null)))
        .hasMessage("Der Tipp ist zu lang.");

    UndercoverRound round =
        act(guessing, CARLA, RoundAction.SUGGEST, new RoundInput("Espresso", null), 30);

    UndercoverView view = undercover.viewFor(round, AS_DIRK);
    assertThat(view.reveal().guess()).isEqualTo("Espresso");
    assertThat(view.reveal().guessRight()).isFalse();
    assertThat(view.reveal().points()).isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 20));
    assertThat(undercover.allows(round, DIRK, RoundAction.ACCEPT_ANSWER)).isTrue();

    RoundStep<UndercoverRound> accepted =
        step(
            round,
            new PlayerActed(
                ANNA, RoundAction.ACCEPT_ANSWER, RoundInput.none(), START.plusSeconds(32)));

    assertThat(accepted.effects())
        .containsExactly(
            new ForEveryone(
                new UndercoverGuessAccepted("Carla", Map.of(Team.RED, 0, Team.BLUE, 20))));
    UndercoverView after = undercover.viewFor(accepted.state(), AS_DIRK);
    assertThat(after.reveal().guessAccepted()).isTrue();
    assertThat(after.reveal().points()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 20));
    assertThat(after.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 20));
    assertThat(undercover.allows(accepted.state(), ANNA, RoundAction.ACCEPT_ANSWER)).isFalse();
    assertThat(undercover.timeLimit(accepted.state())).isEqualTo(undercover.timeLimit(round));
  }

  @Test
  void aRightGuessWinsThePointsForTheSpyAndCannotBeAccepted() {
    UndercoverRound round =
        act(carlaUnmasked(), CARLA, RoundAction.SUGGEST, new RoundInput("kaffe", null), 30);

    assertThat(undercover.viewFor(round, AS_ANNA).reveal().guessRight()).isTrue();
    assertThat(undercover.viewFor(round, AS_ANNA).reveal().points())
        .isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 20));
    assertThat(undercover.allows(round, ANNA, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void noGuessInTimeCountsAsWrongAndCannotBeAccepted() {
    UndercoverRound round = step(carlaUnmasked(), new TimeUp(START.plusSeconds(53))).state();

    assertThat(undercover.viewFor(round, AS_ANNA).reveal().guess()).isNull();
    assertThat(undercover.viewFor(round, AS_ANNA).reveal().points())
        .isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 20));
    assertThat(undercover.allows(round, ANNA, RoundAction.ACCEPT_ANSWER)).isFalse();
  }

  @Test
  void after15SecondsOfRevealTheNextPassBeginsWithANewSpyAndBlueBegins() {
    UndercoverRound revealed = step(carlaUnmasked(), new TimeUp(START.plusSeconds(53))).state();
    UndercoverRound next = step(revealed, new TimeUp(START.plusSeconds(68))).state();

    assertThat(next.currentPass().spy()).isNotEqualTo(CARLA);
    UndercoverView view = undercover.viewFor(next, AS_ANNA);
    assertThat(view.passNumber()).isEqualTo(2);
    assertThat(view.phase()).isEqualTo("reading");
    assertThat(view.players().getFirst().nickname()).isEqualTo("Carla");
    assertThat(view.clues()).isEmpty();
    assertThat(view.ownWord()).isIn("Bier", "Wein");
    assertThat(undercover.pointsOnceOver(next)).isEmpty();
  }

  @Test
  void afterTheLastPassTheRoundGivesTheSumOfItsPasses() {
    UndercoverRound round = step(carlaUnmasked(), new TimeUp(START.plusSeconds(53))).state();
    round = step(round, new TimeUp(START.plusSeconds(68))).state();
    Nickname spy = round.currentPass().spy();
    round = step(round, new TimeUp(START.plusSeconds(78))).state();
    for (int i = 0; i < 4; i++) {
      round = step(round, new TimeUp(START.plusSeconds(80 + i))).state();
    }
    round = step(round, new TimeUp(START.plusSeconds(100))).state();
    assertThat(undercover.viewFor(round, AS_ANNA).phase()).isEqualTo("revealing");
    round = step(round, new TimeUp(START.plusSeconds(115))).state();

    Team spyTeam = round.teamOf(spy);
    Map<Team, Integer> expected =
        spyTeam == Team.BLUE
            ? Map.of(Team.RED, 20, Team.BLUE, 40)
            : Map.of(Team.RED, 40, Team.BLUE, 20);
    assertThat(undercover.pointsOnceOver(round)).contains(expected);
  }

  @Test
  void aPlayerRemovedAtHisTurnPassesItOnAtOnce() {
    UndercoverRound round = clue(atClues(DEFAULTS), ANNA, "heiß", 12);
    round = clue(round, CARLA, "Tasse", 14);

    RoundStep<UndercoverRound> left = step(round, new PlayerLeft(BEN, START.plusSeconds(20)));

    assertThat(undercover.viewFor(left.state(), AS_ANNA).atClue()).isEqualTo("Dirk");
    assertThat(undercover.allows(left.state(), BEN, RoundAction.ANSWER)).isFalse();
    assertThat(undercover.timeLimit(left.state()))
        .contains(new TimeLimit(START.plusSeconds(20), START.plusSeconds(50)));
    UndercoverRound second = clue(left.state(), DIRK, "morgens", 22);
    assertThat(undercover.viewFor(second, AS_ANNA).atClue()).isEqualTo("Anna");
    second = clue(second, ANNA, "Bohne", 24);
    second = clue(second, CARLA, "Blätter", 26);
    assertThat(undercover.viewFor(second, AS_ANNA).atClue()).isEqualTo("Dirk");
  }

  @Test
  void votesOfAndForARemovedPlayerNoLongerCount() {
    UndercoverRound round = allCluesGiven();
    round = vote(round, ANNA, DIRK, 20);
    round = vote(round, BEN, ANNA, 21);
    round = vote(round, CARLA, ANNA, 22);

    UndercoverRound left = step(round, new PlayerLeft(DIRK, START.plusSeconds(23))).state();

    assertThat(undercover.allows(left, ANNA, RoundAction.SUGGEST)).isTrue();
    assertThat(undercover.viewFor(left, SPECTATOR).voted()).containsExactly("Ben", "Carla");
    RoundStep<UndercoverRound> done =
        step(
            left,
            new PlayerActed(
                ANNA, RoundAction.SUGGEST, new RoundInput(null, 2), START.plusSeconds(24)));
    assertThat(undercover.viewFor(done.state(), SPECTATOR).phase()).isNotEqualTo("voting");
  }

  @Test
  void removingTheSpyRevealsThePassWithoutPoints() {
    UndercoverRound round = clue(atClues(DEFAULTS), ANNA, "heiß", 12);

    UndercoverRound left = step(round, new PlayerLeft(CARLA, START.plusSeconds(13))).state();

    UndercoverView view = undercover.viewFor(left, AS_ANNA);
    assertThat(view.phase()).isEqualTo("revealing");
    assertThat(view.reveal().withoutPoints()).isTrue();
    assertThat(view.reveal().undercoverWord()).isEqualTo("Tee");
    assertThat(view.roundPoints()).isEqualTo(Map.of(Team.RED, 0, Team.BLUE, 0));
    UndercoverRound next = step(left, new TimeUp(START.plusSeconds(28))).state();
    assertThat(undercover.viewFor(next, AS_ANNA).passNumber()).isEqualTo(2);
  }

  @Test
  void withFewerThan3PlayersThePassIsRevealedWithoutPointsAndTheRoundEnds() {
    UndercoverRound round = atClues(DEFAULTS);
    round = step(round, new PlayerLeft(DIRK, START.plusSeconds(11))).state();
    assertThat(undercover.viewFor(round, AS_ANNA).phase()).isEqualTo("clue");

    round = step(round, new PlayerLeft(BEN, START.plusSeconds(12))).state();
    assertThat(undercover.viewFor(round, AS_ANNA).reveal().withoutPoints()).isTrue();
    round = step(round, new TimeUp(START.plusSeconds(27))).state();
    assertThat(undercover.pointsOnceOver(round)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void aLatePlayerGetsNoWordAndCannotAct() {
    UndercoverRound round = atClues(DEFAULTS);
    Nickname fritz = new Nickname("Fritz");

    assertThat(undercover.viewFor(round, new Viewer.Player(fritz, Team.RED)).ownWord()).isNull();
    assertThat(undercover.allows(round, fritz, RoundAction.ANSWER)).isFalse();
  }

  @Test
  void aRunningRoundIsTheSameAfterSavingAndReading() {
    UndercoverRound round = clue(atClues(DEFAULTS), ANNA, "heiß", 12);
    round = vote(allCluesGiven(), ANNA, CARLA, 20);

    UndercoverRound readBack =
        JSON.readValue(JSON.writeValueAsString(round), UndercoverRound.class);

    assertThat(readBack).isEqualTo(round);
    UndercoverRound revealed =
        act(carlaUnmasked(), CARLA, RoundAction.SUGGEST, new RoundInput("Espresso", null), 30);
    assertThat(JSON.readValue(JSON.writeValueAsString(revealed), UndercoverRound.class))
        .isEqualTo(revealed);
  }

  @Test
  void theRoundPlaysTheFirstPairOfTheCatalog() {
    assertThat(started(DEFAULTS).currentPass().pair()).isEqualTo(COFFEE);
  }

  @Test
  void aKnownPackUnderAnotherNameIsRejected() {
    catalog.names(new UndercoverPack("essen-trinken", "Essen & Trinken", 104));

    assertThatThrownBy(() ->
            undercover.checkSettings(
                new UndercoverSettings(2, "essen-trinken", "Getränke", 2, 30, 45, 20)))
        .isInstanceOf(RejectionException.class)
        .hasMessage("Dieses Paket gibt es nicht.");
  }

  @Test
  void anEmptyClueAnEmptyGuessAndAVoteWithoutAPlayerAreRejected() {
    assertThatThrownBy(() ->
            undercover.checkInput(
                atClues(DEFAULTS), ANNA, RoundAction.ANSWER, new RoundInput(null, null)))
        .hasMessage("Bitte gib einen Hinweis ein.");
    assertThatThrownBy(() ->
            undercover.checkInput(
                allCluesGiven(), ANNA, RoundAction.SUGGEST, new RoundInput(null, null)))
        .hasMessage("Diesen Spieler gibt es nicht.");
    UndercoverRound guessing = carlaUnmasked();
    for (String text : Arrays.asList(null, "", "   ")) {
      assertThatThrownBy(() ->
              undercover.checkInput(
                  guessing, CARLA, RoundAction.SUGGEST, new RoundInput(text, null)))
          .hasMessage("Bitte gib ein Wort ein.");
    }
  }

  @Test
  void anInputThatDoesNotFitThePhaseIsNeitherCheckedNorPlayed() {
    UndercoverRound clues = atClues(DEFAULTS);
    undercover.checkInput(clues, ANNA, RoundAction.SUGGEST, new RoundInput(null, null));
    undercover.checkInput(allCluesGiven(), ANNA, RoundAction.ANSWER, new RoundInput(null, null));

    for (RoundAction action : List.of(RoundAction.SUGGEST, RoundAction.ACCEPT_ANSWER)) {
      RoundStep<UndercoverRound> ignored =
          step(clues, new PlayerActed(ANNA, action, RoundInput.none(), START.plusSeconds(12)));
      assertThat(ignored.state()).isEqualTo(clues);
      assertThat(ignored.effects()).isEmpty();
      assertThat(undercover.allows(clues, ANNA, action)).isFalse();
    }
    assertThat(undercover.allows(clues, ANNA, RoundAction.BUZZ)).isFalse();
    assertThat(undercover.stateType()).isEqualTo(UndercoverRound.class);
  }

  @Test
  void aPlayerWhoIsNotTheSpyLeavingWhileReadingOrGuessingLetsThePassGoOn() {
    UndercoverRound reading =
        step(started(DEFAULTS), new PlayerLeft(DIRK, START.plusSeconds(5))).state();
    assertThat(undercover.viewFor(reading, AS_ANNA).phase()).isEqualTo("reading");
    assertThat(undercover.viewFor(reading, AS_ANNA).players())
        .extracting(player -> player.nickname())
        .doesNotContain("Dirk");

    UndercoverRound guessing =
        step(carlaUnmasked(), new PlayerLeft(ANNA, START.plusSeconds(25))).state();
    assertThat(undercover.viewFor(guessing, AS_CARLA).phase()).isEqualTo("guessing");
    assertThat(undercover.allows(guessing, CARLA, RoundAction.SUGGEST)).isTrue();
  }

  @Test
  void aPlayerLeavingDuringTheRevealOrAfterTheRoundChangesNoPoints() {
    UndercoverRound revealed = step(carlaUnmasked(), new TimeUp(START.plusSeconds(53))).state();
    RoundStep<UndercoverRound> leftAtReveal =
        step(revealed, new PlayerLeft(BEN, START.plusSeconds(55)));
    assertThat(leftAtReveal.effects()).isEmpty();
    UndercoverView view = undercover.viewFor(leftAtReveal.state(), AS_ANNA);
    assertThat(view.phase()).isEqualTo("revealing");
    assertThat(view.reveal().points()).isEqualTo(Map.of(Team.RED, 20, Team.BLUE, 20));

    UndercoverRound over =
        step(
                undercover.start(
                    DEFAULTS,
                    new RoundStart(
                        Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(CARLA)), START, 1)),
                new PlayerLeft(ANNA, START.plusSeconds(1)))
            .state();
    assertThat(undercover.pointsOnceOver(over)).contains(Map.of(Team.RED, 0, Team.BLUE, 0));
  }

  @Test
  void whenTheLastPlayerWhoHasNotVotedLeavesTheVotingEnds() {
    UndercoverRound round = allCluesGiven();
    round = vote(round, ANNA, CARLA, 20);
    round = vote(round, BEN, CARLA, 21);
    round = vote(round, CARLA, BEN, 22);

    RoundStep<UndercoverRound> left = step(round, new PlayerLeft(DIRK, START.plusSeconds(23)));

    assertThat(left.effects()).contains(new ForEveryone(new UndercoverUnmasked("Carla")));
    assertThat(undercover.viewFor(left.state(), SPECTATOR).phase()).isEqualTo("guessing");
  }
}
