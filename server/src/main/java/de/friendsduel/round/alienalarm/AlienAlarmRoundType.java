package de.friendsduel.round.alienalarm;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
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
import de.friendsduel.round.alienalarm.AlienAlarmEffect.AliensMoved;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.PowerUsed;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.ShockWave;
import de.friendsduel.round.alienalarm.AlienAlarmEffect.StationHit;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Over;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Playing;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Ready;
import de.friendsduel.round.alienalarm.AlienAlarmPhase.Result;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.IntStream;
import org.springframework.stereotype.Component;

/**
 * One team defends a space station in the middle with lasers. Each player of the other team has a
 * part of the edge and sends aliens from there. Then they swap.
 */
@Component
class AlienAlarmRoundType implements RoundType<AlienAlarmSettings, AlienAlarm> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Ein Team verteidigt mit Lasern eine Raumstation, das andere schickt von allen Seiten"
              + " Aliens. Danach wird getauscht. Es zählt, wie viel Energie der Station bleibt.",
          List.of(
              "Verteidiger: Ziel auf die Aliens und halte den Laser gedrückt.",
              "Ein heißer Laser braucht eine Pause.",
              "Angreifer: Wähl ein Alien und tippe auf deinen Rand."),
          Lineup.TEAM_VS_TEAM,
          4);

  @Override
  public String id() {
    return "alienAlarm";
  }

  @Override
  public GameLevel level() {
    return GameLevel.INTERMEDIATE;
  }

  @Override
  public RoundTypePresentation presentation() {
    return PRESENTATION;
  }

  @Override
  public String name() {
    return "Alien-Alarm";
  }

  @Override
  public AlienAlarmSettings defaultSettings() {
    return new AlienAlarmSettings(90, 10);
  }

  @Override
  public Class<AlienAlarmSettings> settingsType() {
    return AlienAlarmSettings.class;
  }

  @Override
  public Class<AlienAlarm> stateType() {
    return AlienAlarm.class;
  }

  @Override
  public AlienAlarm start(AlienAlarmSettings settings, RoundStart start) {
    return halfFrom(
        new AlienAlarm(
            settings,
            start.teams(),
            start.seed(),
            0,
            start.seed() % 2 == 0 ? Team.BLUE : Team.RED,
            0,
            0,
            List.of(),
            List.of(),
            List.of(),
            List.of(),
            0,
            0,
            new Over(),
            Set.of(),
            List.of()),
        start.at());
  }

  /** The next half with swapped teams; without defenders or attackers the round is over. */
  private static AlienAlarm halfFrom(AlienAlarm before, Instant at) {
    int half = before.half() + 1;
    Team defenders = AlienAlarmRules.otherThan(before.defenders());
    List<Nickname> defending = before.playersOf(defenders);
    List<Nickname> attacking = before.playersOf(before.defenders());
    if (half > AlienAlarmRules.HALVES || defending.isEmpty() || attacking.isEmpty()) {
      return before.in(new Over());
    }
    int hull = AlienAlarmRules.HULL_PER_DEFENDER * defending.size();
    return new AlienAlarm(
        before.settings(),
        before.teams(),
        before.seed(),
        half,
        defenders,
        hull,
        hull,
        IntStream.range(0, defending.size())
            .mapToObj(index -> Defender.at(defending.get(index), index, defending.size()))
            .toList(),
        IntStream.range(0, attacking.size())
            .mapToObj(index ->
                new Attacker(attacking.get(index), index, AlienAlarmRules.START_ENERGY, 0, 0))
            .toList(),
        List.of(),
        List.of(),
        1,
        0,
        new Ready(limitFrom(at, AlienAlarmRules.READY)),
        before.removed(),
        before.results());
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  @Override
  public RoundStep<AlienAlarm> handle(AlienAlarm state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(state, acted);
      case WakeUp wakeUp ->
          state.phase() instanceof Playing
              ? ticked(state, wakeUp.at())
              : RoundStep.withoutEffects(state);
      case TimeUp timeUp ->
          RoundStep.withoutEffects(
              switch (state.phase()) {
                case Ready ready ->
                    state.in(
                        new Playing(
                            limitFrom(
                                timeUp.at(), Duration.ofSeconds(state.settings().seconds()))));
                case Playing playing -> finished(state, timeUp.at());
                case Result result -> halfFrom(state, timeUp.at());
                case Over over -> state;
              });
      case PlayerLeft left -> RoundStep.withoutEffects(left(state, left));
    };
  }

  private static RoundStep<AlienAlarm> acted(AlienAlarm state, PlayerActed acted) {
    if (!(state.phase() instanceof Playing)) {
      return RoundStep.light(state, List.of());
    }
    Command command = Command.of(acted.input().text());
    AlienAlarm after = acted(state, acted.player(), command);
    return RoundStep.light(
        after,
        command instanceof Command.Power power && !after.equals(state)
            ? List.of(new ForEveryone(new PowerUsed(power.power())))
            : List.of());
  }

  private static AlienAlarm acted(AlienAlarm state, Nickname player, Command command) {
    return switch (command) {
      case Command.Aim aim when aim.half() == state.half() ->
          state
              .defender(player)
              .map(defender ->
                  state.withDefender(defender.aimed(aim.angle(), aim.fires(), state.tick())))
              .orElse(state);
      case Command.Send send when send.half() == state.half() && !state.isFull() ->
          state
              .attacker(player)
              .filter(attacker -> attacker.canPay(send.kind().price()))
              .filter(attacker -> state.sectionOf(player).contains(send.edge()))
              .map(attacker ->
                  state
                      .withAttacker(attacker.afterPaying(send.kind().price()))
                      .withGate(
                          new Gate(
                              send.edge(),
                              send.kind(),
                              attacker.colour(),
                              state.tick() + AlienAlarmRules.GATE_TICKS)))
              .orElse(state);
      case Command.Power power when power.half() == state.half() ->
          state
              .attacker(player)
              .filter(attacker -> attacker.canPay(power.power().price()))
              .flatMap(attacker -> powerUsed(state, attacker, power.power()))
              .orElse(state);
      case Command.Aim late -> state;
      case Command.Send late -> state;
      case Command.Power late -> state;
    };
  }

  /** Empty if the power would have no effect now, so that nobody pays for nothing. */
  private static Optional<AlienAlarm> powerUsed(
      AlienAlarm state, Attacker attacker, AlienPower power) {
    Attacker paid = attacker.afterPaying(power.price());
    return switch (power) {
      case TURBO ->
          attacker.turbo() > 0
              ? Optional.empty()
              : Optional.of(state.withAttacker(paid.withTurbo()));
      case STOERUNG ->
          state
              .nextToJam(attacker.player())
              .map(defender -> state.withAttacker(paid).withDefender(defender.withJam()));
    };
  }

  private static RoundStep<AlienAlarm> ticked(AlienAlarm state, Instant at) {
    AlienTick tick = AlienTick.of(state);
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(new ForEveryone(new AliensMoved(AlarmPicture.of(tick.round(), tick.bursts()))));
    if (tick.shock()) {
      effects.add(new ForEveryone(new ShockWave(state.defenders())));
    } else if (tick.stationHit()) {
      effects.add(new ForEveryone(new StationHit()));
    }
    return tick.round().hull() == 0
        ? new RoundStep<>(finished(tick.round(), at), effects)
        : RoundStep.light(tick.round(), effects);
  }

  private static AlienAlarm left(AlienAlarm state, PlayerLeft left) {
    AlienAlarm without = state.without(left.player());
    boolean nobodyToPlay = without.defending().isEmpty() || without.attacking().isEmpty();
    return state.phase() instanceof Playing && nobodyToPlay
        ? finished(without, left.at())
        : without;
  }

  private static AlienAlarm finished(AlienAlarm state, Instant at) {
    return state.finished(new Result(limitFrom(at, AlienAlarmRules.RESULT)));
  }

  /**
   * Every player of the round may always send something, because an aim can still be on its way
   * when the half ends; what does not fit the phase stays without effect.
   */
  @Override
  public boolean allows(AlienAlarm state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(state.phase() instanceof Over)
        && state.takesPart(player);
  }

  @Override
  public void checkInput(AlienAlarm state, Nickname player, RoundAction action, RoundInput input) {
    Command.of(input.text());
  }

  @Override
  public AlienAlarmView viewFor(AlienAlarm state, Viewer viewer) {
    return AlienAlarmView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(AlienAlarm state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit());
      case Playing playing -> Optional.of(playing.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(AlienAlarm state) {
    return state.phase() instanceof Playing(TimeLimit limit)
        ? Optional.of(AlienAlarmRules.tickAfter(limit.start(), state.tick() + 1))
            .filter(next -> next.isBefore(limit.end()))
        : Optional.empty();
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(AlienAlarm state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (StationResult result : state.results()) {
      result.points().forEach((team, more) -> points.merge(team, more, Integer::sum));
    }
    return Optional.of(points);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(AlienAlarm state, Nickname bot, BotLevel level) {
    if (!(state.phase() instanceof Playing(TimeLimit time))) {
      return Optional.empty();
    }
    return state
        .defender(bot)
        .map(defender -> AlienBots.defends(state, defender, level, time))
        .or(() ->
            state.attacker(bot).flatMap(attacker -> AlienBots.attacks(state, attacker, level)));
  }
}
