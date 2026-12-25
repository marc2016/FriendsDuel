package de.friendsduel.round.posterround;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.posterround.PosterRound.Answering;
import de.friendsduel.round.posterround.PosterRound.Guesses;
import de.friendsduel.round.posterround.PosterRound.Playing;
import de.friendsduel.round.posterround.PosterRound.Poster;
import de.friendsduel.round.posterround.PosterRound.Revealing;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

class PosterRoundBotTest {

  private static final Nickname BYTE = new Nickname("Byte");
  private static final Nickname ANNA = new Nickname("Anna");
  private static final Instant START = Instant.parse("2026-12-18T20:00:00Z");
  private static final PosterRoundSettings SETTINGS =
      new PosterRoundSettings(
          2,
          PosterReveal.PIXELS,
          30,
          false,
          20,
          4,
          PosterMovies.POPULAR,
          null,
          null,
          PosterSource.TMDB);
  private static final List<Poster> POSTERS =
      List.of(
          new Poster(1, "Der Pate", "The Godfather", "/a.jpg", List.of(), 1, List.of()),
          new Poster(
              2, "Zurück in die Zukunft", "Back to the Future", "/b.jpg", List.of(), 2, List.of()));

  @Test
  void aHardBotBuzzesEarlierThanAnEasyOne() {
    assertThat(averageBuzzAfter(BotLevel.HARD)).isLessThan(averageBuzzAfter(BotLevel.MEDIUM));
    assertThat(averageBuzzAfter(BotLevel.MEDIUM)).isLessThan(averageBuzzAfter(BotLevel.EASY));
  }

  @Test
  void aBotLockedOutAfterAWrongTitleDoesNotBuzzAgain() {
    var revealing = new Revealing(START, 0, false, Guesses.NONE.wrong(BYTE, "Titanic"));

    assertThat(PosterRoundBot.moveOf(playing(revealing), BYTE, BotLevel.HARD)).isEmpty();
  }

  @Test
  void aHardBotNamesTheTitleMoreOftenThanAnEasyOne() {
    assertThat(hits(BotLevel.HARD)).isGreaterThan(hits(BotLevel.MEDIUM));
    assertThat(hits(BotLevel.MEDIUM)).isGreaterThan(hits(BotLevel.EASY));
  }

  @Test
  void theSameStateGivesTheSameMove() {
    Playing state = answering(START);

    assertThat(PosterRoundBot.moveOf(state, BYTE, BotLevel.MEDIUM))
        .isEqualTo(PosterRoundBot.moveOf(state, BYTE, BotLevel.MEDIUM));
  }

  @Test
  void aBotDoesNotAnswerForAnotherPlayer() {
    assertThat(PosterRoundBot.moveOf(answering(START), ANNA, BotLevel.MEDIUM)).isEmpty();
  }

  private static double averageBuzzAfter(BotLevel level) {
    long total = 0;
    for (int poster = 0; poster < 200; poster++) {
      Instant start = START.plusSeconds(poster * 100L);
      BotMove move =
          PosterRoundBot.moveOf(playing(new Revealing(start, 0, false, Guesses.NONE)), BYTE, level)
              .orElseThrow();
      assertThat(move.action()).isEqualTo(RoundAction.BUZZ);
      total += Duration.between(start, move.at()).toMillis();
    }
    return total / 200.0;
  }

  private static int hits(BotLevel level) {
    int hits = 0;
    for (int poster = 0; poster < 300; poster++) {
      BotMove move =
          PosterRoundBot.moveOf(answering(START.plusSeconds(poster * 100L)), BYTE, level)
              .orElseThrow();
      assertThat(move.action()).isEqualTo(RoundAction.ANSWER);
      if (move.input().text().equals("Der Pate")) {
        hits++;
      }
    }
    return hits;
  }

  private static Playing answering(Instant at) {
    return playing(
        new Answering(
            BYTE, Team.BLUE, at, 2, false, new TimeLimit(at, at.plusSeconds(15)), Guesses.NONE));
  }

  private static Playing playing(PosterRound.Phase phase) {
    return new Playing(
        SETTINGS,
        Map.of(Team.RED, List.of(ANNA), Team.BLUE, List.of(BYTE)),
        POSTERS,
        0,
        phase,
        Map.of());
  }
}
