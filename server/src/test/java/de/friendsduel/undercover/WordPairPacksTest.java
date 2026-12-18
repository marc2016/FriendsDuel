package de.friendsduel.undercover;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.round.undercover.UndercoverWordText;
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

/** Checks the reviewed content packs the start word pairs were made from. */
class WordPairPacksTest {

  private static final JsonMapper JSON = JsonMapper.builder().build();
  private static final List<String> PACKS =
      List.of("essen-trinken", "alltag", "tiere-natur", "freizeit", "knifflig");

  @Test
  void everyPairIsValidNoPairOrWordTwiceAndNoLikelyHintWouldBeRejected() throws IOException {
    Path folder = packFolder();
    List<String> problems = new ArrayList<>();
    Set<String> ids = new HashSet<>();
    Set<String> words = new HashSet<>();
    int pairs = 0;
    for (String name : PACKS) {
      JsonNode pack = JSON.readTree(folder.resolve(name + ".json").toFile());
      assertThat(pack.get("reviewed").asBoolean()).as(name + " reviewed").isTrue();
      for (JsonNode node : pack.get("pairs")) {
        pairs++;
        WordPair pair =
            new WordPair(
                node.get("id").asString(),
                name,
                node.get("civilian").asString(),
                node.get("undercover").asString(),
                node.get("difficulty").asString());
        WordPairRules.violationsOf(pair)
            .forEach(violation -> problems.add(pair.id() + ": " + violation));
        if (!ids.add(pair.id())) {
          problems.add(pair.id() + ": Kennung doppelt");
        }
        for (String word : List.of(pair.civilian(), pair.undercover())) {
          if (!words.add(UndercoverWordText.normalized(word))) {
            problems.add(pair.id() + ": „" + word + "“ steht in zwei Paaren");
          }
        }
        for (JsonNode hint : node.get("likelyHints")) {
          for (String word : List.of(pair.civilian(), pair.undercover())) {
            if (UndercoverWordText.contains(hint.asString(), word)) {
              problems.add(
                  pair.id() + ": Hinweis „" + hint.asString() + "“ enthält „" + word + "“");
            }
          }
        }
      }
    }
    assertThat(pairs).isEqualTo(461);
    assertThat(problems).isEmpty();
  }

  private static Path packFolder() throws IOException {
    Path changes = Path.of("..", "openspec", "changes");
    try (Stream<Path> found = Files.walk(changes, 3)) {
      return found
          .filter(path -> path.endsWith("inhaltspakete"))
          .filter(
              path -> path.getParent().getFileName().toString().endsWith("add-undercover-round"))
          .findFirst()
          .orElseThrow();
    }
  }
}
