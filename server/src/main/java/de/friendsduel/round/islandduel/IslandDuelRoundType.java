package de.friendsduel.round.islandduel;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.islandduel.IslandDuelEffect.IslandBuilt;
import de.friendsduel.round.islandduel.IslandDuelEffect.IslandDiceThrown;
import de.friendsduel.round.islandduel.IslandDuelEffect.IslandLongRoadWon;
import de.friendsduel.round.islandduel.IslandDuelEffect.IslandWon;
import de.friendsduel.round.islandduel.IslandDuelPhase.Building;
import de.friendsduel.round.islandduel.IslandDuelPhase.Harvest;
import de.friendsduel.round.islandduel.IslandDuelPhase.Over;
import de.friendsduel.round.islandduel.IslandDuelPhase.Result;
import de.friendsduel.round.islandduel.IslandDuelPhase.Rolling;
import de.friendsduel.round.islandduel.IslandDuelPhase.Settling;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.EnumSet;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

/**
 * Two teams settle an island of hexagons. The dice decide which fields yield, then both teams build
 * at the same time from a common stock, each through another player in every round.
 */
@Component
class IslandDuelRoundType implements RoundType<IslandDuelSettings, IslandDuel> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Zwei Teams besiedeln eine Insel. Die Würfel bringen Holz, Lehm, Korn und Stein, und"
              + " daraus werden Wege, Dörfer und Burgen. Wer zuerst genug Siegpunkte hat, gewinnt.",
          List.of(
              "Felder mit einer gewürfelten Zahl beliefern die Dörfer an ihren Ecken.",
              "Jede Runde baut ein anderer für das Team. Die übrigen geben Tipps.",
              "Ein Dorf zählt 1 Punkt, eine Burg 2 und die längste Straße 2."),
          Lineup.TEAM_VS_TEAM,
          8);

  @Override
  public String id() {
    return "islandDuel";
  }

  @Override
  public String name() {
    return "Insel-Duell";
  }

  @Override
  public GameLevel level() {
    return GameLevel.EXPERT;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public IslandDuelSettings defaultSettings() {
    return new IslandDuelSettings(12, 8, 40, 20);
  }

  @Override
  public Class<IslandDuelSettings> settingsType() {
    return IslandDuelSettings.class;
  }

  @Override
  public Class<IslandDuel> stateType() {
    return IslandDuel.class;
  }

  @Override
  public IslandDuel start(IslandDuelSettings settings, RoundStart start) {
    Random random = new Random(start.seed());
    Map<Team, IslandStock> stocks = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      stocks.put(team, new IslandStock(IslandRules.START_STOCK, IslandRules.START_STOCK, 0, 0));
    }
    IslandDuel duel =
        new IslandDuel(
            settings,
            start.teams(),
            start.seed(),
            random.nextBoolean() ? Team.RED : Team.BLUE,
            Island.of(IslandField.dealt(random)),
            stocks,
            0,
            List.of(),
            new Over());
    return settleOrRoll(duel, start.at());
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  private static IslandDuel settleOrRoll(IslandDuel duel, Instant at) {
    if (!duel.hasPlayers()) {
      return duel.in(new Over());
    }
    return duel.nextToSettle()
        .map(team -> duel.withoutTips().in(new Settling(limitFrom(at, IslandRules.SETTLE), team)))
        .orElseGet(() -> nextRound(duel, at));
  }

  private static IslandDuel nextRound(IslandDuel duel, Instant at) {
    IslandDuel next = duel.withoutTips().inRound(duel.round() + 1);
    if (duel.round() > 0) {
      next = next.withNextBuilder(Team.RED).withNextBuilder(Team.BLUE);
    }
    return next.in(new Rolling(limitFrom(at, IslandRules.ROLL), next.roller()));
  }

  @Override
  public RoundStep<IslandDuel> handle(IslandDuel state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(state, acted);
      case TimeUp timeUp -> timeUp(state, timeUp.at());
      case WakeUp wakeUp -> RoundStep.withoutEffects(state);
      case PlayerLeft left -> left(state, left);
    };
  }

  private static RoundStep<IslandDuel> left(IslandDuel state, PlayerLeft left) {
    IslandDuel without = state.without(left.player());
    if (!without.hasPlayers()) {
      return RoundStep.withoutEffects(without.in(new Over()));
    }
    return switch (without.phase()) {
      case Settling settling when without.playersOf(settling.team()).isEmpty() ->
          RoundStep.withoutEffects(settleOrRoll(without, left.at()));
      case Rolling rolling when without.playersOf(rolling.team()).isEmpty() ->
          RoundStep.withoutEffects(
              without.in(new Rolling(limitFrom(left.at(), IslandRules.ROLL), without.roller())));
      default -> goOn(without, List.of(), left.at());
    };
  }

  private static RoundStep<IslandDuel> timeUp(IslandDuel state, Instant at) {
    return switch (state.phase()) {
      case Settling settling ->
          settled(state, settling.team(), IslandBots.bestCorner(state, settling.team()), at);
      case Rolling rolling -> thrown(state, at);
      case Harvest harvest -> building(state, harvest, at);
      case Building building -> afterBuilding(state, List.of(), at);
      case Result result -> RoundStep.withoutEffects(state.in(new Over()));
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<IslandDuel> acted(IslandDuel state, PlayerActed acted) {
    if (acted.action() == RoundAction.SUGGEST) {
      return RoundStep.withoutEffects(
          state.withTip(new IslandTip(acted.player(), String.valueOf(acted.input().text()))));
    }
    Team team = state.teamOf(acted.player()).orElseThrow();
    Instant at = acted.at();
    return switch (IslandCommand.of(acted.input().text())) {
      case IslandCommand.Roll roll -> thrown(state, at);
      case IslandCommand.BuildVillage village when state.phase() instanceof Settling ->
          settled(state, team, village.corner(), at);
      case IslandCommand.BuildVillage village ->
          built(
              state,
              team,
              IslandBuilding.VILLAGE,
              state.island().withVillage(village.corner(), team),
              at);
      case IslandCommand.BuildCastle castle ->
          built(state, team, IslandBuilding.CASTLE, state.island().withCastle(castle.corner()), at);
      case IslandCommand.BuildRoad road ->
          built(state, team, IslandBuilding.ROAD, state.island().withRoad(road.road(), team), at);
      case IslandCommand.Swap swap ->
          goOn(
              acting(
                  state.withStock(team, state.stockOf(team).swapped(swap.given(), swap.taken())),
                  team,
                  at),
              List.of(),
              at);
      case IslandCommand.Done done -> goOn(finished(state, team), List.of(), at);
    };
  }

  private static RoundStep<IslandDuel> settled(
      IslandDuel state, Team team, int corner, Instant at) {
    IslandDuel settled = state.with(state.island().withVillage(corner, team)).withNextBuilder(team);
    return new RoundStep<>(
        settleOrRoll(settled, at),
        List.of(new ForEveryone(new IslandBuilt(IslandBuilding.VILLAGE, team))));
  }

  private static RoundStep<IslandDuel> thrown(IslandDuel state, Instant at) {
    IslandDice dice = IslandDice.of(state.seed(), state.round());
    Map<Team, IslandStock> yields = state.island().yieldsOf(dice);
    IslandDuel next = state;
    for (Team team : Team.values()) {
      IslandStock stock = state.stockOf(team);
      // Nobody goes away empty: a card of what the team has least of consoles it.
      IslandStock yield =
          yields.get(team).sum() == 0
              ? IslandStock.EMPTY.plus(stock.scarcest(), 1)
              : yields.get(team);
      yields.put(team, yield);
      next = next.withStock(team, stock.plus(yield));
    }
    return new RoundStep<>(
        next.in(new Harvest(limitFrom(at, IslandRules.HARVEST), dice, yields)),
        List.of(new ForEveryone(new IslandDiceThrown(dice))));
  }

  private static RoundStep<IslandDuel> building(IslandDuel state, Harvest harvest, Instant at) {
    TimeLimit limit = limitFrom(at, Duration.ofSeconds(state.settings().secondsToBuild()));
    Building building =
        withIdleTeamsDone(state, new Building(limit, harvest.dice(), Set.of(), Map.of()));
    return building.done().size() == Team.values().length
        ? afterBuilding(state, List.of(), at)
        : RoundStep.withoutEffects(state.in(building));
  }

  /** A team without players or without anything it could do needs no time. */
  private static Building withIdleTeamsDone(IslandDuel state, Building building) {
    Set<Team> done = EnumSet.noneOf(Team.class);
    for (Team team : Team.values()) {
      if (building.done().contains(team)
          || state.playersOf(team).isEmpty()
          || !state.canBuildOrSwap(team)) {
        done.add(team);
      }
    }
    return building.withDone(done);
  }

  private static RoundStep<IslandDuel> built(
      IslandDuel state, Team team, IslandBuilding building, Island island, Instant at) {
    IslandDuel next = state.withStock(team, state.stockOf(team).without(building)).with(island);
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(new ForEveryone(new IslandBuilt(building, team)));
    @Nullable Team holder = island.longRoad();
    if (holder != null && holder != state.island().longRoad()) {
      effects.add(new ForEveryone(new IslandLongRoadWon(holder)));
    }
    return goOn(acting(next, team, at), effects, at);
  }

  private static IslandDuel acting(IslandDuel state, Team team, Instant at) {
    return state.phase() instanceof Building building
        ? state.in(building.actedBy(team, at))
        : state;
  }

  private static IslandDuel finished(IslandDuel state, Team team) {
    if (!(state.phase() instanceof Building building)) {
      return state;
    }
    Set<Team> done = EnumSet.of(team);
    done.addAll(building.done());
    return state.in(building.withDone(done));
  }

  /** The round goes on once both teams are done; a tip for a place that is taken now is gone. */
  private static RoundStep<IslandDuel> goOn(
      IslandDuel state, List<RoundEffect> effects, Instant at) {
    if (!(state.phase() instanceof Building building)) {
      return new RoundStep<>(state, effects);
    }
    Building next = withIdleTeamsDone(state, building);
    if (next.done().size() == Team.values().length) {
      return afterBuilding(state, effects, at);
    }
    IslandDuel going = state.in(next).withoutTips();
    for (IslandTip tip : state.tips()) {
      Team team = state.teamOf(tip.player()).orElseThrow();
      if (isPlace(going, team, IslandCommand.of(tip.command()))) {
        going = going.withTip(tip);
      }
    }
    return new RoundStep<>(going, effects);
  }

  private static RoundStep<IslandDuel> afterBuilding(
      IslandDuel state, List<RoundEffect> effects, Instant at) {
    IslandDuel next = nextRoundOrResult(state, at);
    if (!(next.phase() instanceof Result)) {
      return new RoundStep<>(next, effects);
    }
    int red = next.island().pointsOf(Team.RED);
    int blue = next.island().pointsOf(Team.BLUE);
    @Nullable Team winner = red == blue ? null : red > blue ? Team.RED : Team.BLUE;
    List<RoundEffect> all = new ArrayList<>(effects);
    all.add(new ForEveryone(new IslandWon(winner)));
    return new RoundStep<>(next, all);
  }

  private static IslandDuel nextRoundOrResult(IslandDuel state, Instant at) {
    return state.isDecided()
        ? state.withoutTips().in(new Result(limitFrom(at, IslandRules.RESULT)))
        : nextRound(state, at);
  }

  @Override
  public boolean allows(IslandDuel state, Nickname player, RoundAction action) {
    Optional<Team> team = state.teamOf(player).filter(state::isAtTurn);
    if (team.isEmpty()) {
      return false;
    }
    boolean builds = state.builderOf(team.get()).filter(player::equals).isPresent();
    return switch (action) {
      case ANSWER -> builds;
      case SUGGEST -> !builds && !(state.phase() instanceof Rolling);
      case BUZZ, ACCEPT_ANSWER, DRAW -> false;
    };
  }

  @Override
  public void checkInput(IslandDuel state, Nickname player, RoundAction action, RoundInput input) {
    IslandCommand command = IslandCommand.of(input.text());
    Team team = state.teamOf(player).orElseThrow();
    boolean fits =
        switch (command) {
          case IslandCommand.Place place when action == RoundAction.SUGGEST ->
              isPlace(state, team, place);
          case IslandCommand.Place place -> {
            if (!isPlace(state, team, place)) {
              throw new RejectionException("Hier könnt ihr nicht bauen.");
            }
            if (state.phase() instanceof Building && !state.stockOf(team).pays(buildingOf(place))) {
              throw new RejectionException("Dafür reicht euer Vorrat nicht.");
            }
            yield true;
          }
          case IslandCommand.Roll roll ->
              action == RoundAction.ANSWER && state.phase() instanceof Rolling;
          case IslandCommand.Swap swap ->
              action == RoundAction.ANSWER
                  && state.phase() instanceof Building
                  && swap.given() != swap.taken()
                  && state.stockOf(team).canSwap(swap.given());
          case IslandCommand.Done done ->
              action == RoundAction.ANSWER && state.phase() instanceof Building;
        };
    if (!fits) {
      throw new RejectionException(IslandCommand.REJECTED);
    }
  }

  private static IslandBuilding buildingOf(IslandCommand.Place place) {
    return switch (place) {
      case IslandCommand.BuildRoad road -> IslandBuilding.ROAD;
      case IslandCommand.BuildVillage village -> IslandBuilding.VILLAGE;
      case IslandCommand.BuildCastle castle -> IslandBuilding.CASTLE;
    };
  }

  private static boolean isPlace(IslandDuel state, Team team, IslandCommand command) {
    Island island = state.island();
    if (state.phase() instanceof Settling) {
      return command instanceof IslandCommand.BuildVillage(int corner)
          && island.freeCorners().contains(corner);
    }
    return state.phase() instanceof Building
        && switch (command) {
          case IslandCommand.BuildRoad(IslandRoad road) -> island.roadPlaces(team).contains(road);
          case IslandCommand.BuildVillage(int corner) ->
              island.villagePlaces(team).contains(corner);
          case IslandCommand.BuildCastle(int corner) -> island.castlePlaces(team).contains(corner);
          default -> false;
        };
  }

  @Override
  public IslandDuelView viewFor(IslandDuel state, Viewer viewer) {
    return IslandDuelView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(IslandDuel state) {
    return switch (state.phase()) {
      case Settling settling -> Optional.of(settling.timeLimit());
      case Rolling rolling -> Optional.of(rolling.timeLimit());
      case Harvest harvest -> Optional.of(harvest.timeLimit());
      case Building building -> Optional.of(building.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(IslandDuel state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(IslandDuel state, Nickname bot, BotLevel level) {
    return allows(state, bot, RoundAction.ANSWER)
        ? Optional.of(IslandBots.moveOf(state, bot, level))
        : Optional.empty();
  }
}
