package de.friendsduel.round.towerdefense;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.round.BotDice;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.towerdefense.Opponents.Assignment;
import de.friendsduel.round.towerdefense.TowerDefensePhase.Playing;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;

/**
 * A bot takes turns: it builds one cannon or barrier, then saves up and sends a wave of monsters.
 * It builds where the coins bring the most shots at a passing monster and the longest way; a weaker
 * bot more often picks just any useful place, and it takes longer between its moves. It spends only
 * the coins it has brought into the team purse itself, so that it never takes those of its
 * teammates.
 */
final class TowerDefenseBot {

  private static final Duration BETWEEN_PURCHASES = Duration.ofMillis(2500);
  private static final Duration BETWEEN_MONSTERS_OF_A_WAVE = Duration.ofMillis(500);

  /** It builds this often before its first wave. */
  private static final int BUILT_BEFORE_FIRST_WAVE = 2;

  private static final int SMALLEST_WAVE = 3;
  private static final int WAVE_SIZES = 4;

  /** This many seconds before a monster could no longer get through, all coins go into monsters. */
  private static final int LAST_ATTACK_SECONDS = 12;

  /**
   * A cannon or barrier with its gain: the more shots at a passing monster and the more steps on
   * its way, which later cannons will profit from.
   */
  private record Option(Move.Build build, int gain) {

    double worth() {
      return (double) gain / build.kind().price();
    }
  }

  private TowerDefenseBot() {}

  static Optional<BotMove> moveOf(TowerDefense state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Playing playing)) {
      return Optional.empty();
    }
    Assignment assignment = state.assignmentOf(bot).orElse(null);
    if (assignment == null) {
      return Optional.empty();
    }
    TimeLimit time = playing.timeLimit();
    Purchases purchases = state.purchasesOf(bot).orElse(Purchases.none(bot, time.start()));
    BotDice dice = BotDice.of(level, bot.value(), time.start(), purchases.spent());
    Instant at =
        dice.after(
            purchases.lastAt(),
            purchases.sentSinceBuilding() > 0 ? BETWEEN_MONSTERS_OF_A_WAVE : BETWEEN_PURCHASES,
            time.end());
    // Later than the next tick: the field will have changed by then, and the platform asks again.
    if (at.isAfter(state.nextTick())) {
      return Optional.empty();
    }
    Field own = state.field(assignment.field()).orElseThrow();
    int coins = Math.min(own.coins(), ownShare(state, time, purchases));
    Optional<RoundInput> move =
        attacks(state, assignment, purchases, level)
            ? monster(purchases, coins, level, spareSeconds(state, assignment))
            : building(own, coins, dice);
    return move.map(input -> new BotMove(RoundAction.SUGGEST, input, at));
  }

  private static int ownShare(TowerDefense state, TimeLimit time, Purchases purchases) {
    long ticks = Duration.between(time.start(), state.nextTick()).dividedBy(TowerDefenseRules.TICK);
    return TowerDefenseRules.START_COINS
        + TowerDefenseRules.INCOME * (int) (ticks - 1)
        - purchases.spent();
  }

  /** Whether it is the turn of the monsters, as long as they can still get through. */
  private static boolean attacks(
      TowerDefense state, Assignment assignment, Purchases purchases, BotLevel level) {
    Field target = assignment.opponentField().flatMap(state::field).orElse(null);
    if (target == null || target.isFull()) {
      return false;
    }
    long spare = spareSeconds(state, assignment);
    return spare >= 0
        && (spare <= LAST_ATTACK_SECONDS
            || (purchases.built() >= BUILT_BEFORE_FIRST_WAVE
                && purchases.sentSinceBuilding() < waveSize(purchases, level)));
  }

  /** The next monster, once the coins last for the whole wave; at the end there is no saving up. */
  private static Optional<RoundInput> monster(
      Purchases purchases, int coins, BotLevel level, long spareSeconds) {
    boolean single = purchases.sentSinceBuilding() > 0 || spareSeconds <= LAST_ATTACK_SECONDS;
    int monsters = single ? 1 : waveSize(purchases, level);
    return coins < monsters * TowerDefenseRules.MONSTER_PRICE
        ? Optional.empty()
        : Optional.of(new RoundInput("monster", null));
  }

  /** How many seconds a monster sent now would have left over when it breaks through. */
  private static long spareSeconds(TowerDefense state, Assignment assignment) {
    Field target = assignment.opponentField().flatMap(state::field).orElseThrow();
    Instant end = ((Playing) state.phase()).timeLimit().end();
    long ticks = Duration.between(state.nextTick(), end).dividedBy(TowerDefenseRules.TICK) + 1;
    return ticks - target.paths().wayFrom(target.gate()).size() - 1;
  }

  private static int waveSize(Purchases purchases, BotLevel level) {
    BotDice dice = BotDice.of(level, purchases.player().value(), "wave", purchases.built());
    return SMALLEST_WAVE + (int) (dice.fraction() * WAVE_SIZES);
  }

  /** The building it wants next, once the coins last for it. */
  private static Optional<RoundInput> building(Field field, int coins, BotDice dice) {
    List<Option> options = options(field);
    if (options.isEmpty()) {
      return Optional.empty();
    }
    double best = options.stream().mapToDouble(Option::worth).max().orElseThrow();
    List<Option> choice =
        dice.hits() ? options.stream().filter(option -> option.worth() == best).toList() : options;
    Move.Build build = dice.oneOf(choice).build();
    return coins < build.kind().price()
        ? Optional.empty()
        : Optional.of(new RoundInput(build.kind().name().toLowerCase(Locale.ROOT), build.place()));
  }

  /** Everything the field could use: each option has a gain. */
  private static List<Option> options(Field field) {
    Set<Integer> blocked = field.blocked();
    List<Integer> monsters = field.monsters().stream().map(Monster::place).toList();
    List<Integer> cannons =
        field.buildings().stream()
            .filter(building -> building.kind() == TowerDefenseBuildingKind.CANNON)
            .map(Building::place)
            .toList();
    List<Integer> way = field.paths().wayFrom(field.gate());
    int shots = shots(field, cannons, way);
    List<Option> options = new ArrayList<>();
    for (int place = 0; place < field.places(); place++) {
      if (place == field.gate()
          || place == field.goal()
          || blocked.contains(place)
          || monsters.contains(place)) {
        continue;
      }
      // Off the way a building changes nothing about it, but may still lock a monster in.
      boolean onTheWay = way.contains(place);
      if (!onTheWay && shotsOf(field, place, way) == 0) {
        continue;
      }
      Set<Integer> then = new HashSet<>(blocked);
      then.add(place);
      Paths paths = Paths.of(field.width(), then);
      if (!paths.open(monsters)) {
        continue;
      }
      List<Integer> newWay = onTheWay ? paths.wayFrom(field.gate()) : way;
      int barrierGain = shots(field, cannons, newWay) - shots + newWay.size() - way.size();
      int cannonGain = barrierGain + shotsOf(field, place, newWay);
      if (barrierGain > 0) {
        options.add(
            new Option(new Move.Build(TowerDefenseBuildingKind.BARRIER, place), barrierGain));
      }
      if (cannonGain > 0) {
        options.add(new Option(new Move.Build(TowerDefenseBuildingKind.CANNON, place), cannonGain));
      }
    }
    return options;
  }

  private static int shots(Field field, List<Integer> cannons, List<Integer> way) {
    return cannons.stream().mapToInt(cannon -> shotsOf(field, cannon, way)).sum();
  }

  private static int shotsOf(Field field, int cannon, List<Integer> way) {
    return (int) way.stream().filter(place -> Paths.inRange(field.width(), cannon, place)).count();
  }
}
