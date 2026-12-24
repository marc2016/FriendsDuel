package de.friendsduel.round.confettibomb;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import java.time.Instant;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

/**
 * What is on the front of a module, the manual for it and how far it is solved. The entries of the
 * manual are counted from 0, so that each can be handed to a reader.
 */
@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "kind")
@JsonSubTypes({
  @JsonSubTypes.Type(Puzzle.Wires.class),
  @JsonSubTypes.Type(Puzzle.Symbols.class),
  @JsonSubTypes.Type(Puzzle.HoldButton.class),
  @JsonSubTypes.Type(Puzzle.Lights.class)
})
sealed interface Puzzle {

  BombKind kind();

  /** How many entries the manual has. */
  int entries();

  /** The entries that lead to the solution, in the order in which they are needed. */
  List<Integer> deciding();

  /** The solution in words, for the end of the round. */
  String solution();

  /** Forgets what only holds for the player at the bomb, such as a held button. */
  default Puzzle handedOver() {
    return this;
  }

  @JsonTypeName("wires")
  record Wires(List<BombColour> wires, String serial, List<WireRule> rules) implements Puzzle {

    @Override
    public BombKind kind() {
      return BombKind.WIRES;
    }

    @Override
    public int entries() {
      return rules.size();
    }

    @Override
    public List<Integer> deciding() {
      return List.of(decidingRule());
    }

    /** The first rule that applies; the last one always does. */
    private int decidingRule() {
      return IntStream.range(0, rules.size())
          .filter(rule -> rules.get(rule).appliesTo(wires, serial))
          .findFirst()
          .orElseThrow();
    }

    int wireToCut() {
      return rules.get(decidingRule()).wireIn(wires);
    }

    @Override
    public String solution() {
      int wire = wireToCut();
      return "Draht " + (wire + 1) + " (" + wires.get(wire).german() + ")";
    }
  }

  /**
   * @param pressed the places in {@code shown} pressed so far, in order
   */
  @JsonTypeName("symbols")
  record Symbols(List<BombGlyph> shown, List<NumberedGlyph> table, List<Integer> pressed)
      implements Puzzle {

    record NumberedGlyph(BombGlyph glyph, int number) {}

    @Override
    public BombKind kind() {
      return BombKind.SYMBOLS;
    }

    @Override
    public int entries() {
      return table.size();
    }

    @Override
    public List<Integer> deciding() {
      return IntStream.range(0, table.size())
          .filter(entry -> shown.contains(table.get(entry).glyph()))
          .boxed()
          .sorted(Comparator.comparing(entry -> table.get(entry).number()))
          .toList();
    }

    /** The places in {@code shown}, from the lowest number to the highest. */
    List<Integer> order() {
      return deciding().stream().map(entry -> shown.indexOf(table.get(entry).glyph())).toList();
    }

    Symbols press(int place) {
      List<Integer> now = new ArrayList<>(pressed);
      now.add(place);
      return new Symbols(shown, table, List.copyOf(now));
    }

    @Override
    public String solution() {
      return "Von der kleinsten zur größten Zahl drücken";
    }
  }

  /**
   * @param lamp the colour the lamp shows while the button is held
   * @param heldSince when the player at the bomb pressed the button, empty while it is up
   */
  @JsonTypeName("button")
  record HoldButton(
      String word,
      BombColour lamp,
      List<LampNumber> lamps,
      List<WordNumber> words,
      @Nullable Instant heldSince)
      implements Puzzle {

    record LampNumber(BombColour lamp, int number) {}

    record WordNumber(String word, int number) {}

    @Override
    public BombKind kind() {
      return BombKind.BUTTON;
    }

    /** First the lamps, then the words. */
    @Override
    public int entries() {
      return lamps.size() + words.size();
    }

    @Override
    public List<Integer> deciding() {
      return List.of(lampEntry(), lamps.size() + wordEntry());
    }

    private int lampEntry() {
      return IntStream.range(0, lamps.size())
          .filter(entry -> lamps.get(entry).lamp() == lamp)
          .findFirst()
          .orElseThrow();
    }

    private int wordEntry() {
      return IntStream.range(0, words.size())
          .filter(entry -> words.get(entry).word().equals(word))
          .findFirst()
          .orElseThrow();
    }

    /** The last digit of the clock at which to let go. */
    int digit() {
      return lamps.get(lampEntry()).number() + words.get(wordEntry()).number();
    }

    HoldButton held(@Nullable Instant since) {
      return new HoldButton(word, lamp, lamps, words, since);
    }

    @Override
    public Puzzle handedOver() {
      return held(null);
    }

    @Override
    public String solution() {
      return "Loslassen, wenn die Uhr auf " + digit() + " endet";
    }
  }

  /**
   * @param entered how many lights are translated so far
   */
  @JsonTypeName("lights")
  record Lights(List<BombColour> sequence, List<LightRule> rules, int entered) implements Puzzle {

    /**
     * @param odd whether the rule holds for the first, third and fifth light, or for the others
     */
    record LightRule(BombColour light, boolean odd, BombColour press) {}

    @Override
    public BombKind kind() {
      return BombKind.LIGHTS;
    }

    @Override
    public int entries() {
      return rules.size();
    }

    /** One entry for each light; the same one may be needed twice. */
    @Override
    public List<Integer> deciding() {
      return IntStream.range(0, sequence.size()).map(this::ruleFor).boxed().toList();
    }

    private int ruleFor(int place) {
      return IntStream.range(0, rules.size())
          .filter(rule ->
              rules.get(rule).light() == sequence.get(place)
                  && rules.get(rule).odd() == (place % 2 == 0))
          .findFirst()
          .orElseThrow();
    }

    BombColour next() {
      return rules.get(ruleFor(entered)).press();
    }

    Lights enteredOneMore() {
      return new Lights(sequence, rules, entered + 1);
    }

    @Override
    public String solution() {
      return String.join(
          ", ",
          deciding().stream()
              .map(rule -> Objects.requireNonNull(rules.get(rule)).press().german())
              .toList());
    }
  }
}
