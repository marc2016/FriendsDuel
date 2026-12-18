package de.friendsduel.catalog;

import static org.assertj.core.api.Assertions.assertThat;

import de.friendsduel.catalog.QuestionSelection.Candidate;
import java.time.Duration;
import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.Random;
import java.util.Set;
import java.util.stream.IntStream;
import org.junit.jupiter.api.Test;

class QuestionSelectionTest {

  @Test
  void questionsNeverAskedComeInTheOrderTheRandomGeneratorGivesReproduciblyForAFixedSeed() {
    List<Candidate<CatalogQuestion>> neverAsked = neverAskedIn("it", 10);

    List<CatalogQuestion> withSeed1 =
        QuestionSelection.pick(neverAsked, Optional.of("it"), 10, Set.of(), new Random(1));
    List<CatalogQuestion> withSeed1Again =
        QuestionSelection.pick(neverAsked, Optional.of("it"), 10, Set.of(), new Random(1));
    List<CatalogQuestion> withSeed2 =
        QuestionSelection.pick(neverAsked, Optional.of("it"), 10, Set.of(), new Random(2));

    assertThat(withSeed1Again).isEqualTo(withSeed1);
    assertThat(withSeed2).isNotEqualTo(withSeed1).containsExactlyInAnyOrderElementsOf(withSeed1);
  }

  @Test
  void theOrderForAFixedSeedDoesNotDependOnTheOrderTheQuestionsAreGivenIn() {
    List<Candidate<CatalogQuestion>> neverAsked = neverAskedIn("it", 10);

    assertThat(
            QuestionSelection.pick(
                neverAsked.reversed(), Optional.of("it"), 10, Set.of(), new Random(1)))
        .isEqualTo(
            QuestionSelection.pick(neverAsked, Optional.of("it"), 10, Set.of(), new Random(1)));
  }

  @Test
  void questionsFillingUpFromOtherCategoriesComeNeverAskedFirstThenAskedLongestAgo() {
    Instant now = Instant.parse("2026-11-28T20:00:00Z");
    List<Candidate<CatalogQuestion>> selectable =
        List.of(
            candidate("alltag-1", "alltag", Optional.of(now.minus(Duration.ofDays(3)))),
            candidate("alltag-2", "alltag", Optional.of(now.minus(Duration.ofDays(30)))),
            candidate("alltag-3", "alltag", Optional.empty()),
            candidate("it-1", "it", Optional.of(now)));

    assertThat(QuestionSelection.pick(selectable, Optional.of("it"), 4, Set.of(), new Random(1)))
        .extracting(CatalogQuestion::id)
        .containsExactly("it-1", "alltag-3", "alltag-2", "alltag-1");
  }

  @Test
  void anExcludedQuestionIsNeverPicked() {
    List<Candidate<CatalogQuestion>> neverAsked = neverAskedIn("it", 3);

    assertThat(
            QuestionSelection.pick(
                neverAsked, Optional.of("it"), 3, Set.of("it-02"), new Random(1)))
        .extracting(CatalogQuestion::id)
        .containsExactlyInAnyOrder("it-01", "it-03");
  }

  @Test
  void noMoreQuestionsThanRequestedArePicked() {
    assertThat(
            QuestionSelection.pick(
                neverAskedIn("it", 10), Optional.of("it"), 3, Set.of(), new Random(1)))
        .hasSize(3);
  }

  @Test
  void askedForMoreThanThereAreAllArePickedEachOnce() {
    List<Candidate<CatalogQuestion>> selectable =
        List.of(
            candidate("it-1", "it", Optional.empty()),
            candidate("alltag-1", "alltag", Optional.empty()),
            candidate("alltag-2", "alltag", Optional.of(Instant.parse("2026-11-28T20:00:00Z"))));

    assertThat(QuestionSelection.pick(selectable, Optional.of("it"), 5, Set.of(), new Random(1)))
        .extracting(CatalogQuestion::id)
        .containsExactlyInAnyOrder("it-1", "alltag-1", "alltag-2");
  }

  @Test
  void withoutSelectableQuestionsNoneIsPicked() {
    assertThat(QuestionSelection.pick(List.of(), Optional.of("it"), 5, Set.of(), new Random(1)))
        .isEmpty();
  }

  private static Candidate<CatalogQuestion> candidate(
      String id, String category, Optional<Instant> lastAskedAt) {
    return new Candidate<>(
        new CatalogQuestion(id, category, "Nenne etwas.", List.of()), id, category, lastAskedAt);
  }

  private static List<Candidate<CatalogQuestion>> neverAskedIn(String category, int count) {
    return IntStream.rangeClosed(1, count)
        .mapToObj(
            number -> candidate("%s-%02d".formatted(category, number), category, Optional.empty()))
        .toList();
  }
}
