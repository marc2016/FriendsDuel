package de.friendsduel.wavelength;

import static org.assertj.core.api.Assertions.assertThat;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.json.JsonMapper;

/** Checks the reviewed content packs the start scales were made from. */
class WavelengthPacksTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final List<String> PACKS =
      List.of("essen", "alltag", "popkultur", "gefuehle", "quatsch");

  @Test
  void everyScaleIsValidAndNoIdOrPairComesTwice() throws IOException {
    List<String> problems = new ArrayList<>();
    Set<String> ids = new HashSet<>();
    Set<Set<List<String>>> pairs = new HashSet<>();
    for (String name : PACKS) {
      JsonNode pack = JSON.readTree(packFolder().resolve(name + ".json").toFile());
      assertThat(pack.get("reviewed").asBoolean()).as(name + " reviewed").isTrue();
      for (JsonNode node : pack.get("scales")) {
        List<String> hints = new ArrayList<>();
        node.get("hints").forEach(hint -> hints.add(hint.asString()));
        var scale =
            new WavelengthScale(
                node.get("id").asString(),
                name,
                node.get("left").asString(),
                node.get("right").asString(),
                hints);
        WavelengthScaleRules.violationsOf(scale)
            .forEach(violation -> problems.add(scale.id() + ": " + violation));
        if (!ids.add(scale.id())) {
          problems.add(scale.id() + ": Kennung doppelt");
        }
        if (!pairs.add(Set.of(HintRules.words(scale.left()), HintRules.words(scale.right())))) {
          problems.add(scale.id() + ": Paar doppelt");
        }
      }
    }
    assertThat(ids).hasSize(310);
    assertThat(problems).isEmpty();
  }

  private static Path packFolder() throws IOException {
    try (Stream<Path> found = Files.walk(Path.of("..", "openspec", "changes"), 3)) {
      return found
          .filter(path -> path.endsWith("inhaltspakete"))
          .filter(path -> path.getParent().getFileName().toString().endsWith("add-same-wavelength"))
          .findFirst()
          .orElseThrow();
    }
  }
}
