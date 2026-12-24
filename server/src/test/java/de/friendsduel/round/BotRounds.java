package de.friendsduel.round;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

/** Plays whole rounds in which two bots of each team act, in the order of the platform. */
public final class BotRounds {

  private static final Instant START = Instant.parse("2026-12-24T20:00:00Z");
  private static final Map<Team, List<Nickname>> TEAMS =
      Map.of(
          Team.RED, List.of(new Nickname("Byte"), new Nickname("Chip")),
          Team.BLUE, List.of(new Nickname("Pixel"), new Nickname("Turbo")));
  private static final int MOST_EVENTS = 50_000;

  private record Due(Instant at, RoundEvent event) {}

  private BotRounds() {}

  /** How many of these rounds the red bots win against the blue ones; a tie counts as a half. */
  public static <S extends Record, R> double wonByRed(
      RoundType<S, R> type, S settings, BotLevel red, BotLevel blue, int rounds) {
    double won = 0;
    for (int seed = 0; seed < rounds; seed++) {
      Map<Team, Integer> points = pointsAfter(type, settings, red, blue, seed);
      int ahead =
          Integer.compare(points.getOrDefault(Team.RED, 0), points.getOrDefault(Team.BLUE, 0));
      won += ahead > 0 ? 1 : ahead == 0 ? 0.5 : 0;
    }
    System.out.printf("%s: %s wins %.1f of %d against %s%n", type.id(), red, won, rounds, blue);
    return won;
  }

  public static <S extends Record, R> Map<Team, Integer> pointsAfter(
      RoundType<S, R> type, S settings, BotLevel red, BotLevel blue, int seed) {
    return type.pointsOnceOver(playedToTheEnd(type, settings, red, blue, seed)).orElseThrow();
  }

  public static <S extends Record, R> R playedToTheEnd(
      RoundType<S, R> type, S settings, BotLevel red, BotLevel blue, int seed) {
    Instant now = START.plusSeconds(seed * 1000L);
    R state = type.start(settings, new RoundStart(TEAMS, now, seed));
    for (int events = 0; events < MOST_EVENTS; events++) {
      if (type.pointsOnceOver(state).isPresent()) {
        return state;
      }
      Due next = nextOf(type, state, red, blue);
      now = next.at().isAfter(now) ? next.at() : now;
      if (next.event() instanceof PlayerActed acted) {
        if (!type.allows(state, acted.player(), acted.action())) {
          throw new AssertionError("not allowed: " + acted);
        }
        type.checkInput(state, acted.player(), acted.action(), acted.input());
      }
      state = type.handle(state, next.event()).state();
    }
    throw new AssertionError("the round of " + type.id() + " never ends");
  }

  private static <R> Due nextOf(RoundType<?, R> type, R state, BotLevel red, BotLevel blue) {
    List<Due> due = new ArrayList<>();
    type.timeLimit(state)
        .ifPresent(limit -> due.add(new Due(limit.end(), new TimeUp(limit.end()))));
    type.wakeUpAt(state).ifPresent(at -> due.add(new Due(at, new WakeUp(at))));
    TEAMS.forEach((team, bots) ->
        bots.forEach(bot ->
            type.botMove(state, bot, team == Team.RED ? red : blue)
                .ifPresent(move ->
                    due.add(
                        new Due(
                            move.at(),
                            new PlayerActed(bot, move.action(), move.input(), move.at()))))));
    return due.stream()
        .min((one, other) -> one.at().compareTo(other.at()))
        .orElseThrow(() -> new AssertionError("nothing ever happens in " + state));
  }
}
