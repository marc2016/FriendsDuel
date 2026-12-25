package de.friendsduel.round.stackingtower;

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
import de.friendsduel.round.stackingtower.StackingPhase.Building;
import de.friendsduel.round.stackingtower.StackingPhase.Closing;
import de.friendsduel.round.stackingtower.StackingPhase.Countdown;
import de.friendsduel.round.stackingtower.StackingPhase.Over;
import de.friendsduel.round.stackingtower.StackingPhase.Result;
import de.friendsduel.round.stackingtower.StackingTowerEffect.BrickDropped;
import de.friendsduel.round.stackingtower.StackingTowerEffect.BrickExpired;
import de.friendsduel.round.stackingtower.StackingTowerEffect.TowerFinished;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

/**
 * Both teams build a tower at once: a brick swings over it, the player at turn drops it, and what
 * stands over is cut off. A drop comes as {@code BUZZ} with the brick's number and the duration the
 * device measured since the brick began to swing, so the place that counts is the place the player
 * saw, whatever the connection.
 */
@Component
class StackingTowerRoundType implements RoundType<StackingTowerSettings, StackingTower> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Stein pendelt über dem Turm, ein Tipp lässt ihn fallen. Was übersteht, wird abgeschnitten. Der höhere Turm gewinnt.",
          List.of(
              "Ein Stein pendelt über deinem Turm.",
              "Tippe, um ihn fallen zu lassen. Was übersteht, fällt weg.",
              "Das Team mit dem höheren Turm gewinnt."),
          Lineup.EVERYONE,
          2);

  @Override
  public String id() {
    return "stackingTower";
  }

  @Override
  public String name() {
    return "Stapelturm";
  }

  @Override
  public GameLevel level() {
    return GameLevel.BEGINNER;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public StackingTowerSettings defaultSettings() {
    return new StackingTowerSettings(60, 20, 5);
  }

  @Override
  public Class<StackingTowerSettings> settingsType() {
    return StackingTowerSettings.class;
  }

  @Override
  public Class<StackingTower> stateType() {
    return StackingTower.class;
  }

  @Override
  public StackingTower start(StackingTowerSettings settings, RoundStart start) {
    Map<Team, Tower> towers = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      towers.put(team, Tower.emptyFor(team));
    }
    return new StackingTower(
        settings,
        start.teams(),
        Set.of(),
        new Countdown(new TimeLimit(start.at(), start.at().plus(StackingTowerRules.COUNTDOWN))),
        null,
        Map.copyOf(towers));
  }

  @Override
  public RoundStep<StackingTower> handle(StackingTower state, RoundEvent event) {
    return switch (event) {
      case TimeUp timeUp when state.phase() instanceof Countdown ->
          RoundStep.withoutEffects(building(state, timeUp.at()));
      case TimeUp timeUp when state.phase() instanceof Building ->
          RoundStep.withoutEffects(
              state.in(new Closing(timeUp.at().plus(StackingTowerRules.CLOSING))));
      case TimeUp timeUp when state.phase() instanceof Result result ->
          RoundStep.withoutEffects(state.in(new Over(result.winners())));
      case PlayerActed acted when building(state) -> dropped(state, acted);
      case WakeUp wakeUp when building(state) -> woken(state, wakeUp.at());
      case PlayerLeft left when !(state.phase() instanceof Over) -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static boolean building(StackingTower state) {
    return state.phase() instanceof Building || state.phase() instanceof Closing;
  }

  private static StackingTower building(StackingTower state, Instant at) {
    Map<Team, Tower> towers = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      List<Nickname> members = state.membersOf(team);
      int first = members.isEmpty() ? -1 : Turns.next(members, state.removed(), -1);
      Tower tower = Tower.emptyFor(team);
      towers.put(
          team,
          first < 0 ? tower : tower.turnTo(first, new PendingBrick(1, members.get(first), 0)));
    }
    return state.anchoredAt(
        at, new Building(new TimeLimit(at, at.plusSeconds(state.settings().seconds()))), towers);
  }

  private static RoundStep<StackingTower> dropped(StackingTower state, PlayerActed acted) {
    Optional<Team> team = state.teamOf(acted.player());
    if (team.isEmpty()) {
      return RoundStep.withoutEffects(state);
    }
    Tower tower = state.towerOf(team.get());
    PendingBrick swing = tower.swing();
    Integer duration = acted.input().durationMillis();
    long atMillis = state.millisAfterAnchor(acted.at());
    if (swing == null
        || !swing.player().equals(acted.player())
        || !Objects.equals(acted.input().choice(), swing.number())
        || duration == null
        || swing.startMillis() + duration > atMillis + StackingTowerRules.GRACE_MILLIS) {
      return RoundStep.withoutEffects(state);
    }
    int width = tower.top().width();
    int position = Swing.position(duration, width, tower.height(), swing.number());
    Placement placement = Placement.of(tower.top(), position);
    Tower after = state.advanced(tower.with(placement.placed()), atMillis);
    return new RoundStep<>(
        state.with(after),
        List.of(
            new ForEveryone(
                new BrickDropped(
                    team.get(),
                    acted.player().value(),
                    placement.outcome().name().toLowerCase(Locale.ROOT),
                    position,
                    width,
                    placement.cutPosition(),
                    placement.cutWidth(),
                    after.height()))));
  }

  private static RoundStep<StackingTower> woken(StackingTower state, Instant at) {
    long atMillis = state.millisAfterAnchor(at);
    StackingTower now = state;
    List<RoundEffect> effects = new ArrayList<>();
    for (Team team : Team.values()) {
      Tower tower = now.towerOf(team);
      PendingBrick swing = tower.swing();
      if (swing != null && atMillis >= expiresAt(swing)) {
        now = now.with(now.advanced(tower, atMillis));
        effects.add(new ForEveryone(new BrickExpired(team, swing.player().value())));
      }
    }
    if (now.phase() instanceof Closing closing && !at.isBefore(closing.until())) {
      List<Team> winners = StackingTowerScoring.winners(now);
      Map<Team, Tower> settled = new EnumMap<>(Team.class);
      for (Team team : Team.values()) {
        Tower tower = now.towerOf(team);
        settled.put(team, tower.turnTo(-1, null));
      }
      now =
          new StackingTower(
              now.settings(),
              now.teams(),
              now.removed(),
              new Result(new TimeLimit(at, at.plus(StackingTowerRules.RESULT)), winners),
              now.anchor(),
              Map.copyOf(settled));
      effects.add(new ForEveryone(new TowerFinished(winners)));
    }
    return new RoundStep<>(now, effects);
  }

  private static long expiresAt(PendingBrick swing) {
    return swing.startMillis()
        + StackingTowerRules.THINKING_MILLIS
        + StackingTowerRules.GRACE_MILLIS;
  }

  private static RoundStep<StackingTower> left(StackingTower state, PlayerLeft left) {
    Optional<Team> team = state.teamOf(left.player());
    if (team.isEmpty() || state.removed().contains(left.player())) {
      return RoundStep.withoutEffects(state);
    }
    StackingTower without = state.without(left.player());
    Tower tower = without.towerOf(team.get());
    PendingBrick swing = tower.swing();
    boolean atTurn =
        tower.turn() >= 0 && without.membersOf(team.get()).get(tower.turn()).equals(left.player());
    if (!atTurn || !building(without)) {
      return RoundStep.withoutEffects(without);
    }
    return RoundStep.withoutEffects(
        without.with(
            without.advanced(withNumber(tower, swing), without.millisAfterAnchor(left.at()))));
  }

  /** A brick that never fell keeps its number for the next player. */
  private static Tower withNumber(Tower tower, @Nullable PendingBrick swing) {
    return swing == null
        ? tower
        : new Tower(tower.team(), tower.bricks(), tower.turn(), null, swing.number() - 1);
  }

  /** Only the player at turn of a team whose brick swings may drop it. */
  @Override
  public boolean allows(StackingTower state, Nickname player, RoundAction action) {
    if (action != RoundAction.BUZZ || !building(state) || state.removed().contains(player)) {
      return false;
    }
    return state
        .teamOf(player)
        .map(team -> state.towerOf(team).swing())
        .map(swing -> swing.player().equals(player))
        .orElse(false);
  }

  @Override
  public void checkInput(
      StackingTower state, Nickname player, RoundAction action, RoundInput input) {
    PendingBrick swing = state.teamOf(player).map(team -> state.towerOf(team).swing()).orElse(null);
    if (swing == null || !Objects.equals(input.choice(), swing.number())) {
      throw new RejectionException("Dieser Stein ist schon gefallen.");
    }
    Integer duration = input.durationMillis();
    if (duration == null) {
      throw new RejectionException("Bitte nutze den Knopf der Runde.");
    }
    if (duration < 0 || duration > StackingTowerRules.THINKING_MILLIS) {
      throw new RejectionException("Diese Zeit kann nicht stimmen.");
    }
    if (state.phase() instanceof Closing
        && swing.startMillis() + duration >= state.buildEndMillis()) {
      throw new RejectionException("Die Bauzeit ist vorbei.");
    }
  }

  @Override
  public StackingTowerView viewFor(StackingTower state, Viewer viewer) {
    return StackingTowerView.of(state, viewer);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(StackingTower state, Nickname bot, BotLevel level) {
    return StackingTowerBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<TimeLimit> timeLimit(StackingTower state) {
    return switch (state.phase()) {
      case Countdown countdown -> Optional.of(countdown.timeLimit());
      case Building building -> Optional.of(building.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Closing closing -> Optional.empty();
      case Over over -> Optional.empty();
    };
  }

  /** The first brick to expire, and in the closing second its end. */
  @Override
  public Optional<Instant> wakeUpAt(StackingTower state) {
    if (!building(state)) {
      return Optional.empty();
    }
    Optional<Instant> earliest =
        state.towers().values().stream()
            .map(Tower::swing)
            .filter(Objects::nonNull)
            .map(swing -> state.afterAnchor(expiresAt(swing)))
            .min(Instant::compareTo);
    if (state.phase() instanceof Closing closing) {
      return Optional.of(
          earliest.filter(at -> at.isBefore(closing.until())).orElse(closing.until()));
    }
    return earliest;
  }

  /** The start of the building time: every device draws the swinging bricks from it. */
  @Override
  public Optional<Instant> signalAt(StackingTower state) {
    return building(state) ? Optional.ofNullable(state.anchor()) : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(StackingTower state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      points.put(team, StackingTowerScoring.pointsOf(state, team));
    }
    return Optional.of(points);
  }
}
