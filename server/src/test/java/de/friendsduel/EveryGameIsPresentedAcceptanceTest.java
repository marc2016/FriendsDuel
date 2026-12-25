package de.friendsduel;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.RoundType;
import de.friendsduel.round.RoundTypes;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

/**
 * Every registered round type, switched off or not offered included, brings a valid short
 * description, facts line, level, three steps "So geht's" and both cover motifs in the web app (see
 * docs/rundentypen.md).
 */
@SpringBootTest
class EveryGameIsPresentedAcceptanceTest {

  private static final Path ROUNDS = Path.of("..", "web", "src", "rounds");

  @Autowired private RoundTypes roundTypes;

  @Test
  void everyRegisteredRoundTypeHasDescriptionFactsStepsAndCover() {
    List<String> problems = new ArrayList<>();
    for (RoundType<?, ?> roundType : roundTypes.available()) {
      try {
        roundType.presentation();
      } catch (IllegalArgumentException invalid) {
        problems.add(roundType.id() + ": " + invalid.getMessage());
      }
      if (roundType.level() == null) {
        problems.add(roundType.id() + ": Die Stufe fehlt.");
      }
      for (String form : List.of("portrait.svg", "wide.svg")) {
        Path motif = ROUNDS.resolve(roundType.id()).resolve("cover").resolve(form);
        if (!Files.isRegularFile(motif)) {
          problems.add(roundType.id() + ": Das Cover fehlt (" + motif + ").");
        }
      }
    }

    assertThat(roundTypes.available()).extracting(RoundType::id).contains("testRound");
    assertThat(problems).isEmpty();
  }
}
