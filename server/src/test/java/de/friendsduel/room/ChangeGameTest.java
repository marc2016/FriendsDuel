package de.friendsduel.room;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import java.time.Instant;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** A room without a playlist, in which the room admin changes from game to game. */
class ChangeGameTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");
  private static final Instant START = Instant.EPOCH;

  @Test
  void aRoomWithoutAnyGameGetsItsFirstOne() {
    Room changed = changed(lobby(), "buzzForPoints", 10);

    assertThat(changed.phase()).isEqualTo(RoomPhase.LOBBY);
    assertThat(changed.playlist())
        .containsExactly(new PlaylistEntry("buzzForPoints", Map.of("points", 10), 1));
  }

  @Test
  void theSameGameOnceMoreKeepsItsSettings() {
    Room room = changed(lobby(), "buzzForPoints", 10).withMultiplierSetBy(ANNA, 0, 3);

    assertThat(changed(room, "buzzForPoints", 99).playlist()).isEqualTo(room.playlist());
  }

  @Test
  void aBreakOfTheOldGameDoesNotHoldUpTheNewOne() {
    Room paused =
        changed(lobby(), "buzzForPoints", 10)
            .startedBy(ANNA, START, 7, BuzzForPointsRound::start)
            .withNextRoundStartedBy(ANNA, START, BuzzForPointsRound::start)
            .pausedBy(ANNA, START);

    Room changed = changed(paused, "turnForPoints", 20);

    assertThat(changed.phase()).isEqualTo(RoomPhase.ROUND_BREAK);
    assertThat(changed.isPaused()).isFalse();
    assertThat(changed.match().evening()).isNotEqualTo(paused.match().evening());
  }

  @Test
  void whereThePlayersVoteTheGameIsNotChanged() {
    Room voting =
        lobby()
            .withGameChoiceSetBy(
                ANNA, new GameChoice(GameChooser.PLAYERS, VoteMethod.MAJORITY, 1, 3, 60));

    assertThatThrownBy(() -> changed(voting, "buzzForPoints", 10))
        .isInstanceOf(RejectionException.class);
  }

  @Test
  void onlyBotsGetTheNewLevel() {
    Room room =
        lobby().withBotAddedBy(ANNA, Team.BLUE, BotLevel.EASY).withBotsAtLevel(BotLevel.QUIZ_ACE);

    assertThat(room.hasThinkingBots()).isTrue();
    assertThat(room.players())
        .extracting(Player::bot)
        .containsExactly(null, null, BotLevel.QUIZ_ACE);
  }

  private static Room lobby() {
    return Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);
  }

  private static Room changed(Room room, String game, int points) {
    return room.withGameChangedBy(
        ANNA, game, Map.of("points", points), START.plusSeconds(60), 8, BuzzForPointsRound::start);
  }
}
