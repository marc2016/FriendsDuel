package de.friendsduel.round.sockhunt;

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
import de.friendsduel.round.sockhunt.SockHuntEffect.AimsMoved;
import de.friendsduel.round.sockhunt.SockHuntEffect.CatWoken;
import de.friendsduel.round.sockhunt.SockHuntEffect.GoldCaught;
import de.friendsduel.round.sockhunt.SockHuntEffect.PairCaught;
import de.friendsduel.round.sockhunt.SockHuntEffect.PegThrown;
import de.friendsduel.round.sockhunt.SockHuntEffect.SeenAim;
import de.friendsduel.round.sockhunt.SockHuntPhase.Over;
import de.friendsduel.round.sockhunt.SockHuntPhase.Playing;
import de.friendsduel.round.sockhunt.SockHuntPhase.Ready;
import de.friendsduel.round.sockhunt.SockHuntPhase.Result;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

/**
 * Winged socks cross the yard and everybody throws clothes pegs at them at the same time. The
 * devices work out the flights themselves and tell where and when a peg was thrown; the server
 * decides what it hit.
 */
@Component
class SockHuntRoundType implements RoundType<SockHuntSettings, SockHunt> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Geflügelte Socken flattern über den Hof, und alle werfen gleichzeitig mit"
              + " Wäscheklammern danach. Je kleiner die Socke, desto mehr Punkte.",
          List.of(
              "Ziel auf eine Socke und wirf eine Klammer.",
              "Zwei gleiche Socken im Team sind ein Paar: 3 Punkte extra.",
              "Lass die schlafende Katze in Ruhe, sie kostet Punkte."),
          Lineup.EVERYONE,
          2);

  @Override
  public String id() {
    return "sockHunt";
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
  public String name() {
    return "Sockenjagd";
  }

  @Override
  public SockHuntSettings defaultSettings() {
    return new SockHuntSettings(90, 10);
  }

  @Override
  public Class<SockHuntSettings> settingsType() {
    return SockHuntSettings.class;
  }

  @Override
  public Class<SockHunt> stateType() {
    return SockHunt.class;
  }

  @Override
  public SockHunt start(SockHuntSettings settings, RoundStart start) {
    List<Hunter> hunters = new ArrayList<>();
    for (Team team : Team.values()) {
      for (Nickname player : start.teams().getOrDefault(team, List.of())) {
        hunters.add(Hunter.ready(player, team, hunters.size()));
      }
    }
    return new SockHunt(
        settings,
        Flights.of(start.seed(), settings.seconds(), hunters.size()),
        List.of(),
        List.copyOf(hunters),
        0,
        0,
        new Ready(limitFrom(start.at(), SockHuntRules.READY)));
  }

  private static TimeLimit limitFrom(Instant at, Duration duration) {
    return new TimeLimit(at, at.plus(duration));
  }

  @Override
  public RoundStep<SockHunt> handle(SockHunt state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted ->
          state.phase() instanceof Playing(TimeLimit limit)
              ? acted(state, acted, limit)
              : RoundStep.light(state, List.of());
      case WakeUp wakeUp ->
          state.phase() instanceof Playing
              ? RoundStep.light(state.nextTick(), List.of(new ForEveryone(aimsOf(state))))
              : RoundStep.withoutEffects(state);
      case TimeUp timeUp ->
          RoundStep.withoutEffects(
              state.in(
                  switch (state.phase()) {
                    case Ready ready ->
                        new Playing(
                            limitFrom(timeUp.at(), Duration.ofSeconds(state.settings().seconds())));
                    case Playing playing ->
                        new Result(limitFrom(timeUp.at(), SockHuntRules.RESULT));
                    case Result result -> new Over();
                    case Over over -> over;
                  }));
      case PlayerLeft left -> RoundStep.withoutEffects(state.without(left.player()));
    };
  }

  private static AimsMoved aimsOf(SockHunt state) {
    return new AimsMoved(
        state.hunters().stream()
            .map(hunter -> new SeenAim(hunter.player().value(), hunter.x(), hunter.y()))
            .toList());
  }

  private static RoundStep<SockHunt> acted(SockHunt state, PlayerActed acted, TimeLimit limit) {
    Nickname player = acted.player();
    return switch (SockCommand.of(acted.input().text())) {
      case SockCommand.Aim aim ->
          RoundStep.light(
              state.changing(player, hunter -> hunter.aimed(aim.x(), aim.y())), List.of());
      case SockCommand.Reload reload ->
          RoundStep.light(
              state.changing(player, hunter -> hunter.reloaded(timeOf(acted, limit))), List.of());
      case SockCommand.Throw peg -> {
        int time = timeOf(acted, limit);
        yield state
            .hunter(player)
            .filter(hunter -> hunter.canThrow(time))
            .map(hunter -> thrown(state, hunter, peg, time))
            .orElse(RoundStep.light(state, List.of()));
      }
    };
  }

  /**
   * When the player acted, in milliseconds since the hunt began. The device says it, so that a slow
   * connection does not make a good throw miss, but only within what a connection explains.
   */
  private static int timeOf(PlayerActed acted, TimeLimit limit) {
    int now = (int) Duration.between(limit.start(), acted.at()).toMillis();
    int said = Objects.requireNonNull(acted.input().durationMillis());
    return Math.clamp(said, Math.max(0, now - SockHuntRules.LATEST_MILLIS), Math.max(0, now));
  }

  private static RoundStep<SockHunt> thrown(
      SockHunt state, Hunter hunter, SockCommand.Throw peg, int time) {
    Nickname player = hunter.player();
    Team team = hunter.team();
    SockHunt after = state.changing(player, before -> before.afterThrowing(time, peg.x(), peg.y()));
    Optional<Sock> hit =
        state.flyingAt(time).stream()
            .filter(sock -> sock.isHitAt(time, peg.x(), peg.y()))
            .findFirst();
    if (hit.isPresent()) {
      return caught(after, hunter, peg, time, hit.get());
    }
    if (hitsCat(peg) && state.isCatAsleepAt(time)) {
      return RoundStep.light(
          after
              .withCatAwakeUntil(time + SockHuntRules.CAT_AWAKE_MILLIS)
              .changing(player, before -> before.rewarded(SockHuntRules.CAT_POINTS, 0, 0)),
          List.of(
              thrownEffect(hunter, peg, time, null, SockHuntRules.CAT_POINTS, false),
              new ForEveryone(new CatWoken(player.value(), team))));
    }
    return RoundStep.light(after, List.of(thrownEffect(hunter, peg, time, null, 0, false)));
  }

  private static RoundStep<SockHunt> caught(
      SockHunt after, Hunter hunter, SockCommand.Throw peg, int time, Sock sock) {
    String nickname = hunter.player().value();
    Team team = hunter.team();
    boolean pair = after.completesPair(sock, team);
    int points = sock.points() + (pair ? SockHuntRules.PAIR_POINTS : 0);
    List<RoundEffect> effects = new ArrayList<>();
    effects.add(thrownEffect(hunter, peg, time, sock.id(), points, pair));
    if (pair) {
      effects.add(new ForEveryone(new PairCaught(nickname, team)));
    }
    if (sock.isGolden()) {
      effects.add(new ForEveryone(new GoldCaught(nickname, team)));
    }
    return RoundStep.light(
        after
            .withCaught(sock, team)
            .changing(hunter.player(), before -> before.rewarded(points, 1, pair ? 1 : 0)),
        effects);
  }

  private static ForEveryone thrownEffect(
      Hunter hunter,
      SockCommand.Throw peg,
      int time,
      @Nullable Integer sock,
      int points,
      boolean pair) {
    return new ForEveryone(
        new PegThrown(
            hunter.player().value(), hunter.team(), peg.x(), peg.y(), time, sock, points, pair));
  }

  private static boolean hitsCat(SockCommand.Throw peg) {
    return Math.abs(peg.x() - SockHuntRules.CAT_X) <= SockHuntRules.HALF_CAT_WIDTH
        && Math.abs(peg.y() - SockHuntRules.CAT_Y) <= SockHuntRules.HALF_CAT_HEIGHT;
  }

  /**
   * Every player of the round may always send something, because a throw can still be on its way
   * when the hunt ends; what does not fit the phase stays without effect.
   */
  @Override
  public boolean allows(SockHunt state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && !(state.phase() instanceof Over)
        && state.hunter(player).isPresent();
  }

  @Override
  public void checkInput(SockHunt state, Nickname player, RoundAction action, RoundInput input) {
    SockCommand command = SockCommand.of(input.text());
    if (!(command instanceof SockCommand.Aim) && input.durationMillis() == null) {
      throw new RejectionException("Das geht bei der Sockenjagd nicht.");
    }
  }

  @Override
  public SockHuntView viewFor(SockHunt state, Viewer viewer) {
    return SockHuntView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(SockHunt state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit());
      case Playing playing -> Optional.of(playing.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(SockHunt state) {
    return state.phase() instanceof Playing(TimeLimit limit)
        ? Optional.of(SockHuntRules.tickAfter(limit.start(), state.tick() + 1))
            .filter(next -> next.isBefore(limit.end()))
        : Optional.empty();
  }

  /** The start of the hunt, from which every device works out where the socks are. */
  @Override
  public Optional<Instant> signalAt(SockHunt state) {
    return switch (state.phase()) {
      case Ready ready -> Optional.of(ready.timeLimit().end());
      case Playing playing -> Optional.of(playing.timeLimit().start());
      case Result result -> Optional.empty();
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(SockHunt state) {
    return state.phase() instanceof Over ? Optional.of(state.roundPoints()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(SockHunt state, Nickname bot, BotLevel level) {
    return state.phase() instanceof Playing(TimeLimit limit)
        ? state.hunter(bot).flatMap(hunter -> SockBots.hunts(state, hunter, level, limit))
        : Optional.empty();
  }
}
