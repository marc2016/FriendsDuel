package de.friendsduel.round.samewavelength;

import de.friendsduel.room.BotLevel;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.RejectionException;
import de.friendsduel.room.Team;
import de.friendsduel.round.BotMind;
import de.friendsduel.round.BotMove;
import de.friendsduel.round.CatalogEntry;
import de.friendsduel.round.GameLevel;
import de.friendsduel.round.Lineup;
import de.friendsduel.round.RoundAction;
import de.friendsduel.round.RoundEffect.ForEveryone;
import de.friendsduel.round.RoundEvent;
import de.friendsduel.round.RoundEvent.PlayerActed;
import de.friendsduel.round.RoundEvent.PlayerLeft;
import de.friendsduel.round.RoundEvent.TimeUp;
import de.friendsduel.round.RoundInput;
import de.friendsduel.round.RoundStart;
import de.friendsduel.round.RoundStep;
import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypePresentation;
import de.friendsduel.round.TimeLimit;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.samewavelength.SameWavelengthChoices.WavelengthChoicePack;
import de.friendsduel.round.samewavelength.SameWavelengthEffect.WavelengthHintGiven;
import de.friendsduel.round.samewavelength.SameWavelengthEffect.WavelengthPointerMoved;
import de.friendsduel.round.samewavelength.SameWavelengthEffect.WavelengthRevealed;
import de.friendsduel.round.samewavelength.WavelengthPhase.Adjusting;
import de.friendsduel.round.samewavelength.WavelengthPhase.Hinting;
import de.friendsduel.round.samewavelength.WavelengthPhase.LastCall;
import de.friendsduel.round.samewavelength.WavelengthPhase.Over;
import de.friendsduel.round.samewavelength.WavelengthPhase.Revealed;
import de.friendsduel.wavelength.HintRules;
import de.friendsduel.wavelength.WavelengthCatalog;
import de.friendsduel.wavelength.WavelengthPack;
import de.friendsduel.wavelength.WavelengthScale;
import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.SplittableRandom;
import java.util.stream.Stream;
import org.springframework.stereotype.Component;

/**
 * "Gleiche Welle": one player sees a target on a scale between two opposites and gives a hint, the
 * others of the team set their pointers, and the other team tips on which side the target lies.
 */
@Component
class SameWavelengthRoundType implements RoundType<SameWavelengthSettings, SameWavelength> {

  private static final RoundTypePresentation PRESENTATION =
      new RoundTypePresentation(
          "Einer sieht das Ziel auf einer Skala, etwa zwischen peinlich und cool, und gibt einen Hinweis. Je näher sein Team den Zeiger ans Ziel stellt, desto mehr Punkte gibt es.",
          List.of(
              "Einer sieht das Ziel auf der Skala und schreibt einen Hinweis.",
              "Sein Team stellt die Zeiger ein, gewertet wird die Mitte.",
              "Das andere Team tippt, ob das Ziel weiter links oder rechts liegt."),
          Lineup.TEAM_VS_TEAM,
          6);

  /** The words a device sends with {@code SUGGEST}; a move of the pointer has no word. */
  static final String LOCK = "lock";

  static final String LEFT = "left";
  static final String RIGHT = "right";

  static final Duration LAST_CALL = Duration.ofSeconds(10);
  static final Duration REVEALED = Duration.ofSeconds(9);
  private static final String NOT_ALLOWED = "Das ist gerade nicht erlaubt.";

  private final WavelengthCatalog catalog;

  SameWavelengthRoundType(WavelengthCatalog catalog) {
    this.catalog = catalog;
  }

  @Override
  public String id() {
    return "sameWavelength";
  }

  @Override
  public String name() {
    return "Gleiche Welle";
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
  public boolean offered() {
    return catalog.allPacks().stream().anyMatch(pack -> pack.selectableScales() > 0);
  }

  @Override
  public String notOfferedReason() {
    return "Im Katalog ist keine Skala auswählbar.";
  }

  @Override
  public SameWavelengthSettings defaultSettings() {
    return new SameWavelengthSettings(3, 45, 45, null, null);
  }

  @Override
  public Class<SameWavelengthSettings> settingsType() {
    return SameWavelengthSettings.class;
  }

  @Override
  public void checkSettings(SameWavelengthSettings settings) {
    if (settings.pack() == null) {
      return;
    }
    WavelengthPack pack =
        catalog.allPacks().stream()
            .filter(known -> known.id().equals(settings.pack()))
            .findFirst()
            .orElseThrow(() -> new RejectionException("Dieses Paket gibt es im Katalog nicht."));
    if (!pack.name().equals(settings.packName())) {
      throw new RejectionException("Dieses Paket gibt es nicht.");
    }
  }

  @Override
  public Optional<Record> settingsChoices() {
    return Optional.of(
        new SameWavelengthChoices(
            catalog.allPacks().stream()
                .map(pack ->
                    new WavelengthChoicePack(pack.id(), pack.name(), pack.selectableScales() > 0))
                .toList()));
  }

  @Override
  public Class<SameWavelength> stateType() {
    return SameWavelength.class;
  }

  @Override
  public SameWavelength start(SameWavelengthSettings settings, RoundStart start) {
    SplittableRandom random = new SplittableRandom(start.seed());
    Team startingTeam = random.nextBoolean() ? Team.RED : Team.BLUE;
    List<WavelengthScale> scales =
        catalog.pick(Optional.ofNullable(settings.pack()), settings.turns());
    List<Integer> targets =
        random.ints(scales.size(), Dial.LOWEST_TARGET, Dial.HIGHEST_TARGET + 1).boxed().toList();
    SameWavelength ready =
        SameWavelength.beforeTheFirstTurn(settings, start.teams(), startingTeam, scales, targets);
    SameWavelength begun = turnFrom(ready, 0, start.at());
    if (begun.turn() != null) {
      scales.forEach(scale -> catalog.markDrawn(scale.id()));
    }
    return begun;
  }

  private static SameWavelength turnFrom(SameWavelength state, int slot, Instant at) {
    return state
        .turnFrom(slot)
        .map(next ->
            state.beginning(
                next,
                new Hinting(new TimeLimit(at, at.plusSeconds(state.settings().secondsForHint())))))
        .orElseGet(() -> state.in(new Over()));
  }

  @Override
  public RoundStep<SameWavelength> handle(SameWavelength state, RoundEvent event) {
    return switch (event) {
      case PlayerActed acted -> acted(state, acted);
      case TimeUp timeUp -> timeUp(state, timeUp.at());
      case PlayerLeft left -> left(state, left);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<SameWavelength> acted(SameWavelength state, PlayerActed acted) {
    Nickname player = acted.player();
    WavelengthTurn turn = state.running();
    String text = acted.input().text();
    if (state.phase() instanceof Hinting) {
      String hint = Objects.requireNonNull(text).strip();
      TimeLimit time =
          new TimeLimit(acted.at(), acted.at().plusSeconds(state.settings().secondsToAdjust()));
      return new RoundStep<>(
          state.playing(turn.hinted(hint)).in(new Adjusting(time)),
          List.of(new ForEveryone(new WavelengthHintGiven(player.value(), hint))));
    }
    if (state.is(player, WavelengthRole.OPPONENT)) {
      WavelengthSide side = LEFT.equals(text) ? WavelengthSide.LEFT : WavelengthSide.RIGHT;
      return advanced(state.playing(turn.tipping(player, side)), acted.at());
    }
    int position = Objects.requireNonNull(acted.input().choice());
    if (LOCK.equals(text)) {
      return advanced(state.playing(turn.pointing(player, position, true)), acted.at());
    }
    return RoundStep.light(
        state.playing(turn.pointing(player, position, false)),
        List.of(
            new ForEveryone(
                new WavelengthPointerMoved(turn.slot() + 1, player.value(), position))));
  }

  /** Goes on as soon as nobody has anything left to do in the running phase. */
  private static RoundStep<SameWavelength> advanced(SameWavelength state, Instant at) {
    return switch (state.phase()) {
      case Adjusting adjusting when state.everyPointerIsLocked() -> pointersStand(state, at);
      case LastCall lastCall when state.everyOpponentHasTipped() -> revealed(state, at);
      default -> RoundStep.withoutEffects(state);
    };
  }

  private static RoundStep<SameWavelength> timeUp(SameWavelength state, Instant at) {
    return switch (state.phase()) {
      case Hinting hinting -> revealed(state, at);
      case Adjusting adjusting -> pointersStand(state, at);
      case LastCall lastCall -> revealed(state, at);
      case Revealed revealed ->
          RoundStep.withoutEffects(turnFrom(state, state.running().slot() + 1, at));
      case Over over -> RoundStep.withoutEffects(state);
    };
  }

  // The other team always gets a moment with the final pointer before the target shows.
  private static RoundStep<SameWavelength> pointersStand(SameWavelength state, Instant at) {
    if (state.running().pointers().isEmpty() || state.everyOpponentHasTipped()) {
      return revealed(state, at);
    }
    return RoundStep.withoutEffects(state.in(new LastCall(new TimeLimit(at, at.plus(LAST_CALL)))));
  }

  private static RoundStep<SameWavelength> revealed(SameWavelength state, Instant at) {
    WavelengthTurn turn = state.running();
    WavelengthResult result = resultOf(state);
    Map<Team, Integer> gained = new EnumMap<>(Team.class);
    if (turn.team() == null) {
      Stream.of(Team.values()).forEach(team -> gained.put(team, result.points()));
    } else {
      gained.put(turn.team(), result.points());
      gained.put(SameWavelength.other(turn.team()), result.sidePoints());
    }
    return new RoundStep<>(
        state.scoring(gained).in(new Revealed(new TimeLimit(at, at.plus(REVEALED)), result)),
        List.of(new ForEveryone(new WavelengthRevealed(turn.team(), result.points(), gained))));
  }

  private static WavelengthResult resultOf(SameWavelength state) {
    WavelengthTurn turn = state.running();
    OptionalInt middle = Dial.middle(turn.pointers());
    if (turn.hint() == null || middle.isEmpty()) {
      return new WavelengthResult(null, 0, null, 0);
    }
    int points = Dial.points(state.target(), middle.getAsInt());
    WavelengthSide side = Dial.side(state.target(), middle.getAsInt()).orElse(null);
    boolean outguessed =
        side != null && points < Dial.BULLSEYE_POINTS && Dial.majorityIsRight(turn.tips(), side);
    return new WavelengthResult(middle.getAsInt(), points, side, outguessed ? 1 : 0);
  }

  private static RoundStep<SameWavelength> left(SameWavelength state, PlayerLeft left) {
    if (state.turn() == null || state.phase() instanceof Over) {
      return RoundStep.withoutEffects(state);
    }
    boolean gave = state.is(left.player(), WavelengthRole.GIVER);
    SameWavelength remaining = state.without(left.player());
    if (state.phase() instanceof Hinting && (gave || !stillPlayable(remaining))) {
      return RoundStep.withoutEffects(turnFrom(remaining, remaining.running().slot(), left.at()));
    }
    return advanced(remaining, left.at());
  }

  private static boolean stillPlayable(SameWavelength state) {
    int slot = state.running().slot();
    return state.turnFrom(slot).filter(turn -> turn.slot() == slot).isPresent();
  }

  @Override
  public boolean allows(SameWavelength state, Nickname player, RoundAction action) {
    if (action != RoundAction.SUGGEST) {
      return false;
    }
    return switch (state.phase()) {
      case Hinting hinting -> state.is(player, WavelengthRole.GIVER);
      case Adjusting adjusting ->
          state.is(player, WavelengthRole.OPPONENT)
              || state.is(player, WavelengthRole.GUESSER) && !state.running().hasLocked(player);
      case LastCall lastCall -> state.is(player, WavelengthRole.OPPONENT);
      case Revealed revealed -> false;
      case Over over -> false;
    };
  }

  @Override
  public void checkInput(
      SameWavelength state, Nickname player, RoundAction action, RoundInput input) {
    String text = input.text();
    if (state.phase() instanceof Hinting) {
      WavelengthScale scale = state.scale();
      HintRules.problemWith(text == null ? "" : text, scale.left(), scale.right())
          .ifPresent(problem -> {
            throw new RejectionException(problem);
          });
      return;
    }
    boolean fits =
        state.is(player, WavelengthRole.OPPONENT)
            ? LEFT.equals(text) || RIGHT.equals(text)
            : (text == null || LOCK.equals(text)) && isOnTheDial(input.choice());
    if (!fits) {
      throw new RejectionException(NOT_ALLOWED);
    }
  }

  private static boolean isOnTheDial(Integer position) {
    return position != null && position >= Dial.FIRST && position <= Dial.LAST;
  }

  @Override
  public SameWavelengthView viewFor(SameWavelength state, Viewer viewer) {
    return SameWavelengthView.of(state, viewer);
  }

  @Override
  public Optional<TimeLimit> timeLimit(SameWavelength state) {
    return switch (state.phase()) {
      case Hinting hinting -> Optional.of(hinting.timeLimit());
      case Adjusting adjusting -> Optional.of(adjusting.timeLimit());
      case LastCall lastCall -> Optional.of(lastCall.timeLimit());
      case Revealed revealed -> Optional.of(revealed.timeLimit());
      case Over over -> Optional.empty();
    };
  }

  @Override
  public Optional<Instant> resultEndsAt(SameWavelength state) {
    return state.phase() instanceof Revealed revealed
        ? Optional.of(revealed.timeLimit().end())
        : Optional.empty();
  }

  @Override
  public List<CatalogEntry> entriesInPlay(SameWavelength state, Nickname player) {
    WavelengthTurn turn = state.turn();
    return turn == null
        ? List.of()
        : CatalogEntry.at(
            state.scales(),
            turn.slot(),
            scale -> new CatalogEntry(scale.id(), scale.left() + " / " + scale.right()));
  }

  @Override
  public Optional<Map<Team, Integer>> pointsOnceOver(SameWavelength state) {
    return state.phase() instanceof Over ? Optional.of(state.points()) : Optional.empty();
  }

  @Override
  public boolean botsCanPlay() {
    return true;
  }

  @Override
  public Optional<BotMove> botMove(SameWavelength state, Nickname bot, BotLevel level) {
    return SameWavelengthBot.moveOf(state, bot, level);
  }

  @Override
  public Optional<BotMove> thinkingBotMove(
      SameWavelength state, Nickname bot, BotLevel level, BotMind mind) {
    return SameWavelengthBot.thinkingMoveOf(state, bot, level, mind);
  }
}
