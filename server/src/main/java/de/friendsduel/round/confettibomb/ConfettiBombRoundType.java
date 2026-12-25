package de.friendsduel.round.confettibomb;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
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
import de.friendsduel.round.confettibomb.ConfettiBombEffect.BombDefused;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.BombWentOff;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.FaultMade;
import de.friendsduel.round.confettibomb.ConfettiBombEffect.ModuleSolved;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Defusing;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Over;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Review;
import de.friendsduel.round.confettibomb.Puzzle.HoldButton;
import de.friendsduel.round.confettibomb.Puzzle.Lights;
import de.friendsduel.round.confettibomb.Puzzle.Symbols;
import de.friendsduel.round.confettibomb.Puzzle.Wires;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.Set;
import org.jspecify.annotations.Nullable;
import org.springframework.stereotype.Component;

/**
 * Both teams defuse a bomb full of confetti together. One player sees the front of the module, the
 * others have the manual between them. The player at the bomb acts with {@code SUGGEST}: {@code
 * cut} a wire, {@code press} a symbol, {@code hold} and {@code release} the button or tap a {@code
 * light}.
 */
@Component
class ConfettiBombRoundType implements RoundType<ConfettiBombSettings, ConfettiBomb> {

  static final String CUT = "cut";
  static final String PRESS = "press";
  static final String HOLD = "hold";
  static final String RELEASE = "release";
  static final String LIGHT = "light";

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Entschärft gemeinsam eine Konfetti-Bombe: Einer sieht sie, alle anderen haben die Anleitung. Redet miteinander! Spielt ihr online, braucht ihr dafür einen Anruf.",
          List.of(
              "Einer steht an der Bombe und beschreibt laut, was er sieht.",
              "Alle anderen lesen aus ihrer Anleitung vor, was zu tun ist.",
              "Zeigt eure Handys nicht herum. Beim dritten Fehler regnet es Konfetti!"),
          Lineup.EVERYONE,
          5);

  @Override
  public String id() {
    return "confettiBomb";
  }

  @Override
  public String name() {
    return "Konfetti-Bombe";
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
  public ConfettiBombSettings defaultSettings() {
    return new ConfettiBombSettings(4, 4, 10);
  }

  @Override
  public Class<ConfettiBombSettings> settingsType() {
    return ConfettiBombSettings.class;
  }

  @Override
  public Class<ConfettiBomb> stateType() {
    return ConfettiBomb.class;
  }

  @Override
  public ConfettiBomb start(ConfettiBombSettings settings, RoundStart start) {
    TimeLimit clock =
        new TimeLimit(start.at(), start.at().plus(Duration.ofMinutes(settings.minutes())));
    ConfettiBomb empty =
        new ConfettiBomb(settings, start.teams(), Set.of(), List.of(), 0, 0, clock, new Over());
    List<Nickname> players = empty.playing();
    if (!empty.enoughPlayers()) {
      return empty;
    }
    BombMaker maker = new BombMaker(start.seed());
    List<BombModule> modules = new ArrayList<>();
    for (Puzzle puzzle : maker.puzzles(settings.modules(), players.size() - 1)) {
      Nickname operator = operatorOf(modules.size(), start);
      List<Nickname> readers = players.stream().filter(player -> !player.equals(operator)).toList();
      modules.add(new BombModule(puzzle, operator, maker.dealt(puzzle, readers), 0));
    }
    return new ConfettiBomb(
        settings, start.teams(), Set.of(), List.copyOf(modules), 0, 0, clock, new Defusing());
  }

  /** The teams take turns, and within a team its players do. */
  private static Nickname operatorOf(int module, RoundStart start) {
    List<Nickname> red = start.teams().getOrDefault(Team.RED, List.of());
    List<Nickname> blue = start.teams().getOrDefault(Team.BLUE, List.of());
    if (red.isEmpty() || blue.isEmpty()) {
      List<Nickname> only = red.isEmpty() ? blue : red;
      return only.get(module % only.size());
    }
    List<Nickname> team = (module + start.seed()) % 2 == 0 ? red : blue;
    return team.get(module / 2 % team.size());
  }

  @Override
  public RoundStep<ConfettiBomb> handle(ConfettiBomb state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted when allows(state, acted.player(), acted.action()) ->
          acted(state, acted);
      case TimeUp timeUp when state.phase() instanceof Defusing ->
          wentOff(state, BombOutcome.TIME, timeUp.at(), List.of());
      case WakeUp wakeUp
          when state.phase() instanceof Review review && !wakeUp.at().isBefore(review.until()) ->
          RoundStep.withoutEffects(state.in(new Over()));
      case PlayerLeft left
          when state.phase() instanceof Defusing && state.playing().contains(left.player()) -> {
        ConfettiBomb without = state.without(left.player());
        yield RoundStep.withoutEffects(without.enoughPlayers() ? without : without.in(new Over()));
      }
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<ConfettiBomb> acted(ConfettiBomb state, PlayerActed acted) {
    String move = acted.input().text();
    Integer choice = acted.input().choice();
    return switch (state.current().puzzle()) {
      case Wires wires when CUT.equals(move) ->
          Objects.equals(choice, wires.wireToCut())
              ? solved(state, acted.at())
              : fault(state, acted);
      case Symbols symbols when PRESS.equals(move) && choice != null -> {
        if (!choice.equals(symbols.order().get(symbols.pressed().size()))) {
          yield fault(state, acted);
        }
        Symbols pressed = symbols.press(choice);
        ConfettiBomb next = state.withPuzzle(pressed);
        yield pressed.pressed().size() == pressed.shown().size()
            ? solved(next, acted.at())
            : RoundStep.withoutEffects(next);
      }
      case HoldButton button when HOLD.equals(move) ->
          RoundStep.withoutEffects(state.withPuzzle(button.held(acted.at())));
      case HoldButton button when RELEASE.equals(move) -> released(state, button, acted);
      case Lights lights when LIGHT.equals(move) && choice != null -> {
        if (BombColour.values()[choice] != lights.next()) {
          yield fault(state, acted);
        }
        Lights entered = lights.enteredOneMore();
        ConfettiBomb next = state.withPuzzle(entered);
        yield entered.entered() == entered.sequence().size()
            ? solved(next, acted.at())
            : RoundStep.withoutEffects(next);
      }
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<ConfettiBomb> released(
      ConfettiBomb state, HoldButton button, PlayerActed acted) {
    Instant since = button.heldSince();
    ConfettiBomb up = state.withPuzzle(button.held(null));
    if (since == null || acted.at().isBefore(since.plus(ConfettiBombRules.SHORTEST_HOLD))) {
      return RoundStep.withoutEffects(up);
    }
    long seconds = Math.ceilDiv(shownMillis(state, acted), 1000L);
    return seconds % 10 == button.digit() ? solved(up, acted.at()) : fault(up, acted);
  }

  /** The time left on the device when the button came up, unless it cannot be true. */
  private static long shownMillis(ConfettiBomb state, PlayerActed acted) {
    long own = Math.max(0, Duration.between(acted.at(), state.clock().end()).toMillis());
    Integer shown = acted.input().durationMillis();
    return shown != null
            && shown >= 0
            && Math.abs(shown - own) <= ConfettiBombRules.CLOCK_TOLERANCE.toMillis()
        ? shown
        : own;
  }

  private static RoundStep<ConfettiBomb> solved(ConfettiBomb state, Instant at) {
    int module = state.solved() + 1;
    ConfettiBomb next = state.withCurrentSolved();
    return next.solved() == next.modules().size()
        ? new RoundStep<>(
            next.reviewed(BombOutcome.DEFUSED, at), List.of(new ForEveryone(new BombDefused())))
        : new RoundStep<>(
            next,
            List.of(new ForEveryone(new ModuleSolved(module, next.current().operator().value()))));
  }

  private static RoundStep<ConfettiBomb> fault(ConfettiBomb state, PlayerActed acted) {
    ConfettiBomb next = state.withFault();
    List<FaultMade> made =
        List.of(
            new FaultMade(
                acted.player().value(),
                next.faults(),
                (int) ConfettiBombRules.FAULT_COSTS.toSeconds()));
    if (next.faults() >= ConfettiBombRules.FAULTS_TO_POP) {
      return wentOff(next, BombOutcome.FAULTS, acted.at(), made);
    }
    if (!next.clock().end().isAfter(acted.at())) {
      return wentOff(next, BombOutcome.TIME, acted.at(), made);
    }
    return new RoundStep<>(next, List.of(new ForEveryone(made.getFirst())));
  }

  private static RoundStep<ConfettiBomb> wentOff(
      ConfettiBomb state, BombOutcome outcome, Instant at, List<FaultMade> before) {
    List<ConfettiBombEffect> moments = new ArrayList<>(before);
    moments.add(new BombWentOff());
    return new RoundStep<>(
        state.reviewed(outcome, at),
        moments.stream().<RoundEffect>map(moment -> new ForEveryone((Record) moment)).toList());
  }

  /** Only the player at the bomb acts; the others talk. */
  @Override
  public boolean allows(ConfettiBomb state, Nickname player, RoundAction action) {
    return action == RoundAction.SUGGEST
        && state.phase() instanceof Defusing
        && state.current().operator().equals(player);
  }

  @Override
  public void checkInput(
      ConfettiBomb state, Nickname player, RoundAction action, RoundInput input) {
    String move = input.text() == null ? "" : input.text();
    Integer choice = input.choice();
    boolean possible =
        switch (state.current().puzzle()) {
          case Wires wires -> move.equals(CUT) && isOneOf(choice, wires.wires().size());
          case Symbols symbols -> move.equals(PRESS) && isOneOf(choice, symbols.shown().size());
          case HoldButton button -> move.equals(HOLD) || move.equals(RELEASE);
          case Lights lights -> move.equals(LIGHT) && isOneOf(choice, BombColour.values().length);
        };
    if (!possible) {
      throw new RejectionException("Das geht bei diesem Modul nicht.");
    }
    if (state.current().puzzle() instanceof Symbols symbols && symbols.pressed().contains(choice)) {
      throw new RejectionException("Dieses Zeichen ist schon gedrückt.");
    }
  }

  private static boolean isOneOf(@Nullable Integer choice, int count) {
    return choice != null && choice >= 0 && choice < count;
  }

  @Override
  public ConfettiBombView viewFor(ConfettiBomb state, Viewer viewer) {
    return ConfettiBombView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(ConfettiBomb state) {
    return state.phase() instanceof Defusing ? Optional.of(state.clock()) : Optional.empty();
  }

  /** The end of the clock, so that the devices can draw it on the bomb. */
  @Override
  public Optional<Instant> signalAt(ConfettiBomb state) {
    return timeLimit(state).map(TimeLimit::end);
  }

  @Override
  public Optional<Instant> wakeUpAt(ConfettiBomb state) {
    return state.phase() instanceof Review review ? Optional.of(review.until()) : Optional.empty();
  }

  @Override
  public Optional<Instant> resultEndsAt(ConfettiBomb state) {
    return wakeUpAt(state);
  }

  /** Both teams get the same, so the round never changes the gap between them. */
  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(ConfettiBomb state) {
    if (!(state.phase() instanceof Over)) {
      return Optional.empty();
    }
    Map<Team, Integer> points = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      points.put(team, state.settings().points() * state.solved());
    }
    return Optional.of(points);
  }
}
