package de.friendsduel.taboo;

import de.friendsduel.round.taboo.TabooWords;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Stream;

/** The rules a taboo card must keep to before a round may draw it. */
public final class TabooCardRules {

  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int FORBIDDEN_WORDS = 5;
  private static final int MAX_LENGTH = 60;

  private TabooCardRules() {}

  public static List<String> violationsOf(TabooCard card) {
    List<String> violations = new ArrayList<>();
    if (card.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (card.term().isBlank()) {
      violations.add("Der Begriff fehlt.");
    }
    if (!DIFFICULTIES.contains(card.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(card.difficulty()));
    }
    if (card.forbidden().size() != FORBIDDEN_WORDS) {
      violations.add(
          "Eine Karte braucht genau %d verbotene Wörter, diese hat %d."
              .formatted(FORBIDDEN_WORDS, card.forbidden().size()));
    }
    List<String> texts =
        Stream.concat(
                Stream.of(List.of(card.term()), card.variants(), card.termParts())
                    .flatMap(List::stream),
                card.forbidden().stream()
                    .flatMap(word -> Stream.concat(Stream.of(word.word()), word.forms().stream())))
            .toList();
    if (texts.stream().anyMatch(text -> TabooWords.normalized(text).isEmpty())) {
      violations.add("Ein Wort ist leer.");
    }
    texts.stream()
        .filter(text -> text.length() > MAX_LENGTH)
        .forEach(
            text -> violations.add("„%s“ ist länger als %d Zeichen.".formatted(text, MAX_LENGTH)));
    violations.addAll(doubles(card));
    return violations;
  }

  private static List<String> doubles(TabooCard card) {
    List<String> violations = new ArrayList<>();
    Map<String, String> seen = new HashMap<>();
    Stream.concat(
            Stream.concat(Stream.of(card.term()), card.variants().stream()),
            card.forbidden().stream().map(ForbiddenWord::word))
        .forEach(text -> {
          String earlier = seen.putIfAbsent(TabooWords.normalized(text), text);
          if (earlier != null) {
            violations.add("„%s“ gleicht „%s“.".formatted(text, earlier));
          }
        });
    return violations;
  }
}
