package de.friendsduel.round.cardgolf;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.cardgolf.CardGolfPhase.Playing;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Optional;
import java.util.stream.IntStream;

/**
 * A bot plans its whole hand ahead: the higher its level, the more often it plays the best stroke
 * instead of one that costs it about a stroke more.
 */
final class CardGolfBot {

  private static final Duration TYPICAL_THINKING = Duration.ofSeconds(6);

  /** What an average card is worth on the way to the cup once the known cards are played. */
  private static final double FIELDS_PER_UNKNOWN_CARD = 3;

  /** How many strokes more than the best one a slip costs at most. */
  private static final double COST_OF_A_SLIP = 1.2;

  /** Between two equally short ways, a bot keeps the higher cards for the next hole. */
  private static final double WORTH_OF_A_CARD = 0.02;

  private CardGolfBot() {}

  static Optional<BotMove> moveOf(CardGolf state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Playing playing) || !state.isPlaying(bot)) {
      return Optional.empty();
    }
    Golfer golfer = state.golfer(bot).orElseThrow();
    TimeLimit limit = playing.timeLimit();
    BotDice dice = BotDice.of(level, bot.value(), state.current(), golfer.strokes(), limit.start());
    Stroke stroke = strokeOf(state.course(), golfer.ball(), golfer.hand(), dice);
    return Optional.of(
        BotMove.answer(
            stroke.text(),
            dice.after(golfer.since(), TYPICAL_THINKING, limit.end().minusSeconds(1))));
  }

  static Stroke strokeOf(Course course, Field ball, Hand hand, BotDice dice) {
    List<Option> options = new Plan(course, hand).optionsFrom(ball, Plan.allOf(hand));
    double best = options.getFirst().cost();
    if (dice.hits()) {
      return options.getFirst().stroke();
    }
    return dice.oneOf(
            options.stream().filter(option -> option.cost() <= best + COST_OF_A_SLIP).toList())
        .stroke();
  }

  private record Option(Stroke stroke, double cost) {}

  /** The fewest strokes to the cup from every situation the known cards can lead to. */
  private static final class Plan {

    private final Course course;
    private final List<Integer> cards;

    /** By field and by the set of cards that are left, one bit for each; 0 is not known yet. */
    private final double[][] costs;

    Plan(Course course, Hand hand) {
      this.course = course;
      this.cards = hand.cards();
      this.costs = new double[Course.COLUMNS * Course.ROWS][1 << Hand.SIZE];
    }

    static int allOf(Hand hand) {
      return IntStream.range(0, Hand.SIZE).filter(hand::holds).map(place -> 1 << place).sum();
    }

    List<Option> optionsFrom(Field ball, int left) {
      List<Option> options = new ArrayList<>();
      for (int place = 0; place < Hand.SIZE; place++) {
        if ((left & 1 << place) != 0) {
          for (Field to : course.reachable(ball, cards.get(place))) {
            options.add(new Option(new Stroke(place, to), costOf(place, to, left)));
          }
        }
      }
      options.sort(Comparator.comparingDouble(Option::cost));
      return options;
    }

    private double costOf(int place, Field to, int left) {
      return 1 + cards.get(place) * WORTH_OF_A_CARD + costFrom(to, left & ~(1 << place));
    }

    private double costFrom(Field ball, int left) {
      if (ball.equals(course.cup())) {
        return 0;
      }
      if (left == 0) {
        return 1 + ball.distanceTo(course.cup()) / FIELDS_PER_UNKNOWN_CARD;
      }
      double[] known = costs[ball.row() * Course.COLUMNS + ball.column()];
      if (known[left] == 0) {
        known[left] = optionsFrom(ball, left).getFirst().cost();
      }
      return known[left];
    }
  }
}
