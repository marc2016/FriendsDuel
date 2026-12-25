package de.friendsduel.places;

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

/** Checks the reviewed content packs the start places were made from. */
class MapPlacePacksTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final List<String> PACKS =
      List.of("grossstaedte", "staedte", "wahrzeichen", "natur", "ortsnamen", "woher");

  @Test
  void everyPlaceIsValidAndNoIdOrTaskComesTwice() throws IOException {
    List<String> problems = new ArrayList<>();
    Set<String> ids = new HashSet<>();
    Set<String> questions = new HashSet<>();
    for (String name : PACKS) {
      JsonNode pack = JSON.readTree(packFolder().resolve(name + ".json").toFile());
      assertThat(pack.get("reviewed").asBoolean()).as(name + " reviewed").isTrue();
      for (JsonNode node : pack.get("places")) {
        var place =
            new MapPlace(
                node.get("id").asString(),
                name,
                node.get("question").asString(),
                node.get("answer").asString(),
                node.get("region").asString(),
                new MapPoint(node.get("latitude").asDouble(), node.get("longitude").asDouble()),
                node.get("source").asString());
        MapPlaceRules.violationsOf(place)
            .forEach(violation -> problems.add(place.id() + ": " + violation));
        if (!ids.add(place.id())) {
          problems.add(place.id() + ": Kennung doppelt");
        }
        if (!questions.add(place.question())) {
          problems.add(place.id() + ": Aufgabe doppelt");
        }
      }
    }
    assertThat(problems).isEmpty();
    assertThat(ids).hasSize(743);
  }

  private static Path packFolder() throws IOException {
    try (Stream<Path> found = Files.walk(Path.of("..", "openspec", "changes"), 3)) {
      return found
          .filter(path -> path.endsWith("inhaltspakete"))
          .filter(path -> path.getParent().getFileName().toString().endsWith("add-map-game"))
          .findFirst()
          .orElseThrow();
    }
  }
}
