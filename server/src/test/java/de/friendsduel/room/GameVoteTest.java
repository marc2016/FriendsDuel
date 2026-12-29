package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.UnaryOperator;
import java.util.stream.LongStream;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;

/** The players vote for the games of the evening before it starts. */
class GameVoteTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Nickname CLEO = new Nickname("Cleo");
  private static final Instant START = Instant.EPOCH;
  private static final Map<String, Object> POINTS = Map.of("points", 10);
  private static final List<PlaylistEntry> CANDIDATES =
      Stream.of("quiz", "snakes", "tower", "taboo")
          .map(game -> new PlaylistEntry(game, POINTS, 1))
          .toList();

  @Test
  void theRoomAdminChoosesTheGamesUnlessSetOtherwise() {
    Room room = lobby();

    assertThat(room.choice().chooser()).isEqualTo(GameChooser.ADMIN);
    assertThat(room.startsWithAVote()).isFalse();
    assertThatThrownBy(() -> room.startedBy(ANNA, START, 7, BuzzForPointsRound::start))
        .hasMessage("Für den Abend ist mindestens eine Runde nötig.");
    assertThatThrownBy(() -> room.withVoteOpenedBy(ANNA, CANDIDATES, START, 7))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void onlyTheRoomAdminSetsTheChoiceAndOnlyInTheLobby() {
    var choice = majority(2);

    assertThatThrownBy(() -> lobby().withGameChoiceSetBy(BEN, choice))
        .hasMessage("Das darf nur der Raum-Admin.");
    assertThatThrownBy(() -> voting(choice).withGameChoiceSetBy(ANNA, choice))
        .hasMessage("Während der Abstimmung lässt sich das nicht ändern.");
  }

  @Test
  void valuesOutsideTheirLimitsAreRejected() {
    Stream.of(
            new GameChoice(null, VoteMethod.WISH, 3, 3, 60),
            new GameChoice(GameChooser.PLAYERS, null, 3, 3, 60),
            new GameChoice(GameChooser.PLAYERS, VoteMethod.WISH, 0, 3, 60),
            new GameChoice(GameChooser.PLAYERS, VoteMethod.WISH, 11, 3, 60),
            new GameChoice(GameChooser.PLAYERS, VoteMethod.WISH, 3, 1, 60),
            new GameChoice(GameChooser.PLAYERS, VoteMethod.WISH, 3, 6, 60),
            new GameChoice(GameChooser.PLAYERS, VoteMethod.WISH, 3, 3, 14),
            new GameChoice(GameChooser.PLAYERS, VoteMethod.WISH, 3, 3, 301))
        .forEach(choice ->
            assertThatThrownBy(() -> lobby().withGameChoiceSetBy(ANNA, choice))
                .isInstanceOf(RejectionException.class));
  }

  @Test
  void withAnEmptyPlaylistTheVoteOpensAndTheWinnersBecomeTheEvening() {
    Room voting = voting(majority(1));
    assertThat(voting.phase()).isEqualTo(RoomPhase.VOTE);

    Room closed =
        voting
            .withVotesBy(ANNA, List.of("tower"), true, START)
            .withVotesBy(BEN, List.of("quiz"), true, START)
            .withVotesBy(CLEO, List.of("tower"), true, START);
    assertThat(closed.phase()).isEqualTo(RoomPhase.VOTE);
    assertThat(closed.vote().winners()).containsExactly("tower");

    Room evening = closed.startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    assertThat(evening.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(gamesOf(evening)).containsExactly("tower");
  }

  @Test
  void gamesOfTheRoomAdminComeFirstAndOnlyTheyStayForTheNextEvening() {
    Room evening =
        voting(majority(1), room -> room.withPlaylistEntryAddedBy(ANNA, "fixed", POINTS))
            .withVotesBy(BEN, List.of("quiz"), false, START)
            .withVoteClosedBy(ANNA, START)
            .startedBy(ANNA, START, 7, BuzzForPointsRound::start);
    assertThat(gamesOf(evening)).containsExactly("fixed", "quiz");

    Room result = evening;
    while (result.phase() != RoomPhase.RESULT) {
      result =
          result
              .withNextRoundStartedBy(ANNA, START, BuzzForPointsRound::start)
              .withRoundSkippedBy(ANNA, START);
    }
    Room lobby = result.withNewEveningPreparedBy(ANNA);
    assertThat(lobby.phase()).isEqualTo(RoomPhase.LOBBY);
    assertThat(gamesOf(lobby)).containsExactly("fixed");
    assertThat(lobby.startsWithAVote()).isTrue();
  }

  @Test
  void byWishEveryGameNamedIsPlayedOnceTheMostWantedFirst() {
    assertThat(
            winners(
                choice(VoteMethod.WISH, 1), List.of("quiz"), List.of("taboo"), List.of("taboo")))
        .containsExactly("taboo", "quiz");
  }

  @Test
  void severalVotesMayGoToOneGame() {
    assertThat(
            winners(
                choice(VoteMethod.SPREAD, 2),
                List.of("snakes", "snakes", "snakes"),
                List.of("quiz", "tower"),
                List.of("quiz")))
        .containsExactly("snakes", "quiz");
  }

  @Test
  void aTieIsDecidedByChance() {
    assertThat(
            LongStream.range(0, 50)
                .mapToObj(seed ->
                    winners(seed, majority(1), List.of("quiz"), List.of("taboo"), List.of()))
                .distinct())
        .containsExactlyInAnyOrder(List.of("quiz"), List.of("taboo"));
  }

  @Test
  void theDrawPicksAnyGameWithATicketOnceAndFavoursThoseWithMore() {
    List<List<String>> draws =
        LongStream.range(0, 300)
            .mapToObj(seed ->
                winners(
                    seed,
                    choice(VoteMethod.LOTTERY, 1),
                    List.of("quiz", "quiz", "quiz"),
                    List.of("quiz", "quiz"),
                    List.of("tower")))
            .toList();

    assertThat(draws).contains(List.of("quiz"), List.of("tower")).doesNotContain(List.of("taboo"));
    assertThat(draws.stream().filter(List.of("quiz")::equals).count()).isGreaterThan(200);
    assertThat(
            winners(
                choice(VoteMethod.LOTTERY, 5),
                List.of("quiz", "quiz"),
                List.of("tower"),
                List.of()))
        .containsExactlyInAnyOrder("quiz", "tower");
  }

  @Test
  void withoutAnyVoteChancePicksTheGames() {
    assertThat(winners(majority(3), List.of(), List.of(), List.of()))
        .hasSize(3)
        .doesNotHaveDuplicates();
  }

  @Test
  void votesBeyondTheLimitOrForOtherGamesAreRejected() {
    Room majority = voting(majority(1));
    Room spread = voting(choice(VoteMethod.SPREAD, 1));

    assertThatThrownBy(() -> majority.withVotesBy(BEN, List.of("quiz", "tower"), false, START))
        .hasMessage("Du hast nur eine Stimme.");
    assertThatThrownBy(
            () -> spread.withVotesBy(BEN, List.of("quiz", "quiz", "quiz", "quiz"), false, START))
        .hasMessage("Du hast nur 3 Stimmen.");
    assertThatThrownBy(() -> majority.withVotesBy(BEN, List.of("chess"), false, START))
        .hasMessage("Dieses Spiel steht nicht zur Wahl.");
    assertThatThrownBy(() -> majority.withVotesBy(BEN, null, false, START))
        .isInstanceOf(RejectionException.class);
    assertThatThrownBy(() -> lobby().withVotesBy(BEN, List.of("quiz"), false, START))
        .hasMessage("Gerade läuft keine Abstimmung.");
  }

  @Test
  void aLaterVoteReplacesTheEarlierOne() {
    Room room =
        voting(majority(1))
            .withVotesBy(BEN, List.of("quiz"), true, START)
            .withVotesBy(BEN, List.of("tower"), false, START);

    assertThat(room.vote().votesFor("quiz")).isZero();
    assertThat(room.vote().votesFor("tower")).isEqualTo(1);
    assertThat(room.vote().isDone(BEN)).isFalse();
  }

  @Test
  void theVoteClosesOnceItsTimeIsUp() {
    Room room = voting(majority(1));
    Instant end = START.plusSeconds(60);

    assertThat(room.voteEndsAt()).contains(end);
    assertThat(room.withVoteClosedIfDue(end.minusMillis(1)).room()).isEqualTo(room);
    assertThat(room.withVoteClosedIfDue(end).room().vote().isClosed()).isTrue();
  }

  @Test
  void whoIsAwayLeavesOrIsRemovedHoldsNobodyUp() {
    Room waitingForCleo =
        voting(majority(1))
            .withVotesBy(ANNA, List.of("quiz"), true, START)
            .withVotesBy(BEN, List.of("quiz"), true, START)
            .withVotesBy(CLEO, List.of("tower"), false, START);
    assertThat(waitingForCleo.vote().isClosed()).isFalse();

    Room away = waitingForCleo.withPlayerAway(CLEO, START);
    assertThat(away.vote().isClosed()).isTrue();
    assertThat(away.vote().votesFor("tower")).isEqualTo(1);

    Room left = waitingForCleo.leftBy(CLEO, START, BuzzForPointsRound::start).room();
    assertThat(left.vote().isClosed()).isTrue();
    assertThat(left.vote().votesFor("tower")).isZero();

    Room removed =
        waitingForCleo.withPlayerRemovedBy(ANNA, CLEO, START, BuzzForPointsRound::start).room();
    assertThat(removed.vote().isClosed()).isTrue();
  }

  @Test
  void aBotHoldsNobodyUp() {
    Room room =
        voting(majority(1), lobby -> lobby.withBotAddedBy(ANNA, Team.RED, BotLevel.EASY))
            .withVotesBy(ANNA, List.of("quiz"), true, START)
            .withVotesBy(BEN, List.of("quiz"), true, START)
            .withVotesBy(CLEO, List.of(), true, START);

    assertThat(room.vote().isClosed()).isTrue();
  }

  @Test
  void onlyTheRoomAdminClosesOrCancelsTheVote() {
    Room room = voting(majority(1));

    assertThatThrownBy(() -> room.withVoteClosedBy(BEN, START))
        .hasMessage("Das darf nur der Raum-Admin.");
    assertThatThrownBy(() -> room.withVoteCancelledBy(BEN))
        .hasMessage("Das darf nur der Raum-Admin.");
    assertThatThrownBy(() -> room.startedBy(ANNA, START, 7, BuzzForPointsRound::start))
        .hasMessage("Die Abstimmung läuft noch.");
    Room closed = room.withVoteClosedBy(ANNA, START);
    assertThatThrownBy(() -> closed.withVoteClosedBy(ANNA, START))
        .hasMessage("Die Abstimmung ist schon vorbei.");
    assertThatThrownBy(() -> closed.withVotesBy(BEN, List.of(), true, START))
        .hasMessage("Die Abstimmung ist schon vorbei.");
    Room cancelled = room.withVoteCancelledBy(ANNA);
    assertThat(cancelled.phase()).isEqualTo(RoomPhase.LOBBY);
    assertThat(cancelled.playlist()).isEmpty();
  }

  @Test
  void theEveningStartsByItselfOnlyWhenTheShowGoesOnByItself() {
    Room automatic = voting(majority(1)).withVoteClosedBy(ANNA, START);
    Instant due = START.plus(Room.VOTE_RESULT);

    assertThat(automatic.votedEveningStartsAt()).contains(due);
    assertThat(startedIfDue(automatic, due.minusMillis(1)).phase()).isEqualTo(RoomPhase.VOTE);
    assertThat(startedIfDue(automatic, due).phase()).isEqualTo(RoomPhase.ROUND_BREAK);

    Room manual = automatic.withShowAdvance(ShowAdvance.MANUAL);
    assertThat(manual.votedEveningStartsAt()).isEmpty();
    assertThat(startedIfDue(manual, due.plusSeconds(60)).phase()).isEqualTo(RoomPhase.VOTE);
  }

  @Test
  void withATeamMissingTheEveningWaitsForTheRoomAdmin() {
    Room room = voting(majority(1)).withVoteClosedBy(ANNA, START).withPlayerAway(BEN, START);

    assertThat(startedIfDue(room, START.plus(Room.VOTE_RESULT)).phase()).isEqualTo(RoomPhase.VOTE);
  }

  @Test
  void aRestartEndsARunningVoteInTheLobby() {
    Room restarted = voting(majority(1)).restartedAt(START, START.plusSeconds(5));

    assertThat(restarted.phase()).isEqualTo(RoomPhase.LOBBY);
    assertThat(restarted.choice()).isEqualTo(majority(1));
  }

  private static Room startedIfDue(Room room, Instant now) {
    return room.withVotedEveningStartedIfDue(now, 7, BuzzForPointsRound::start, false).room();
  }

  private static List<String> winners(
      GameChoice choice, List<String> anna, List<String> ben, List<String> cleo) {
    return winners(7, choice, anna, ben, cleo);
  }

  private static List<String> winners(
      long seed, GameChoice choice, List<String> anna, List<String> ben, List<String> cleo) {
    return lobby()
        .withGameChoiceSetBy(ANNA, choice)
        .withVoteOpenedBy(ANNA, CANDIDATES, START, seed)
        .withVotesBy(ANNA, anna, true, START)
        .withVotesBy(BEN, ben, true, START)
        .withVotesBy(CLEO, cleo, true, START)
        .vote()
        .winners();
  }

  private static GameChoice majority(int games) {
    return choice(VoteMethod.MAJORITY, games);
  }

  private static GameChoice choice(VoteMethod method, int games) {
    return new GameChoice(GameChooser.PLAYERS, method, games, 3, 60);
  }

  private static Room voting(GameChoice choice) {
    return voting(choice, UnaryOperator.identity());
  }

  private static Room voting(GameChoice choice, UnaryOperator<Room> prepared) {
    return prepared
        .apply(lobby())
        .withGameChoiceSetBy(ANNA, choice)
        .withVoteOpenedBy(ANNA, CANDIDATES, START, 7);
  }

  private static Room lobby() {
    return Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE).joinedBy(CLEO, Team.RED);
  }

  private static List<String> gamesOf(Room room) {
    return room.playlist().stream().map(PlaylistEntry::roundType).toList();
  }
}
