package de.friendsduel.round.coloursequence;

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
import de.friendsduel.round.coloursequence.ColourSequenceEffect.PadLit;
import de.friendsduel.round.coloursequence.ColourSequenceEffect.PlayerOut;
import de.friendsduel.round.coloursequence.ColourSequenceEffect.SequenceResult;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Between;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Over;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Repeating;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Result;
import de.friendsduel.round.coloursequence.ColourSequencePhase.Watching;
import java.time.Instant;
import java.util.ArrayList;
import java.util.EnumMap;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.SplittableRandom;
import org.springframework.stereotype.Component;

/**
 * Everyone repeats a growing sequence of four fields at once; whoever taps wrong or too slowly goes
 * out, and the team of the last player wins. The server plays the sequence field by field, so no
 * device knows more of it than it has been shown. A tap is {@code SUGGEST} with the field in {@code
 * choice} and its place in the pass in {@code text}.
 */
@Component
class ColourSequenceRoundType implements RoundType<ColourSequenceSettings, ColourSequence> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Vier Felder leuchten nacheinander auf, und alle tippen die Folge auf dem Handy nach. Mit jedem Durchgang kommt eine Farbe dazu. Wer sich vertippt, ist raus.",
          List.of(
              "Schau zu, welche Felder nacheinander aufleuchten.",
              "Tippe die Folge auf dem Handy nach.",
              "Jeder Durchgang wird länger. Wer sich vertippt, ist raus."),
          Lineup.EVERYONE,
          3);

  @Override
  public String id() {
    return "colourSequence";
  }

  @Override
  public String name() {
    return "Farbfolge";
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
  public ColourSequenceSettings defaultSettings() {
    return new ColourSequenceSettings(3, 12, 20, true);
  }

  @Override
  public Class<ColourSequenceSettings> settingsType() {
    return ColourSequenceSettings.class;
  }

  @Override
  public Class<ColourSequence> stateType() {
    return ColourSequence.class;
  }

  @Override
  public ColourSequence start(ColourSequenceSettings settings, RoundStart start) {
    SplittableRandom random = new SplittableRandom(start.seed());
    List<Pad> sequence = new ArrayList<>();
    for (int i = 0; i < settings.maxLength(); i++) {
      sequence.add(Pad.values()[random.nextInt(Pad.values().length)]);
    }
    Map<String, PlayerRun> runs = new HashMap<>();
    start
        .teams()
        .values()
        .forEach(players -> players.forEach(p -> runs.put(p.value(), PlayerRun.FRESH)));
    return new ColourSequence(
        settings,
        List.copyOf(sequence),
        start.teams(),
        Map.copyOf(runs),
        watchingFrom(settings.startLength(), start.at()));
  }

  private static Watching watchingFrom(int length, Instant at) {
    return new Watching(length, 0, null, at.plus(ColourSequenceRules.WATCH));
  }

  @Override
  public RoundStep<ColourSequence> handle(ColourSequence state, RoundEvent event) {
    return switch (event) {
      case WakeUp wakeUp
          when state.phase() instanceof Watching watching
              && !wakeUp.at().isBefore(watching.nextAt()) ->
          played(state, watching, wakeUp.at());
      case WakeUp wakeUp
          when state.phase() instanceof Between between && !wakeUp.at().isBefore(between.until()) ->
          RoundStep.withoutEffects(state.in(watchingFrom(between.length() + 1, wakeUp.at())));
      case PlayerActed acted when state.phase() instanceof Repeating repeating ->
          tapped(state, repeating, acted);
      case TimeUp timeUp when state.phase() instanceof Repeating repeating ->
          timeUp(state, repeating, timeUp.at());
      case TimeUp timeUp when state.phase() instanceof Result result ->
          RoundStep.withoutEffects(state.in(new Over(result.length(), result.winners())));
      case PlayerLeft left when !(state.phase() instanceof Over) -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<ColourSequence> played(
      ColourSequence state, Watching watching, Instant at) {
    if (watching.lit() != null) {
      return RoundStep.withoutEffects(
          state.in(
              new Watching(
                  watching.length(), watching.step(), null, at.plus(ColourSequenceRules.DARK))));
    }
    if (watching.step() >= watching.length()) {
      Map<String, PlayerRun> runs = new HashMap<>();
      state.runs().forEach((player, run) -> runs.put(player, run.nextPass()));
      return RoundStep.withoutEffects(
          state
              .withRuns(runs)
              .in(
                  new Repeating(
                      watching.length(),
                      new TimeLimit(
                          at, at.plus(ColourSequenceRules.repeatTime(watching.length()))))));
    }
    int step = watching.step() + 1;
    Pad pad = state.sequence().get(step - 1);
    return new RoundStep<>(
        state.in(new Watching(watching.length(), step, pad, at.plus(ColourSequenceRules.LIT))),
        List.of(new ForEveryone(new PadLit(pad, step))));
  }

  private static RoundStep<ColourSequence> tapped(
      ColourSequence state, Repeating repeating, PlayerActed acted) {
    String player = acted.player().value();
    PlayerRun run = state.runs().get(player);
    Integer choice = acted.input().choice();
    if (run == null
        || !run.in()
        || run.done()
        || choice == null
        || choice < 0
        || choice >= Pad.values().length
        || !String.valueOf(run.taps() + 1).equals(acted.input().text())
        || (run.lastTapAt() != null
            && acted.at().isBefore(run.lastTapAt().plus(ColourSequenceRules.LEAST_TAP_GAP)))) {
      return RoundStep.withoutEffects(state);
    }
    PlayerRun after =
        Taps.tapped(run, Pad.values()[choice], state.sequence(), repeating.length(), acted.at());
    ColourSequence next = state.withRun(player, after);
    List<RoundEffect> effects = new ArrayList<>();
    if (!after.in()) {
      effects.add(
          new ForEveryone(new PlayerOut(player, next.teamOf().get(player), repeating.length())));
    }
    if (next.everyoneFinished()) {
      RoundStep<ColourSequence> ended = passOver(next, repeating.length(), acted.at());
      effects.addAll(ended.effects());
      return new RoundStep<>(ended.state(), effects);
    }
    return new RoundStep<>(next, effects);
  }

  private static RoundStep<ColourSequence> timeUp(
      ColourSequence state, Repeating repeating, Instant at) {
    Map<String, PlayerRun> runs = new HashMap<>(state.runs());
    List<RoundEffect> effects = new ArrayList<>();
    Map<String, Team> teamOf = state.teamOf();
    for (String player : teamOf.keySet()) {
      PlayerRun run = runs.get(player);
      if (run != null && run.in() && !run.done()) {
        runs.put(player, run.outIn(repeating.length()));
        effects.add(new ForEveryone(new PlayerOut(player, teamOf.get(player), repeating.length())));
      }
    }
    RoundStep<ColourSequence> ended = passOver(state.withRuns(runs), repeating.length(), at);
    effects.addAll(ended.effects());
    return new RoundStep<>(ended.state(), effects);
  }

  private static RoundStep<ColourSequence> passOver(ColourSequence state, int length, Instant at) {
    Optional<List<Team>> winners =
        Verdict.after(state.runs(), state.teamOf(), length, state.settings().maxLength());
    if (winners.isEmpty()) {
      return RoundStep.withoutEffects(
          state.in(new Between(length, at.plus(ColourSequenceRules.BETWEEN))));
    }
    return new RoundStep<>(
        state.in(
            new Result(
                length, new TimeLimit(at, at.plus(ColourSequenceRules.RESULT)), winners.get())),
        List.of(new ForEveryone(new SequenceResult(winners.get()))));
  }

  private static RoundStep<ColourSequence> left(ColourSequence state, PlayerLeft left) {
    String player = left.player().value();
    PlayerRun run = state.runs().get(player);
    if (run == null || run.removed()) {
      return RoundStep.withoutEffects(state);
    }
    int length = lengthOf(state.phase());
    ColourSequence next = state.withRun(player, run.removedIn(length));
    if (state.phase() instanceof Repeating repeating && next.everyoneFinished()) {
      return passOver(next, repeating.length(), left.at());
    }
    return RoundStep.withoutEffects(next);
  }

  private static int lengthOf(ColourSequencePhase phase) {
    return switch (phase) {
      case Watching watching -> watching.length();
      case Repeating repeating -> repeating.length();
      case Between between -> between.length();
      case Result result -> result.length();
      case Over over -> over.length();
    };
  }

  /** While repeating, everyone still in who has not yet repeated the pass. */
  @Override
  public boolean allows(ColourSequence state, Nickname player, RoundAction action) {
    if (action != RoundAction.SUGGEST || !(state.phase() instanceof Repeating)) {
      return false;
    }
    PlayerRun run = state.runs().get(player.value());
    return run != null && run.in() && !run.done();
  }

  @Override
  public void checkInput(
      ColourSequence state, Nickname player, RoundAction action, RoundInput input) {
    Integer choice = input.choice();
    if (choice == null || choice < 0 || choice >= Pad.values().length) {
      throw new RejectionException("Dieses Feld gibt es nicht.");
    }
    PlayerRun run = state.runs().getOrDefault(player.value(), PlayerRun.FRESH);
    int place;
    try {
      place = Integer.parseInt(String.valueOf(input.text()));
    } catch (NumberFormatException e) {
      throw new RejectionException("Dieses Feld gibt es nicht.");
    }
    if (place <= run.taps()) {
      throw new RejectionException("Dieser Tipp ist schon angekommen.");
    }
    if (place > run.taps() + 1) {
      throw new RejectionException("Ein Tipp fehlt noch.");
    }
  }

  @Override
  public ColourSequenceView viewFor(ColourSequence state, Viewer viewer) {
    return ColourSequenceView.of(state, viewer);
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(ColourSequence state, Nickname bot, BotLevel level) {
    return ColourSequenceBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<TimeLimit> timeLimit(ColourSequence state) {
    return switch (state.phase()) {
      case Repeating repeating -> Optional.of(repeating.timeLimit());
      case Result result -> Optional.of(result.timeLimit());
      default -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> wakeUpAt(ColourSequence state) {
    return switch (state.phase()) {
      case Watching watching -> Optional.of(watching.nextAt());
      case Between between -> Optional.of(between.until());
      default -> Optional.empty();
    };
  }

  /** The winning team gets the points, both half of them rounded up on a tie. */
  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(ColourSequence state) {
    if (!(state.phase() instanceof Over over)) {
      return Optional.empty();
    }
    int points = state.settings().points();
    int each = over.winners().size() == 2 ? (points + 1) / 2 : points;
    Map<Team, Integer> all = new EnumMap<>(Team.class);
    for (Team team : Team.values()) {
      all.put(team, over.winners().contains(team) ? each : 0);
    }
    return Optional.of(all);
  }
}
