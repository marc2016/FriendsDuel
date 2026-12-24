package de.friendsduel.round.confettibomb;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.confettibomb.Puzzle.HoldButton;
import de.friendsduel.round.confettibomb.Puzzle.Lights;
import de.friendsduel.round.confettibomb.Puzzle.Symbols;
import de.friendsduel.round.confettibomb.Puzzle.Wires;
import de.friendsduel.round.confettibomb.WireRule.Condition;
import de.friendsduel.round.confettibomb.WireRule.Cut;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class BombMakerTest {

  private static final int SEEDS = 500;

  private static <T extends Puzzle> List<T> many(Class<T> type, int readers) {
    return IntStream.range(0, SEEDS)
        .boxed()
        .flatMap(seed -> new BombMaker(seed).puzzles(4, readers).stream())
        .filter(type::isInstance)
        .map(type::cast)
        .toList();
  }

  @Test
  void theSameSeedMakesTheSameBomb() {
    assertThat(new BombMaker(7).puzzles(8, 3)).isEqualTo(new BombMaker(7).puzzles(8, 3));
    assertThat(new BombMaker(7).puzzles(4, 3)).isNotEqualTo(new BombMaker(8).puzzles(4, 3));
  }

  @Test
  void fourModulesAreOneOfEachKind() {
    for (int seed = 0; seed < SEEDS; seed++) {
      assertThat(new BombMaker(seed).puzzles(4, 3))
          .extracting(Puzzle::kind)
          .containsExactlyInAnyOrder(BombKind.values());
    }
  }

  @Test
  void theFirstWireRuleThatAppliesNamesAWireThatIsThere() {
    for (int readers : new int[] {1, 7, 11}) {
      for (Wires wires : many(Wires.class, readers)) {
        assertThat(wires.rules()).hasSize(Math.max(5, readers));
        assertThat(wires.rules().getLast().condition()).isEqualTo(Condition.OTHERWISE);
        WireRule first =
            wires.rules().stream()
                .filter(rule -> rule.appliesTo(wires.wires(), wires.serial()))
                .findFirst()
                .orElseThrow();
        assertThat(wires.wireToCut()).isEqualTo(first.wireIn(wires.wires())).isBetween(0, 4);
      }
    }
  }

  @Test
  void noWireRuleRepeatsOrMakesTheRulesAfterItPointless() {
    for (Wires wires : many(Wires.class, 11)) {
      assertThat(wires.rules().stream().map(WireRule::when)).doesNotHaveDuplicates();
      assertThat(
              wires.rules().stream()
                  .map(WireRule::condition)
                  .filter(each -> each == Condition.NUMBER_EVEN || each == Condition.NUMBER_ODD))
          .hasSizeLessThan(2);
      Map<BombColour, Long> counting =
          wires.rules().stream()
              .filter(rule ->
                  Set.of(Condition.MORE_THAN_ONE, Condition.EXACTLY_ONE, Condition.NONE)
                      .contains(rule.condition()))
              .collect(Collectors.groupingBy(WireRule::colour, Collectors.counting()));
      assertThat(counting.values()).allMatch(count -> count < 3);
    }
  }

  @Test
  void everyWireRuleDecidesAboutEquallyOften() {
    Map<Integer, Long> decided =
        many(Wires.class, 5).stream()
            .collect(
                Collectors.groupingBy(
                    wires -> wires.deciding().getFirst(), TreeMap::new, Collectors.counting()));

    assertThat(decided).hasSize(5);
    assertThat(decided.values()).allMatch(count -> count > SEEDS / 10);
  }

  @Test
  void theConditionsOfTheWireRules() {
    List<BombColour> wires =
        List.of(
            BombColour.RED, BombColour.BLUE, BombColour.RED, BombColour.GREEN, BombColour.WHITE);
    assertThat(applies(Condition.MORE_THAN_ONE, BombColour.RED, wires)).isTrue();
    assertThat(applies(Condition.MORE_THAN_ONE, BombColour.BLUE, wires)).isFalse();
    assertThat(applies(Condition.EXACTLY_ONE, BombColour.BLUE, wires)).isTrue();
    assertThat(applies(Condition.EXACTLY_ONE, BombColour.RED, wires)).isFalse();
    assertThat(applies(Condition.NONE, BombColour.YELLOW, wires)).isTrue();
    assertThat(applies(Condition.NONE, BombColour.RED, wires)).isFalse();
    assertThat(applies(Condition.TOP_IS, BombColour.RED, wires)).isTrue();
    assertThat(applies(Condition.TOP_IS, BombColour.WHITE, wires)).isFalse();
    assertThat(applies(Condition.BOTTOM_IS, BombColour.WHITE, wires)).isTrue();
    assertThat(applies(Condition.BOTTOM_IS, BombColour.RED, wires)).isFalse();
    assertThat(applies(Condition.NUMBER_EVEN, null, wires)).isTrue();
    assertThat(applies(Condition.NUMBER_ODD, null, wires)).isFalse();
    WireRule rule = new WireRule(Condition.MORE_THAN_ONE, BombColour.RED, Cut.BOTTOM_OF_COLOUR);
    assertThat(rule.when()).isEqualTo("Mehr als ein roter Draht?");
    assertThat(rule.then()).isEqualTo("Nimm den untersten davon.");
    assertThat(rule.wireIn(wires)).isEqualTo(2);
  }

  private static boolean applies(Condition condition, BombColour colour, List<BombColour> wires) {
    return new WireRule(condition, colour, Cut.FIRST).appliesTo(wires, "K7-42");
  }

  @Test
  void theFourSymbolsHaveFourDifferentNumbers() {
    for (Symbols symbols : many(Symbols.class, 3)) {
      assertThat(symbols.shown()).hasSize(4).doesNotHaveDuplicates();
      assertThat(symbols.table()).hasSize(12);
      assertThat(symbols.table().stream().map(Symbols.NumberedGlyph::glyph))
          .doesNotHaveDuplicates()
          .containsAll(symbols.shown());
      assertThat(symbols.table().stream().map(Symbols.NumberedGlyph::number))
          .doesNotHaveDuplicates();
      assertThat(symbols.order()).containsExactlyInAnyOrder(0, 1, 2, 3);
    }
  }

  @Test
  void theButtonComesUpAtOneDigit() {
    for (HoldButton button : many(HoldButton.class, 3)) {
      assertThat(button.lamps().stream().map(HoldButton.LampNumber::lamp))
          .containsExactlyInAnyOrder(BombColour.values());
      assertThat(button.words().stream().map(HoldButton.WordNumber::word))
          .hasSize(6)
          .doesNotHaveDuplicates();
      assertThat(button.digit()).isBetween(0, 9);
    }
  }

  @Test
  void everyLightHasOneTranslation() {
    for (Lights lights : many(Lights.class, 3)) {
      assertThat(lights.sequence()).hasSize(5);
      assertThat(lights.rules()).hasSize(12);
      Set<List<Object>> cases = new HashSet<>();
      lights.rules().forEach(rule -> cases.add(List.of(rule.light(), rule.odd())));
      assertThat(cases).hasSize(12);
      assertThat(lights.rules()).allMatch(rule -> rule.light() != rule.press());
      for (int i = 1; i < 5; i++) {
        assertThat(lights.sequence().get(i)).isNotEqualTo(lights.sequence().get(i - 1));
      }
    }
  }

  @Test
  void everyReaderOfAFullRoomGetsAnEntryOfEveryModule() {
    List<String> readers = IntStream.range(0, 11).mapToObj(i -> "Leser " + i).toList();
    for (int seed = 0; seed < 100; seed++) {
      BombMaker maker = new BombMaker(seed);
      for (Puzzle puzzle : maker.puzzles(4, 11)) {
        List<String> owners = maker.dealt(puzzle, readers);
        assertThat(owners).hasSize(puzzle.entries()).containsAll(readers);
      }
    }
  }

  @Test
  void theDecidingEntriesLieWithDifferentReaders() {
    List<String> readers = List.of("Anna", "Ben", "Carla", "Dirk");
    BombMaker maker = new BombMaker(3);
    for (Puzzle puzzle : maker.puzzles(4, 4)) {
      if (puzzle instanceof Symbols symbols) {
        List<String> owners = maker.dealt(symbols, readers);
        assertThat(symbols.deciding().stream().map(owners::get)).doesNotHaveDuplicates();
      }
    }
  }
}
