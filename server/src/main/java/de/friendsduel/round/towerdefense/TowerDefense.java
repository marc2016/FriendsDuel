package de.friendsduel.round.towerdefense;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.towerdefense.Move.Build;
import de.friendsduel.round.towerdefense.Move.Send;
import de.friendsduel.round.towerdefense.Opponents.Assignment;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.EnumMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.Set;
import java.util.stream.Stream;

/**
 * A round of tower defense. Everything is open: every view shows the whole state.
 *
 * @param fields the fields of the round, team red first
 * @param breakthroughs the breakthroughs each team has scored
 * @param nextTick when the next tick is due, on the time line of the round
 * @param nextMonster the number of the next monster sent
 * @param purchases what each player has bought so far, for those who have bought something
 */
record TowerDefense(
    TowerDefenseSettings settings,
    Map<Team, List<Nickname>> teams,
    List<PlayerColour> colours,
    Set<Nickname> removed,
    List<Field> fields,
    Map<Team, Integer> breakthroughs,
    int nextMonster,
    Instant nextTick,
    TowerDefensePhase phase,
    List<Purchases> purchases) {

  TowerDefense {
    // A round saved before bots played along knows no purchases.
    purchases = purchases == null ? List.of() : List.copyOf(purchases);
  }

  /** A monster that left a field through its goal during a tick. */
  record Breakthrough(String field, Nickname sender, Team team) {}

  record Ticked(TowerDefense state, List<Breakthrough> breakthroughs) {}

  boolean participates(Nickname player) {
    return teams.values().stream().anyMatch(players -> players.contains(player))
        && !removed.contains(player);
  }

  Optional<Assignment> assignmentOf(Nickname player) {
    return Opponents.of(settings.teamFields(), teams, removed, player);
  }

  Optional<Field> field(String id) {
    return fields.stream().filter(field -> field.id().equals(id)).findFirst();
  }

  String colourOf(Nickname player) {
    return colours.stream()
        .filter(colour -> colour.player().equals(player))
        .map(PlayerColour::colour)
        .findFirst()
        .orElse(TowerDefenseRules.MONSTER_COLOURS.getFirst());
  }

  /** How many coins the builders of a field earn together in one tick. */
  int incomeOf(Field field) {
    if (field.owner() != null) {
      return removed.contains(field.owner()) ? 0 : TowerDefenseRules.INCOME;
    }
    return TowerDefenseRules.INCOME * Opponents.active(teams, removed, field.team()).size();
  }

  TowerDefense in(TowerDefensePhase next) {
    return new TowerDefense(
        settings,
        teams,
        colours,
        removed,
        fields,
        breakthroughs,
        nextMonster,
        nextTick,
        next,
        purchases);
  }

  private TowerDefense withFields(List<Field> next, int nextNumber) {
    return new TowerDefense(
        settings,
        teams,
        colours,
        removed,
        next,
        breakthroughs,
        nextNumber,
        nextTick,
        phase,
        purchases);
  }

  private TowerDefense replacing(Field changed, int nextNumber) {
    return withFields(
        fields.stream().map(field -> field.id().equals(changed.id()) ? changed : field).toList(),
        nextNumber);
  }

  /** Checks a move against the state and throws the reason why it cannot be made. */
  void check(Nickname player, Move move) {
    Assignment assignment =
        assignmentOf(player)
            .orElseThrow(() -> new RejectionException("Das ist gerade nicht erlaubt."));
    switch (move) {
      case Build build -> {
        Field field =
            field(assignment.field())
                .orElseThrow(() -> new RejectionException("Das ist gerade nicht erlaubt."));
        checkBuild(field, build);
      }
      case Send send -> {
        Field field =
            assignment
                .opponentField()
                .flatMap(this::field)
                .orElseThrow(() -> new RejectionException("Es gibt kein Gegnerfeld."));
        if (field.isFull()) {
          throw new RejectionException("Das Feld von %s ist voll.".formatted(field.ownerName()));
        }
        Field own =
            field(assignment.field())
                .orElseThrow(() -> new RejectionException("Das ist gerade nicht erlaubt."));
        if (own.coins() < TowerDefenseRules.MONSTER_PRICE) {
          throw new RejectionException("Dafür reichen die Münzen nicht.");
        }
      }
    }
  }

  private static void checkBuild(Field field, Build build) {
    int place = build.place();
    if (place < 0 || place >= field.places()) {
      throw new RejectionException("Diesen Platz gibt es nicht.");
    }
    if (place == field.gate() || place == field.goal()) {
      throw new RejectionException("Tor und Ziel bleiben frei.");
    }
    if (field.buildingAt(place).isPresent()) {
      throw new RejectionException("Hier steht schon etwas.");
    }
    if (field.hasMonsterAt(place)) {
      throw new RejectionException("Hier ist gerade ein Monster.");
    }
    Set<Integer> blocked = new HashSet<>(field.blocked());
    blocked.add(place);
    if (!Paths.of(field.width(), blocked)
        .open(field.monsters().stream().map(Monster::place).toList())) {
      throw new RejectionException("Dann gäbe es keinen Weg mehr.");
    }
    if (field.coins() < build.kind().price()) {
      throw new RejectionException("Dafür reichen die Münzen nicht.");
    }
  }

  Optional<Purchases> purchasesOf(Nickname player) {
    return purchases.stream().filter(each -> each.player().equals(player)).findFirst();
  }

  private TowerDefense withPurchase(Nickname player, Move move, Instant at) {
    Purchases now = purchasesOf(player).orElse(Purchases.none(player, at)).with(move, at);
    return new TowerDefense(
        settings,
        teams,
        colours,
        removed,
        fields,
        breakthroughs,
        nextMonster,
        nextTick,
        phase,
        Stream.concat(
                purchases.stream().filter(each -> !each.player().equals(player)), Stream.of(now))
            .toList());
  }

  /** Makes a move that {@link #check} let pass. */
  TowerDefense made(Nickname player, Move move, Instant at) {
    return carriedOut(player, move).withPurchase(player, move, at);
  }

  private TowerDefense carriedOut(Nickname player, Move move) {
    check(player, move);
    Assignment assignment = assignmentOf(player).orElseThrow();
    Field own = field(assignment.field()).orElseThrow();
    return switch (move) {
      case Build build ->
          replacing(own.with(new Building(build.place(), build.kind())), nextMonster);
      case Send send -> {
        TowerDefense paid =
            replacing(own.withCoins(own.coins() - TowerDefenseRules.MONSTER_PRICE), nextMonster);
        Field target = paid.field(assignment.opponentField().orElseThrow()).orElseThrow();
        Monster monster =
            new Monster(
                nextMonster, player, own.team(), target.gate(), TowerDefenseRules.MONSTER_HEALTH);
        yield paid.replacing(target.withWaiting(monster), nextMonster + 1);
      }
    };
  }

  /**
   * One tick: income, every monster one step on its way (from the goal out of the field), the sent
   * monsters onto the gate, then the cannons fire.
   */
  Ticked ticked() {
    List<Breakthrough> through = new ArrayList<>();
    List<Field> next = new ArrayList<>();
    for (Field field : fields) {
      Paths paths = field.paths();
      List<Monster> moved = new ArrayList<>();
      int letThrough = 0;
      for (Monster monster : field.monsters()) {
        if (monster.place() == field.goal()) {
          through.add(new Breakthrough(field.id(), monster.sender(), monster.team()));
          letThrough++;
          continue;
        }
        OptionalInt step = paths.nextStep(monster.place());
        moved.add(step.isPresent() ? monster.at(step.getAsInt()) : monster);
      }
      moved.addAll(field.waiting());
      List<Monster> afterShots = fired(field, paths, moved);
      next.add(field.withCoins(field.coins() + incomeOf(field)).afterTick(afterShots, letThrough));
    }
    Map<Team, Integer> counted = new EnumMap<>(breakthroughs);
    through.forEach(breakthrough -> counted.merge(breakthrough.team(), 1, Integer::sum));
    return new Ticked(
        new TowerDefense(
            settings,
            teams,
            colours,
            removed,
            List.copyOf(next),
            Map.copyOf(counted),
            nextMonster,
            nextTick.plus(TowerDefenseRules.TICK),
            phase,
            purchases),
        List.copyOf(through));
  }

  private static List<Monster> fired(Field field, Paths paths, List<Monster> monsters) {
    List<Monster> hit = new ArrayList<>(monsters);
    Comparator<Monster> closestToGoal =
        Comparator.comparingInt((Monster monster) -> paths.distance(monster.place()))
            .thenComparingInt(Monster::number);
    field.buildings().stream()
        .filter(building -> building.kind() == TowerDefenseBuildingKind.CANNON)
        .sorted(Comparator.comparingInt(Building::place))
        .forEach(cannon ->
            hit.stream()
                .filter(monster -> monster.health() > 0)
                .filter(monster -> Paths.inRange(field.width(), cannon.place(), monster.place()))
                .min(closestToGoal)
                .ifPresent(target ->
                    hit.set(hit.indexOf(target), target.hit(TowerDefenseRules.CANNON_DAMAGE))));
    return hit.stream().filter(monster -> monster.health() > 0).toList();
  }

  /** The player leaves the round: no more income, his waiting monsters are gone. */
  TowerDefense without(Nickname player) {
    Set<Nickname> nowRemoved = new HashSet<>(removed);
    nowRemoved.add(player);
    List<Field> left =
        fields.stream()
            .filter(field -> !player.equals(field.owner()))
            .filter(field ->
                field.owner() != null
                    || !Opponents.active(teams, nowRemoved, field.team()).isEmpty())
            .map(field -> field.withoutWaitingOf(player))
            .toList();
    return new TowerDefense(
        settings,
        teams,
        colours,
        Set.copyOf(nowRemoved),
        left,
        breakthroughs,
        nextMonster,
        nextTick,
        phase,
        purchases);
  }

  List<Team> winners() {
    int red = breakthroughs.getOrDefault(Team.RED, 0);
    int blue = breakthroughs.getOrDefault(Team.BLUE, 0);
    if (red == blue) {
      return List.of(Team.RED, Team.BLUE);
    }
    return List.of(red > blue ? Team.RED : Team.BLUE);
  }

  static List<Field> startFields(TowerDefenseSettings settings, Map<Team, List<Nickname>> teams) {
    return Stream.of(Team.RED, Team.BLUE)
        .flatMap(team -> {
          List<Nickname> players = teams.getOrDefault(team, List.of());
          if (settings.teamFields()) {
            return players.isEmpty() ? Stream.of() : Stream.of(Field.ofTeam(team, players.size()));
          }
          return players.stream().map(player -> Field.ofPlayer(team, player));
        })
        .toList();
  }
}
