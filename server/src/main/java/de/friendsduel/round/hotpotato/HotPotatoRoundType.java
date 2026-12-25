package de.friendsduel.round.hotpotato;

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
import de.friendsduel.round.RoundEvent.WakeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.hotpotato.HotPotatoEffect.PotatoJumped;
import de.friendsduel.round.hotpotato.HotPotatoEffect.PotatoPopped;
import de.friendsduel.round.hotpotato.HotPotatoEffect.PotatoThrown;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Holding;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Over;
import de.friendsduel.round.hotpotato.HotPotatoPhase.Popped;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.springframework.stereotype.Component;

/**
 * A potato goes back and forth between the teams and pops after a secret time; whoever holds it
 * then gives the other team points. The holder cools it down with 8 taps, then throws it to a
 * chosen opponent. Taps and throws come as {@code SUGGEST} with the text {@code tap} or {@code
 * throw}; a throw names its target by its place in the view's player list.
 */
@Component
class HotPotatoRoundType implements RoundType<HotPotatoSettings, HotPotato> {

  static final String TAP = "tap";
  static final String THROW = "throw";

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Eine heiße Kartoffel wandert zwischen den Teams hin und her. Tippe 8-mal, um sie abzukühlen, und wirf sie einem Gegner zu. Wer sie hält, wenn sie platzt, schenkt dem anderen Team Punkte.",
          List.of(
              "Wer die Kartoffel hat, tippt 8-mal, um sie abzukühlen.",
              "Dann wirfst du sie einem Gegner zu.",
              "Wer sie hält, wenn sie platzt, schenkt dem anderen Team Punkte."),
          Lineup.EVERYONE,
          2);

  @Override
  public String id() {
    return "hotPotato";
  }

  @Override
  public String name() {
    return "Heiße Kartoffel";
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
  public HotPotatoSettings defaultSettings() {
    return new HotPotatoSettings(3, 20);
  }

  @Override
  public Class<HotPotatoSettings> settingsType() {
    return HotPotatoSettings.class;
  }

  @Override
  public Class<HotPotato> stateType() {
    return HotPotato.class;
  }

  @Override
  public HotPotato start(HotPotatoSettings settings, RoundStart start) {
    HotPotato state =
        new HotPotato(settings, start.teams(), start.seed(), Set.of(), 1, new Over(), List.of());
    return state.bothTeamsPlay() ? state.in(passFrom(state, 1, start.at())) : state;
  }

  private static Holding passFrom(HotPotato state, int pass, Instant at) {
    return new Holding(
        PotatoDraw.starter(state.seed(), pass, state.playing()),
        0,
        null,
        at,
        at.plus(PotatoDraw.fuse(state.seed(), pass)),
        0);
  }

  @Override
  public RoundStep<HotPotato> handle(HotPotato state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when state.phase() instanceof Holding holding ->
          acted(state, holding, acted);
      case WakeUp wakeUp when state.phase() instanceof Holding holding ->
          wokenWhileHolding(state, holding, wakeUp.at());
      case WakeUp wakeUp
          when state.phase() instanceof Popped popped && !wakeUp.at().isBefore(popped.nextAt()) ->
          RoundStep.withoutEffects(
              state.pass() < state.settings().passes()
                  ? state.nextPass(passFrom(state, state.pass() + 1, wakeUp.at()))
                  : state.in(new Over()));
      case PlayerLeft left when !(state.phase() instanceof Over) -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<HotPotato> acted(HotPotato state, Holding holding, PlayerActed acted) {
    if (!acted.player().equals(holding.holder()) || !acted.at().isBefore(holding.popsAt())) {
      return RoundStep.withoutEffects(state);
    }
    if (TAP.equals(acted.input().text())) {
      boolean counts =
          holding.taps() < HotPotatoRules.TAPS_NEEDED
              && (holding.lastTapAt() == null
                  || !acted.at().isBefore(holding.lastTapAt().plus(HotPotatoRules.LEAST_TAP_GAP)));
      return RoundStep.withoutEffects(
          counts
              ? state.in(
                  new Holding(
                      holding.holder(),
                      holding.taps() + 1,
                      acted.at(),
                      holding.heldSince(),
                      holding.popsAt(),
                      holding.jumps()))
              : state);
    }
    Nickname target = state.everyone().get(Objects.requireNonNull(acted.input().choice()));
    return new RoundStep<>(
        state.in(holding.passedTo(target, acted.at())),
        List.of(new ForEveryone(new PotatoThrown(holding.holder().value(), target.value()))));
  }

  private static RoundStep<HotPotato> wokenWhileHolding(
      HotPotato state, Holding holding, Instant at) {
    if (!at.isBefore(holding.popsAt())) {
      Team team = state.teamOf(holding.holder()).orElseThrow();
      return new RoundStep<>(
          state.popped(
              new Popped(holding.holder(), team, at.plus(HotPotatoRules.POP_SHOWN)),
              new Pop(holding.holder(), team)),
          List.of(
              new ForEveryone(
                  new PotatoPopped(holding.holder().value(), team, state.settings().points()))));
    }
    if (!at.isBefore(holding.heldSince().plus(HotPotatoRules.LONGEST_HOLD))) {
      return jumped(state, holding, state.opponentsOf(holding.holder()), at);
    }
    return RoundStep.withoutEffects(state);
  }

  private static RoundStep<HotPotato> jumped(
      HotPotato state, Holding holding, List<Nickname> candidates, Instant at) {
    Nickname target = PotatoDraw.target(state.seed(), state.pass(), holding.jumps(), candidates);
    List<RoundEffect> effects =
        List.of(new ForEveryone(new PotatoJumped(holding.holder().value(), target.value())));
    return new RoundStep<>(state.in(holding.passedTo(target, at)), effects);
  }

  private static RoundStep<HotPotato> left(HotPotato state, PlayerLeft left) {
    if (state.teamOf(left.player()).isEmpty() || state.removed().contains(left.player())) {
      return RoundStep.withoutEffects(state);
    }
    HotPotato without = state.without(left.player());
    if (!without.bothTeamsPlay()) {
      return RoundStep.withoutEffects(without.in(new Over()));
    }
    if (without.phase() instanceof Holding holding && holding.holder().equals(left.player())) {
      Team team = state.teamOf(left.player()).orElseThrow();
      return jumped(without, holding, without.playersOf(team), left.at());
    }
    return RoundStep.withoutEffects(without);
  }

  /** Only the holder taps and throws; nobody else is at turn. */
  @Override
  public boolean allows(HotPotato state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && state.phase() instanceof Holding holding
        && holding.holder().equals(player);
  }

  @Override
  public void checkInput(HotPotato state, Nickname player, RoundAction action, RoundInput input) {
    String text = input.text();
    if (!TAP.equals(text) && !THROW.equals(text)) {
      throw new RejectionException("Diesen Spielzug gibt es nicht.");
    }
    if (!(state.phase() instanceof Holding holding) || !holding.holder().equals(player)) {
      throw new RejectionException("Du hast die Kartoffel gerade nicht.");
    }
    if (TAP.equals(text)) {
      return;
    }
    if (!holding.cool()) {
      throw new RejectionException(
          "Erst abkühlen: noch " + (HotPotatoRules.TAPS_NEEDED - holding.taps()) + "× tippen.");
    }
    Integer choice = input.choice();
    List<Nickname> everyone = state.everyone();
    if (choice == null
        || choice < 0
        || choice >= everyone.size()
        || !state.opponentsOf(player).contains(everyone.get(choice))) {
      throw new RejectionException("Nur an einen Spieler des anderen Teams.");
    }
  }

  @Override
  public HotPotatoView viewFor(HotPotato state, Viewer viewer) {
    return HotPotatoView.of(state, viewer);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(HotPotato state, Nickname bot, BotLevel level) {
    return HotPotatoBot.moveOf(state, bot, level);
  }

  /** Never: a time bar would give the secret fuse away. */
  @Override
  public Optional<TimeLimit> timeLimit(HotPotato state) {
    return Optional.empty();
  }

  /** While held the earlier of popping and jumping on its own; popping wins a tie. */
  @Override
  public Optional<Instant> wakeUpAt(HotPotato state) {
    return switch (state.phase()) {
      case Holding holding -> {
        Instant jump = holding.heldSince().plus(HotPotatoRules.LONGEST_HOLD);
        yield Optional.of(jump.isBefore(holding.popsAt()) ? jump : holding.popsAt());
      }
      case Popped popped -> Optional.of(popped.nextAt());
      case Over over -> Optional.empty();
    };
  }

  /** Each team gets the points per pop for every pop of the other team. */
  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(HotPotato state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      points.put(team, state.settings().points() * state.popsAgainst(HotPotato.other(team)));
    }
    return Optional.of(points);
  }
}
