package de.friendsduel.round.confettibomb;

import de.friendsduel.round.confettibomb.Puzzle.HoldButton;
import de.friendsduel.round.confettibomb.Puzzle.HoldButton.LampNumber;
import de.friendsduel.round.confettibomb.Puzzle.HoldButton.WordNumber;
import de.friendsduel.round.confettibomb.Puzzle.Lights;
import de.friendsduel.round.confettibomb.Puzzle.Lights.LightRule;
import de.friendsduel.round.confettibomb.Puzzle.Symbols;
import de.friendsduel.round.confettibomb.Puzzle.Symbols.NumberedGlyph;
import de.friendsduel.round.confettibomb.Puzzle.Wires;
import de.friendsduel.round.confettibomb.WireRule.Condition;
import de.friendsduel.round.confettibomb.WireRule.Cut;
import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Random;
import java.util.stream.IntStream;

/** Draws the modules of a bomb and their manual from the seed of the round. */
final class BombMaker {

  private static final List<String> WORDS =
      List.of("PARTY", "KONFETTI", "TUSCH", "TADA", "HURRA", "JUHU");

  private static final List<BombColour> WIRE_COLOURS =
      List.of(
          BombColour.RED, BombColour.BLUE, BombColour.YELLOW, BombColour.GREEN, BombColour.WHITE);

  private static final List<Cut> CUTS_BY_PLACE =
      List.of(Cut.FIRST, Cut.SECOND, Cut.THIRD, Cut.FOURTH, Cut.LAST);

  /** After so many draws the rule that decides may be any. */
  private static final int DRAWS_FOR_THE_DECIDING_RULE = 300;

  private final Random random;

  BombMaker(long seed) {
    this.random = new Random(seed);
  }

  /** Every kind comes once before one comes again. */
  List<Puzzle> puzzles(int count, int readers) {
    List<Puzzle> puzzles = new ArrayList<>();
    while (puzzles.size() < count) {
      for (BombKind kind : shuffled(List.of(BombKind.values()))) {
        if (puzzles.size() < count) {
          puzzles.add(
              switch (kind) {
                case WIRES -> wires(readers);
                case SYMBOLS -> symbols();
                case BUTTON -> button();
                case LIGHTS -> lights();
              });
        }
      }
    }
    return List.copyOf(puzzles);
  }

  /**
   * Hands every entry of the manual to one reader and at least one to each. The entries that decide
   * go first, so that they lie with as many readers as possible.
   */
  <T> List<T> dealt(Puzzle puzzle, List<T> readers) {
    List<Integer> entries = new ArrayList<>(new LinkedHashSet<>(puzzle.deciding()));
    shuffled(IntStream.range(0, puzzle.entries()).boxed().toList()).stream()
        .filter(entry -> !entries.contains(entry))
        .forEach(entries::add);
    List<T> order = shuffled(readers);
    List<T> owners = new ArrayList<>(Collections.nCopies(puzzle.entries(), order.getFirst()));
    for (int i = 0; i < entries.size(); i++) {
      owners.set(entries.get(i), order.get(i % order.size()));
    }
    return List.copyOf(owners);
  }

  /** Any rule may decide, not mostly the first ones, so that everybody has to read theirs. */
  private Wires wires(int readers) {
    int count =
        Math.clamp(readers, ConfettiBombRules.LEAST_WIRE_RULES, ConfettiBombRules.MOST_WIRE_RULES);
    int wanted = random.nextInt(count);
    Wires wires = anyWires(count);
    for (int draw = 1;
        draw < DRAWS_FOR_THE_DECIDING_RULE && wires.deciding().getFirst() != wanted;
        draw++) {
      wires = anyWires(count);
    }
    return wires;
  }

  private Wires anyWires(int ruleCount) {
    List<BombColour> wires =
        IntStream.range(0, ConfettiBombRules.WIRES).mapToObj(i -> oneOf(WIRE_COLOURS)).toList();
    String serial =
        "" + (char) ('A' + random.nextInt(26)) + random.nextInt(10) + "-" + random.nextInt(10, 100);
    return new Wires(wires, serial, wireRules(ruleCount));
  }

  private List<WireRule> wireRules(int count) {
    List<WireRule> rules = new ArrayList<>();
    while (rules.size() < count - 1) {
      WireRule rule = wireRule();
      if (fits(rule, rules)) {
        rules.add(rule);
      }
    }
    rules.add(new WireRule(Condition.OTHERWISE, null, oneOf(CUTS_BY_PLACE)));
    return List.copyOf(rules);
  }

  /**
   * No condition twice, only one about the number, and never more than one, exactly one and none of
   * the same colour together: that would leave nothing for the rules after them.
   */
  private static boolean fits(WireRule rule, List<WireRule> rules) {
    if (rule.colour() == null) {
      return rules.stream().noneMatch(other -> other.colour() == null);
    }
    List<WireRule> sameColour =
        rules.stream().filter(other -> other.colour() == rule.colour()).toList();
    return sameColour.stream().noneMatch(other -> other.condition() == rule.condition())
        && (!counts(rule) || sameColour.stream().filter(BombMaker::counts).count() < 2);
  }

  private static boolean counts(WireRule rule) {
    return switch (rule.condition()) {
      case MORE_THAN_ONE, EXACTLY_ONE, NONE -> true;
      default -> false;
    };
  }

  private WireRule wireRule() {
    BombColour colour = oneOf(WIRE_COLOURS);
    return switch (random.nextInt(6)) {
      case 0 ->
          new WireRule(
              Condition.MORE_THAN_ONE,
              colour,
              oneOf(
                  List.of(
                      Cut.TOP_OF_COLOUR, Cut.BOTTOM_OF_COLOUR, Cut.SECOND, Cut.THIRD, Cut.FOURTH)));
      case 1 ->
          new WireRule(
              Condition.EXACTLY_ONE,
              colour,
              oneOf(List.of(Cut.THE_ONE, Cut.FIRST, Cut.THIRD, Cut.LAST)));
      case 2 -> new WireRule(Condition.NONE, colour, oneOf(CUTS_BY_PLACE));
      case 3 -> new WireRule(Condition.TOP_IS, colour, oneOf(CUTS_BY_PLACE));
      case 4 -> new WireRule(Condition.BOTTOM_IS, colour, oneOf(CUTS_BY_PLACE));
      default ->
          new WireRule(
              random.nextBoolean() ? Condition.NUMBER_EVEN : Condition.NUMBER_ODD,
              null,
              oneOf(CUTS_BY_PLACE));
    };
  }

  private Symbols symbols() {
    List<BombGlyph> listed =
        shuffled(List.of(BombGlyph.values())).subList(0, ConfettiBombRules.SYMBOLS_LISTED);
    List<Integer> numbers = shuffled(IntStream.rangeClosed(1, 99).boxed().toList());
    List<NumberedGlyph> table =
        IntStream.range(0, listed.size())
            .mapToObj(i -> new NumberedGlyph(listed.get(i), numbers.get(i)))
            .toList();
    return new Symbols(
        List.copyOf(shuffled(listed).subList(0, ConfettiBombRules.SYMBOLS_SHOWN)),
        table,
        List.of());
  }

  private HoldButton button() {
    List<Integer> numbers = shuffled(IntStream.rangeClosed(0, 6).boxed().toList());
    BombColour[] colours = BombColour.values();
    List<LampNumber> lamps =
        IntStream.range(0, colours.length)
            .mapToObj(i -> new LampNumber(colours[i], numbers.get(i)))
            .toList();
    List<WordNumber> words =
        WORDS.stream().map(word -> new WordNumber(word, random.nextInt(1, 4))).toList();
    return new HoldButton(oneOf(WORDS), oneOf(List.of(colours)), lamps, words, null);
  }

  private Lights lights() {
    List<BombColour> colours = List.of(BombColour.values());
    List<LightRule> rules = new ArrayList<>();
    for (boolean odd : new boolean[] {true, false}) {
      List<BombColour> presses = eachToAnother(colours);
      for (int i = 0; i < colours.size(); i++) {
        rules.add(new LightRule(colours.get(i), odd, presses.get(i)));
      }
    }
    List<BombColour> sequence = new ArrayList<>();
    while (sequence.size() < ConfettiBombRules.LIGHTS) {
      BombColour next = oneOf(colours);
      if (sequence.isEmpty() || sequence.getLast() != next) {
        sequence.add(next);
      }
    }
    return new Lights(List.copyOf(sequence), List.copyOf(rules), 0);
  }

  /** Shuffled so that no colour stays where it was: a light never means its own colour. */
  private List<BombColour> eachToAnother(List<BombColour> colours) {
    List<BombColour> presses = shuffled(colours);
    while (IntStream.range(0, colours.size()).anyMatch(i -> presses.get(i) == colours.get(i))) {
      Collections.shuffle(presses, random);
    }
    return presses;
  }

  private <T> T oneOf(List<T> choices) {
    return choices.get(random.nextInt(choices.size()));
  }

  private <T> List<T> shuffled(List<T> all) {
    List<T> copy = new ArrayList<>(all);
    Collections.shuffle(copy, random);
    return copy;
  }
}
