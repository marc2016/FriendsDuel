package de.friendsduel.room;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

/**
 * The moment after a game in which its players rate it. It stays with the room, closed, until the
 * next game starts.
 *
 * @param game the round type of the game that is over
 */
public record GameRating(
    String game, Instant startedAt, Instant endsAt, List<Answer> answers, boolean closed) {

  private static final int MOST_STARS = 5;

  /** What a player answered; without stars they did not want to rate the game. */
  public record Answer(Nickname player, @Nullable Integer stars) {}

  static GameRating openedAt(Instant now, String game, RatingSettings settings) {
    return new GameRating(
        game, now, now.plus(Duration.ofSeconds(settings.seconds())), List.of(), false);
  }

  GameRating withAnswer(Nickname player, @Nullable Integer stars) {
    if (stars != null && (stars < 1 || stars > MOST_STARS)) {
      throw new RejectionException("Bitte gib 1 bis %d Sterne.".formatted(MOST_STARS));
    }
    if (hasAnswerOf(player)) {
      throw new RejectionException("Du hast dieses Spiel schon bewertet.");
    }
    return new GameRating(
        game,
        startedAt,
        endsAt,
        Stream.concat(answers.stream(), Stream.of(new Answer(player, stars))).toList(),
        closed);
  }

  GameRating closedNow() {
    return new GameRating(game, startedAt, endsAt, answers, true);
  }

  boolean hasAnswerOf(Nickname player) {
    return answers.stream().anyMatch(answer -> answer.player().equals(player));
  }
}
