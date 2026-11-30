package de.friendsduel.catalog;

import java.time.Instant;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.random.RandomGenerator;
import java.util.stream.Collectors;
import java.util.stream.Stream;

public final class QuestionSelection {

  public record Candidate(CatalogQuestion question, Optional<Instant> lastAskedAt) {}

  private QuestionSelection() {}

  public static List<CatalogQuestion> pick(
      List<Candidate> selectable,
      Optional<String> category,
      int count,
      Set<String> excluded,
      RandomGenerator random) {
    Map<Boolean, List<Candidate>> isOfCategory =
        selectable.stream()
            .filter(candidate -> !excluded.contains(candidate.question().id()))
            .collect(Collectors.partitioningBy(candidate -> isOf(category, candidate.question())));
    List<Candidate> ofCategory = isOfCategory.get(true);
    List<Candidate> fillingUp = isOfCategory.get(false);
    return Stream.concat(inOrder(ofCategory, random), inOrder(fillingUp, random))
        .limit(count)
        .toList();
  }

  private static Stream<CatalogQuestion> inOrder(List<Candidate> group, RandomGenerator random) {
    // Sorted before shuffling so that a fixed seed gives one order whatever order rows come in.
    List<CatalogQuestion> neverAsked =
        new ArrayList<>(
            group.stream()
                .filter(candidate -> candidate.lastAskedAt().isEmpty())
                .map(Candidate::question)
                .sorted(Comparator.comparing(CatalogQuestion::id))
                .toList());
    Collections.shuffle(neverAsked, random);
    Stream<CatalogQuestion> askedLongestAgoFirst =
        group.stream()
            .filter(candidate -> candidate.lastAskedAt().isPresent())
            .sorted(Comparator.comparing(candidate -> candidate.lastAskedAt().orElseThrow()))
            .map(Candidate::question);
    return Stream.concat(neverAsked.stream(), askedLongestAgoFirst);
  }

  private static boolean isOf(Optional<String> category, CatalogQuestion question) {
    return category.filter(question.category()::equals).isPresent();
  }
}
