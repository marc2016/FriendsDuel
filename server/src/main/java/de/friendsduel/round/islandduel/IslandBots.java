package de.friendsduel.round.islandduel;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.islandduel.IslandDuelPhase.Building;
import de.friendsduel.round.islandduel.IslandDuelPhase.Rolling;
import de.friendsduel.round.islandduel.IslandDuelPhase.Settling;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.Deque;
import java.util.EnumSet;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;

/**
 * How bots build: castles first, then villages, and roads only towards a good corner. A bot that
 * misses by its level takes any place instead of the best one.
 */
final class IslandBots {

  private static final Duration THINKS = Duration.ofMillis(2200);
  private static final Duration ROLLS = Duration.ofMillis(1500);

  /** Farther than this many roads no bot looks for a corner. */
  private static final int FAR = 3;

  private static final int NEW_RESOURCE = 3;
  private static final int NEW_NUMBER = 1;
  private static final int PER_FIELD = 4;

  /** So much of a corner's worth every road towards it costs. */
  private static final int PER_ROAD = 4;

  /** So many cards lie ready before a bot swaps or builds a road only for its length. */
  private static final int PLENTY = 5;

  private IslandBots() {}

  static BotMove moveOf(IslandDuel duel, Nickname bot, BotLevel level) {
    Team team = duel.teamOf(bot).orElseThrow();
    BotDice dice =
        BotDice.of(
            level,
            bot.value(),
            duel.seed(),
            duel.round(),
            duel.island().houses().size(),
            duel.island().roadsOf(team).size(),
            duel.stockOf(team).sum());
    return switch (duel.phase()) {
      case Settling settling -> {
        int corner = dice.hits() ? bestCorner(duel, team) : dice.oneOf(duel.island().freeCorners());
        yield move("village " + corner, THINKS, settling.timeLimit(), dice);
      }
      case Rolling rolling -> move("roll", ROLLS, rolling.timeLimit(), dice);
      case Building building -> {
        TimeLimit limit = building.timeLimit();
        // One step after the other, so that everybody can follow what the bot does.
        Instant from = building.since().getOrDefault(team, limit.start());
        yield move(nextStep(duel, team, dice), THINKS, new TimeLimit(from, limit.end()), dice);
      }
      default -> throw new IllegalStateException("No bot is at turn now.");
    };
  }

  private static BotMove move(String command, Duration typical, TimeLimit limit, BotDice dice) {
    Instant at = dice.after(limit.start(), typical, limit.end());
    return new BotMove(RoundAction.ANSWER, new RoundInput(command, null), at);
  }

  /** The corner for the next village at the start. */
  static int bestCorner(IslandDuel duel, Team team) {
    return best(duel, team, duel.island().freeCorners()).orElseThrow();
  }

  private static Optional<Integer> best(IslandDuel duel, Team team, List<Integer> corners) {
    return corners.stream()
        .max(Comparator.comparingInt(corner -> worthOf(duel.island(), team, corner)));
  }

  /** Many fields, and best of all resources and numbers that the team does not have yet. */
  private static int worthOf(Island island, Team team, int corner) {
    Set<IslandResource> resources = EnumSet.noneOf(IslandResource.class);
    Set<Integer> numbers = new HashSet<>();
    island
        .housesOf(team)
        .flatMap(house -> IslandMap.fieldsAt(house.corner()).stream())
        .map(island.fields()::get)
        .forEach(field -> {
          resources.add(field.resource());
          numbers.add(field.number());
        });
    int worth = 0;
    for (int index : IslandMap.fieldsAt(corner)) {
      IslandField field = island.fields().get(index);
      worth += PER_FIELD;
      worth += resources.add(field.resource()) ? NEW_RESOURCE : 0;
      worth += numbers.add(field.number()) ? NEW_NUMBER : 0;
    }
    return worth;
  }

  private static String nextStep(IslandDuel duel, Team team, BotDice dice) {
    Island island = duel.island();
    IslandStock stock = duel.stockOf(team);
    List<Integer> villages = island.villagePlaces(team);
    List<Integer> castles = island.castlePlaces(team);
    if (!castles.isEmpty() && stock.pays(IslandBuilding.CASTLE)) {
      return "castle " + chosen(duel, team, castles, dice);
    }
    if (!villages.isEmpty() && stock.pays(IslandBuilding.VILLAGE)) {
      return "village " + chosen(duel, team, villages, dice);
    }
    List<IslandRoad> ways = island.roadPlaces(team);
    if (villages.isEmpty() && stock.pays(IslandBuilding.ROAD)) {
      Optional<IslandRoad> way = wayToBestCorner(duel, team);
      if (way.isPresent()) {
        return build(dice.hits() ? way.get() : dice.oneOf(ways));
      }
    }
    List<IslandBuilding> goals = new ArrayList<>();
    if (!castles.isEmpty()) {
      goals.add(IslandBuilding.CASTLE);
    }
    goals.add(villages.isEmpty() ? IslandBuilding.ROAD : IslandBuilding.VILLAGE);
    for (IslandBuilding goal : goals) {
      Optional<String> swap = swapFor(stock, goal);
      if (swap.isPresent()) {
        return swap.get();
      }
    }
    boolean plenty = stock.wood() + stock.clay() >= PLENTY || duel.isDecided();
    return plenty && stock.pays(IslandBuilding.ROAD) && !ways.isEmpty()
        ? build(longestWay(island, team, ways))
        : "done";
  }

  private static int chosen(IslandDuel duel, Team team, List<Integer> corners, BotDice dice) {
    return dice.hits() ? best(duel, team, corners).orElseThrow() : dice.oneOf(corners);
  }

  private static String build(IslandRoad road) {
    return "road %d %d".formatted(road.from(), road.to());
  }

  /** The first road on the way to the corner that is worth most, less for every road it takes. */
  private static Optional<IslandRoad> wayToBestCorner(IslandDuel duel, Team team) {
    Island island = duel.island();
    record Step(int corner, IslandRoad first, int length) {}
    Map<Integer, Integer> reached = new HashMap<>();
    Deque<Step> open = new ArrayDeque<>();
    Set<Integer> own = new HashSet<>();
    island.housesOf(team).forEach(house -> own.add(house.corner()));
    island.roadsOf(team).forEach(road -> own.addAll(List.of(road.from(), road.to())));
    List<IslandRoad> ways = island.roadPlaces(team);
    for (IslandRoad way : ways) {
      open.add(new Step(own.contains(way.from()) ? way.to() : way.from(), way, 1));
    }
    Optional<IslandRoad> best = Optional.empty();
    int most = Integer.MIN_VALUE;
    while (!open.isEmpty()) {
      Step step = open.poll();
      if (own.contains(step.corner()) || reached.putIfAbsent(step.corner(), 1) != null) {
        continue;
      }
      int worth = worthOf(island, team, step.corner()) - PER_ROAD * step.length();
      if (island.isFree(step.corner()) && worth > most) {
        most = worth;
        best = Optional.of(step.first());
      }
      if (step.length() < FAR && island.houseAt(step.corner()).isEmpty()) {
        for (IslandRoad way : IslandMap.roadsAt(step.corner())) {
          if (island.roads().stream().noneMatch(built -> built.road().equals(way))) {
            open.add(new Step(way.otherEnd(step.corner()), step.first(), step.length() + 1));
          }
        }
      }
    }
    return best;
  }

  /** Swaps what is left over beside the price, if that brings the building nearer. */
  private static Optional<String> swapFor(IslandStock stock, IslandBuilding goal) {
    List<IslandResource> lacking = stock.lacksFor(goal);
    if (lacking.isEmpty()) {
      return Optional.empty();
    }
    for (IslandResource given : IslandResource.values()) {
      if (stock.of(given) - goal.costs(given) >= IslandRules.SWAP) {
        return Optional.of("swap %s %s".formatted(given, lacking.getFirst()));
      }
    }
    return Optional.empty();
  }

  private static IslandRoad longestWay(Island island, Team team, List<IslandRoad> ways) {
    return ways.stream()
        .max(Comparator.comparingInt(way -> island.withRoad(way, team).longestRoadOf(team)))
        .orElseThrow();
  }
}
