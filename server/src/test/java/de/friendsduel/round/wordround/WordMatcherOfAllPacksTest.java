package de.friendsduel.round.wordround;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.words.WordCatalog;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategory.Letter;
import de.friendsduel.words.WordEntry;
import de.friendsduel.words.WordText;
import java.util.List;
import java.util.Locale;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Stream;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

@SpringBootTest
class WordMatcherOfAllPacksTest {

  @Autowired private WordCatalog catalog;

  @Test
  void everyFormOfEveryReviewedCategoryStartsWithItsLetterAndIsMatchedToItsOwnEntry() {
    List<WordCategory> categories = catalog.pick(Optional.empty(), Integer.MAX_VALUE, Set.of());

    List<String> misplaced =
        categories.stream()
            .flatMap(category ->
                category.letters().stream()
                    .flatMap(letter ->
                        letter.entries().stream()
                            .flatMap(entry ->
                                formsOf(entry)
                                    .flatMap(form ->
                                        misplaced(category, letter, entry, form).stream()))))
            .toList();

    assertThat(categories).hasSize(21);
    assertThat(misplaced).isEmpty();
  }

  private static Optional<String> misplaced(
      WordCategory category, Letter letter, WordEntry entry, String form) {
    if (!WordText.normalized(form).startsWith(letter.letter().toLowerCase(Locale.GERMAN))) {
      return Optional.of(
          "%s: „%s“ beginnt nicht mit %s".formatted(category.id(), form, letter.letter()));
    }
    Optional<WordEntry> matched = WordMatcher.entryOf(form, letter.entries());
    return matched.filter(entry::equals).isPresent()
        ? Optional.empty()
        : Optional.of(
            "%s: „%s“ passt zu %s"
                .formatted(
                    category.id(), form, matched.map(WordEntry::text).orElse("keinem Eintrag")));
  }

  private static Stream<String> formsOf(WordEntry entry) {
    return Stream.concat(Stream.of(entry.text()), entry.variants().stream());
  }
}
