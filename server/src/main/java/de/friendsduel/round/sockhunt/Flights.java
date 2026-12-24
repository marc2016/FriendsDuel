package de.friendsduel.round.sockhunt;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;

/** Draws all flights of a hunt from the seed of the round. */
final class Flights {

  private static final int FIRST = 400;

  /** The last sock comes this long before the end, so that everyone still has time to hit it. */
  private static final int LAST_BEFORE_END = 3500;

  private static final double LEAST_PER_SECOND = 0.8;
  private static final double PER_SECOND_AND_PLAYER = 0.3;
  private static final double MOST_PER_SECOND = 3;

  /** From this part of the time on more socks come, and they are faster. */
  private static final double RUSH_FROM = 0.67;

  private static final double RUSH_GAP = 0.7;
  private static final double RUSH_FLIGHT = 0.8;

  private static final int GOLD_EVERY = 20_000;
  private static final int GOLD_FLIGHT = 3200;

  private static final int PARTNER_SOONEST = 1200;
  private static final int PARTNER_LATEST = 4500;

  private static final List<SockColour> PLAIN =
      List.of(
          SockColour.RED, SockColour.BLUE, SockColour.GREEN, SockColour.VIOLET, SockColour.ORANGE);

  private final Random random;
  private final int end;
  private final List<Sock> socks = new ArrayList<>();

  private Flights(long seed, int seconds) {
    random = new Random(seed);
    end = seconds * 1000;
  }

  static List<Sock> of(long seed, int seconds, int players) {
    return new Flights(seed, seconds).drawn(players);
  }

  private List<Sock> drawn(int players) {
    double perSecond =
        Math.min(MOST_PER_SECOND, LEAST_PER_SECOND + PER_SECOND_AND_PLAYER * players);
    int last = end - LAST_BEFORE_END;
    double time = FIRST;
    for (int pair = 0; time < last; pair++) {
      // Every look comes once before the first one comes again, so that a partner is easy to tell.
      SockColour colour = PLAIN.get(pair % PLAIN.size());
      boolean dotted = pair / PLAIN.size() % 2 == 1;
      add(colour, dotted, distance(), (int) time);
      int partner = (int) time + between(PARTNER_SOONEST, PARTNER_LATEST);
      add(colour, dotted, distance(), Math.min(partner, last));
      double gap = 2 * 1000 / perSecond * (0.7 + 0.6 * random.nextDouble());
      time += isRush((int) time) ? gap * RUSH_GAP : gap;
    }
    for (int gold = GOLD_EVERY - 5000; gold < last; gold += GOLD_EVERY) {
      add(SockColour.GOLD, false, SockDistance.MIDDLE, gold + between(0, 5000));
    }
    List<Sock> inOrder = socks.stream().sorted(Comparator.comparingInt(Sock::start)).toList();
    return IntStream.range(0, inOrder.size())
        .mapToObj(index -> numbered(index, inOrder.get(index)))
        .toList();
  }

  private boolean isRush(int time) {
    return time > end * RUSH_FROM;
  }

  private SockDistance distance() {
    double chance = random.nextDouble();
    return chance < 0.4
        ? SockDistance.NEAR
        : chance < 0.75 ? SockDistance.MIDDLE : SockDistance.FAR;
  }

  private int between(int least, int most) {
    return least + random.nextInt(most - least + 1);
  }

  private void add(SockColour colour, boolean dotted, SockDistance distance, int start) {
    int millis = colour == SockColour.GOLD ? GOLD_FLIGHT : distance.millis(random.nextDouble());
    socks.add(
        new Sock(
            0,
            colour,
            dotted,
            distance,
            start,
            isRush(start) ? (int) (millis * RUSH_FLIGHT) : millis,
            random.nextBoolean(),
            Math.round(distance.height(random.nextDouble())),
            between(6, 18),
            between(2, 6) / 2.0));
  }

  private static Sock numbered(int id, Sock sock) {
    return new Sock(
        id,
        sock.colour(),
        sock.dotted(),
        sock.distance(),
        sock.start(),
        sock.millis(),
        sock.leftwards(),
        sock.y(),
        sock.swing(),
        sock.waves());
  }
}
