package de.friendsduel.taboo;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.taboo.TabooWords;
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

/** Checks the reviewed content packs the start cards were made from. */
class TabooPacksTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final List<String> PACKS = List.of("alltag", "freizeit", "natur-wissen", "profis");

  @Test
  void everyCardIsValidAndNoIdOrTermComesTwice() throws IOException {
    Path folder = packFolder();
    List<String> problems = new ArrayList<>();
    Set<String> ids = new HashSet<>();
    Set<String> terms = new HashSet<>();
    int cards = 0;
    for (String name : PACKS) {
      JsonNode pack = JSON.readTree(folder.resolve(name + ".json").toFile());
      assertThat(pack.get("reviewed").asBoolean()).as(name + " reviewed").isTrue();
      for (JsonNode node : pack.get("cards")) {
        cards++;
        TabooCard card = cardOf(name, node);
        TabooCardRules.violationsOf(card)
            .forEach(violation -> problems.add(card.id() + ": " + violation));
        if (!ids.add(card.id())) {
          problems.add(card.id() + ": Kennung doppelt");
        }
        if (!terms.add(TabooWords.normalized(card.term()))) {
          problems.add(card.id() + ": „" + card.term() + "“ steht zweimal im Katalog");
        }
      }
    }
    assertThat(cards).isEqualTo(1293);
    assertThat(problems).isEmpty();
  }

  private static TabooCard cardOf(String pack, JsonNode node) {
    List<ForbiddenWord> forbidden = new ArrayList<>();
    for (JsonNode word : node.get("forbidden")) {
      forbidden.add(new ForbiddenWord(word.get("word").asString(), strings(word.get("forms"))));
    }
    return new TabooCard(
        node.get("id").asString(),
        pack,
        node.get("term").asString(),
        strings(node.get("variants")),
        forbidden,
        List.of(),
        node.get("difficulty").asString());
  }

  private static List<String> strings(JsonNode array) {
    List<String> strings = new ArrayList<>();
    array.forEach(element -> strings.add(element.asString()));
    return strings;
  }

  private static Path packFolder() throws IOException {
    Path changes = Path.of("..", "openspec", "changes");
    try (Stream<Path> found = Files.walk(changes, 3)) {
      return found
          .filter(path -> path.endsWith("inhaltspakete"))
          .filter(path -> path.getParent().getFileName().toString().endsWith("add-taboo-round"))
          .findFirst()
          .orElseThrow();
    }
  }
}
