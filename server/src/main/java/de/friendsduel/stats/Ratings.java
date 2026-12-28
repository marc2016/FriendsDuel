package de.friendsduel.stats;

import de.friendsduel.room.GameRating;
import de.friendsduel.room.Room;
import de.friendsduel.room.RoomListener;
import java.time.Clock;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Component;

/** Collects the stars that players give the games, for the site admin. */
@Component
public class Ratings implements RoomListener {

  private static final Logger LOG = LoggerFactory.getLogger(Ratings.class);

  private final RatingStore store;
  private final Clock clock;

  Ratings(RatingStore store, Clock clock) {
    this.store = store;
    this.clock = clock;
  }

  @Override
  public void changing(Room before, Room after) {
    GameRating rating = after.rating();
    if (rating == null || rating.equals(before.rating())) {
      return;
    }
    List<GameRating.Answer> known = answersSoFar(before.rating(), rating);
    rating.answers().stream()
        .filter(answer -> answer.stars() != null && !known.contains(answer))
        .forEach(answer -> add(rating.game(), answer.stars()));
  }

  public Map<String, GameScore> scoresByGame() {
    return store.scores().stream()
        .collect(Collectors.toUnmodifiableMap(GameScore::game, Function.identity()));
  }

  private static List<GameRating.Answer> answersSoFar(GameRating before, GameRating now) {
    return before != null && before.startedAt().equals(now.startedAt())
        ? before.answers()
        : List.of();
  }

  // The game goes before the statistics: what cannot be recorded does not count.
  private void add(String game, int stars) {
    try {
      store.add(game, stars, clock.instant());
    } catch (RuntimeException failure) {
      LOG.error("The rating of a game could not be recorded", failure);
    }
  }
}
