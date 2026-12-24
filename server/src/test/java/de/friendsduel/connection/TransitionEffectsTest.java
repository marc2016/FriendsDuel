package de.friendsduel.connection;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.mock;

import de.friendsduel.room.EveningOrder;
import de.friendsduel.room.MatchEffect;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Room;
import de.friendsduel.room.Team;
import de.friendsduel.round.Round;
import de.friendsduel.round.RoundStarter;
import de.friendsduel.round.RoundType;
import java.time.Instant;
import java.util.Map;
import java.util.Optional;
import org.junit.jupiter.api.Test;

class TransitionEffectsTest {

  private static final Nickname ANNA = new Nickname("Anna");
  private static final Nickname BEN = new Nickname("Ben");

  private static final RoundStarter ENDLESS_ROUNDS =
      (entry, start) -> new Round<>(endlessRound(), "running");

  @Test
  void theFirstRoundStartsOnlyOnceItsCardIsAcceptedNotWithTheStartOfTheEvening() {
    Room lobby = lobbyOfAnnaInRedAndBenInBlueWithRounds(2);
    Room card = lobby.startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS);

    Room firstRound =
        card.withReadyDeclaredBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS)
            .withReadyDeclaredBy(BEN, Instant.EPOCH, ENDLESS_ROUNDS);

    assertThat(TransitionEffects.between(lobby, card)).isEmpty();
    assertThat(TransitionEffects.between(card, firstRound))
        .containsExactly(new MatchEffect.RoundStarted(1, 2));
  }

  @Test
  void aRoomInAnotherRoundThanBeforeStartedThatRound() {
    Room firstRound =
        lobbyOfAnnaInRedAndBenInBlueWithRounds(3)
            .startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS);
    Room secondRound =
        firstRound
            .withRoundSkippedBy(ANNA, Instant.EPOCH)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS);

    assertThat(TransitionEffects.between(firstRound, secondRound))
        .containsExactly(new MatchEffect.RoundStarted(2, 3));
  }

  @Test
  void theEndOfTheIntroStartsNoRound() {
    Room lobby = lobbyOfAnnaInRedAndBenInBlueWithRounds(2);
    Room inIntro = lobby.startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS, true);
    Room afterIntro = inIntro.withIntroEndedIfDue(inIntro.introEndsAt().orElseThrow()).room();

    assertThat(TransitionEffects.between(lobby, inIntro)).isEmpty();
    assertThat(TransitionEffects.between(inIntro, afterIntro)).isEmpty();
  }

  @Test
  void theEndOfTheLeadOpensTheCardAndStartsNoRound() {
    Room inLead =
        lobbyOfAnnaInRedAndBenInBlueWithRounds(2)
            .withEveningOrderSetBy(ANNA, EveningOrder.WHEEL)
            .startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS);
    Room card = inLead.withLeadEndedIfDue(inLead.leadEndsAt().orElseThrow()).room();

    assertThat(TransitionEffects.between(inLead, card)).isEmpty();
  }

  @Test
  void resumingThePausedRoundStartsNoRound() {
    Room paused =
        lobbyOfAnnaInRedAndBenInBlueWithRounds(1)
            .startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS)
            .pausedBy(ANNA, Instant.EPOCH);

    Room resumed = paused.resumedBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS).room();

    assertThat(TransitionEffects.between(paused, resumed)).isEmpty();
  }

  @Test
  void theEndOfTheLastRoundFinishesTheEveningWithTheTeamAheadAsWinner() {
    Room lastRound =
        lobbyOfAnnaInRedAndBenInBlueWithRounds(1)
            .startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS)
            .withScoreCorrectedBy(ANNA, Team.RED, 10)
            .room();

    Room result = lastRound.withRoundSkippedBy(ANNA, Instant.EPOCH);

    assertThat(TransitionEffects.between(lastRound, result))
        .containsExactly(new MatchEffect.EveningFinished(Optional.of(Team.RED)));
  }

  @Test
  void theEndOfTheLastRoundWithBothTeamsEqualFinishesTheEveningWithoutWinner() {
    Room lastRound =
        lobbyOfAnnaInRedAndBenInBlueWithRounds(1)
            .startedBy(ANNA, Instant.EPOCH, 7, ENDLESS_ROUNDS)
            .withNextRoundStartedBy(ANNA, Instant.EPOCH, ENDLESS_ROUNDS);

    Room result = lastRound.withRoundSkippedBy(ANNA, Instant.EPOCH);

    assertThat(TransitionEffects.between(lastRound, result))
        .containsExactly(new MatchEffect.EveningFinished(Optional.empty()));
  }

  private static Room lobbyOfAnnaInRedAndBenInBlueWithRounds(int rounds) {
    Room room = Room.openedBy("ABCDE", ANNA, Team.RED).joinedBy(BEN, Team.BLUE);
    for (int round = 0; round < rounds; round++) {
      room = room.withPlaylistEntryAddedBy(ANNA, "endless", Map.of());
    }
    return room;
  }

  // Unstubbed, a round type tells of no points and no time limit, so its round never ends.
  @SuppressWarnings("unchecked")
  private static RoundType<Record, String> endlessRound() {
    return mock(RoundType.class);
  }
}
