package de.friendsduel.round.confettibomb;

import de.friendsduel.room.Nickname;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Defusing;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Over;
import de.friendsduel.round.confettibomb.ConfettiBombPhase.Review;
import de.friendsduel.round.confettibomb.Puzzle.HoldButton;
import de.friendsduel.round.confettibomb.Puzzle.Lights;
import de.friendsduel.round.confettibomb.Puzzle.Symbols;
import de.friendsduel.round.confettibomb.Puzzle.Wires;
import java.util.List;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/**
 * What one device sees of the confetti bomb. Until the review only the player at the bomb gets the
 * front, and each entry of the manual goes to its owner alone.
 *
 * @param phase {@code defusing}, {@code review} or {@code over}
 * @param module the number of the current module, counted from 1
 * @param operator who stands at the bomb, empty once the bomb is done
 * @param front only for the operator
 * @param pages the viewer's part of the manual, a page for each module they do not work on
 *     themselves; empty for the operator and on a main screen
 * @param me the viewer's own nickname, empty on a main screen
 */
public record ConfettiBombView(
    String phase,
    int module,
    int modules,
    BombKind kind,
    int solved,
    int faults,
    int faultsToPop,
    int faultSeconds,
    int points,
    @Nullable String operator,
    @Nullable BombFront front,
    List<BombPage> pages,
    @Nullable BombReview review,
    @Nullable String me) {

  /** The front of a module; only the fields of its kind are filled. */
  public record BombFront(
      BombKind kind,
      List<BombColour> wires,
      @Nullable String serial,
      List<BombSymbol> symbols,
      @Nullable String word,
      @Nullable BombColour lamp,
      List<BombColour> lights,
      int entered) {}

  public record BombSymbol(BombGlyph glyph, boolean pressed) {}

  /** Entries of the manual for one module; only the lists of its kind are filled. */
  public record BombPage(
      int module,
      BombKind kind,
      List<BombWireRule> wireRules,
      List<BombSymbolNumber> symbols,
      List<BombLampNumber> lamps,
      List<BombWordNumber> words,
      List<BombLightRule> lights) {}

  public record BombWireRule(int number, String when, String then) {}

  public record BombSymbolNumber(BombGlyph glyph, int number) {}

  public record BombLampNumber(BombColour lamp, int number) {}

  public record BombWordNumber(String word, int number) {}

  /**
   * @param odd whether it holds for the first, third and fifth light, or for the others
   */
  public record BombLightRule(BombColour light, boolean odd, BombColour press) {}

  /**
   * A module with everything about it, for all.
   *
   * @param page the entries that decide, in the order in which they are needed
   * @param wire the place of the right wire, counted from 0; only for wires
   */
  public record BombReview(
      BombOutcome outcome,
      int module,
      BombFront front,
      BombPage page,
      String solution,
      @Nullable Integer wire) {}

  static ConfettiBombView of(ConfettiBomb state, Viewer viewer) {
    Nickname me = viewer instanceof Viewer.Player player ? player.nickname() : null;
    boolean defusing = state.phase() instanceof Defusing;
    int index = Math.min(state.solved(), Math.max(0, state.modules().size() - 1));
    boolean atBomb = defusing && state.current().operator().equals(me);
    return new ConfettiBombView(
        switch (state.phase()) {
          case Defusing defusingPhase -> "defusing";
          case Review review -> "review";
          case Over over -> "over";
        },
        index + 1,
        state.settings().modules(),
        state.modules().isEmpty() ? BombKind.WIRES : state.modules().get(index).puzzle().kind(),
        state.solved(),
        state.faults(),
        ConfettiBombRules.FAULTS_TO_POP,
        (int) ConfettiBombRules.FAULT_COSTS.toSeconds(),
        state.settings().points(),
        defusing ? state.current().operator().value() : null,
        atBomb ? frontOf(state.current().puzzle(), false) : null,
        defusing && !atBomb && me != null ? pagesOf(state, me) : List.of(),
        state.phase() instanceof Review review ? reviewOf(state, review) : null,
        me == null ? null : me.value());
  }

  private static List<BombPage> pagesOf(ConfettiBomb state, Nickname reader) {
    return IntStream.range(0, state.modules().size())
        .filter(module -> !state.modules().get(module).entriesOf(reader).isEmpty())
        .mapToObj(module ->
            pageOf(
                module,
                state.modules().get(module).puzzle(),
                state.modules().get(module).entriesOf(reader)))
        .toList();
  }

  private static BombReview reviewOf(ConfettiBomb state, Review review) {
    Puzzle puzzle = state.modules().get(review.module()).puzzle();
    return new BombReview(
        review.outcome(),
        review.module() + 1,
        frontOf(puzzle, true),
        pageOf(review.module(), puzzle, puzzle.deciding()),
        puzzle.solution(),
        puzzle instanceof Wires wires ? wires.wireToCut() : null);
  }

  /**
   * @param lampOn whether the lamp of the button shows although nobody holds it
   */
  private static BombFront frontOf(Puzzle puzzle, boolean lampOn) {
    return switch (puzzle) {
      case Wires wires ->
          new BombFront(
              BombKind.WIRES, wires.wires(), wires.serial(), List.of(), null, null, List.of(), 0);
      case Symbols symbols ->
          new BombFront(
              BombKind.SYMBOLS,
              List.of(),
              null,
              IntStream.range(0, symbols.shown().size())
                  .mapToObj(place ->
                      new BombSymbol(symbols.shown().get(place), symbols.pressed().contains(place)))
                  .toList(),
              null,
              null,
              List.of(),
              0);
      case HoldButton button ->
          new BombFront(
              BombKind.BUTTON,
              List.of(),
              null,
              List.of(),
              button.word(),
              lampOn || button.heldSince() != null ? button.lamp() : null,
              List.of(),
              0);
      case Lights lights ->
          new BombFront(
              BombKind.LIGHTS,
              List.of(),
              null,
              List.of(),
              null,
              null,
              lights.sequence(),
              lights.entered());
    };
  }

  private static BombPage pageOf(int module, Puzzle puzzle, List<Integer> entries) {
    List<BombWireRule> wireRules = List.of();
    List<BombSymbolNumber> symbolNumbers = List.of();
    List<BombLampNumber> lamps = List.of();
    List<BombWordNumber> words = List.of();
    List<BombLightRule> lightRules = List.of();
    switch (puzzle) {
      case Wires wires ->
          wireRules =
              entries.stream()
                  .map(entry ->
                      new BombWireRule(
                          entry + 1,
                          wires.rules().get(entry).when(),
                          wires.rules().get(entry).then()))
                  .toList();
      case Symbols symbols ->
          symbolNumbers =
              entries.stream()
                  .map(entry -> symbols.table().get(entry))
                  .map(each -> new BombSymbolNumber(each.glyph(), each.number()))
                  .toList();
      case HoldButton button -> {
        int first = button.lamps().size();
        lamps =
            entries.stream()
                .filter(entry -> entry < first)
                .map(entry -> button.lamps().get(entry))
                .map(each -> new BombLampNumber(each.lamp(), each.number()))
                .toList();
        words =
            entries.stream()
                .filter(entry -> entry >= first)
                .map(entry -> button.words().get(entry - first))
                .map(each -> new BombWordNumber(each.word(), each.number()))
                .toList();
      }
      case Lights lights ->
          lightRules =
              entries.stream()
                  .map(entry -> lights.rules().get(entry))
                  .map(each -> new BombLightRule(each.light(), each.odd(), each.press()))
                  .toList();
    }
    return new BombPage(
        module + 1, puzzle.kind(), wireRules, symbolNumbers, lamps, words, lightRules);
  }
}
