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

  public record Candidate<Q>(Q question, String id, String group, Optional<Instant> lastAskedAt) {}

  private QuestionSelection() {}

  public static <Q> List<Q> pick(
      List<Candidate<Q>> selectable,
      Optional<String> group,
      int count,
      Set<String> excluded,
      RandomGenerator random) {
    Map<Boolean, List<Candidate<Q>>> isOfGroup =
        selectable.stream()
            .filter(candidate -> !excluded.contains(candidate.id()))
            .collect(Collectors.partitioningBy(candidate -> isOf(group, candidate)));
    List<Candidate<Q>> ofGroup = isOfGroup.get(true);
    List<Candidate<Q>> fillingUp = isOfGroup.get(false);
    return Stream.concat(inOrder(ofGroup, random), inOrder(fillingUp, random))
        .limit(count)
        .toList();
  }

  private static <Q> Stream<Q> inOrder(List<Candidate<Q>> candidates, RandomGenerator random) {
    // Sorted before shuffling so that a fixed seed gives one order whatever order rows come in.
    List<Candidate<Q>> neverAsked =
        new ArrayList<>(
            candidates.stream()
                .filter(candidate -> candidate.lastAskedAt().isEmpty())
                .sorted(Comparator.comparing(Candidate::id))
                .toList());
    Collections.shuffle(neverAsked, random);
    Stream<Candidate<Q>> askedLongestAgoFirst =
        candidates.stream()
            .filter(candidate -> candidate.lastAskedAt().isPresent())
            .sorted(Comparator.comparing(candidate -> candidate.lastAskedAt().orElseThrow()));
    return Stream.concat(neverAsked.stream(), askedLongestAgoFirst).map(Candidate::question);
  }

  private static boolean isOf(Optional<String> group, Candidate<?> candidate) {
    return group.filter(candidate.group()::equals).isPresent();
  }
}
