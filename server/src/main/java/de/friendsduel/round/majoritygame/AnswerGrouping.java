package de.friendsduel.round.majoritygame;

import static de.friendsduel.round.majoritygame.MajorityAnswerText.normalized;

import de.friendsduel.majority.LikelyAnswer;
import java.util.ArrayList;
import java.util.Collection;
import java.util.Comparator;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;
import java.util.function.Predicate;
import java.util.function.ToIntFunction;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

final class AnswerGrouping {

  private static final List<String> PLURAL_ENDINGS = List.of("e", "n", "en", "er", "s", "nen");
  private static final int MIN_STEM = 3;

  private static final Comparator<List<PlayerAnswer>> LARGEST_THEN_EARLIEST =
      Comparator.<List<PlayerAnswer>>comparingInt(members -> -members.size())
          .thenComparing(members -> members.getFirst().at());

  private record NamedGroup(String name, List<PlayerAnswer> members) {}

  private AnswerGrouping() {}

  static List<AnswerGroup> groupsOf(List<PlayerAnswer> answers, List<LikelyAnswer> likelyAnswers) {
    Map<LikelyAnswer, List<PlayerAnswer>> membersByLikelyAnswer = new LinkedHashMap<>();
    List<PlayerAnswer> unrecognized = new ArrayList<>();
    for (PlayerAnswer answer : answers) {
      recognized(answer, likelyAnswers)
          .ifPresentOrElse(
              likely ->
                  membersByLikelyAnswer
                      .computeIfAbsent(likely, key -> new ArrayList<>())
                      .add(answer),
              () -> unrecognized.add(answer));
    }
    List<NamedGroup> bySize =
        Stream.concat(
                membersByLikelyAnswer.entrySet().stream()
                    .map(group -> new NamedGroup(group.getKey().text(), group.getValue())),
                alikeAmong(unrecognized).stream()
                    .map(members -> new NamedGroup(mostTypedFormOf(members), members)))
            .sorted(Comparator.comparing(NamedGroup::members, LARGEST_THEN_EARLIEST))
            .toList();
    return IntStream.range(0, bySize.size())
        .mapToObj(index ->
            new AnswerGroup(index + 1, bySize.get(index).name(), bySize.get(index).members()))
        .toList();
  }

  static List<AnswerGroup> merged(List<AnswerGroup> groups, int into, int absorbed) {
    List<PlayerAnswer> absorbedMembers =
        groups.stream()
            .filter(group -> group.number() == absorbed)
            .flatMap(group -> group.members().stream())
            .toList();
    return groups.stream()
        .filter(group -> group.number() != absorbed)
        .map(group ->
            group.number() == into
                ? new AnswerGroup(
                    group.number(),
                    group.name(),
                    Stream.concat(group.members().stream(), absorbedMembers.stream())
                        .sorted(Comparator.comparing(PlayerAnswer::at))
                        .toList())
                : group)
        .sorted(Comparator.comparing(AnswerGroup::members, LARGEST_THEN_EARLIEST))
        .toList();
  }

  private static String mostTypedFormOf(List<PlayerAnswer> members) {
    Map<String, Long> timesTyped =
        members.stream()
            .collect(
                Collectors.groupingBy(
                    PlayerAnswer::text, LinkedHashMap::new, Collectors.counting()));
    String mostTyped = members.getFirst().text();
    for (var typed : timesTyped.entrySet()) {
      if (typed.getValue() > timesTyped.get(mostTyped)) {
        mostTyped = typed.getKey();
      }
    }
    return mostTyped;
  }

  private static Collection<List<PlayerAnswer>> alikeAmong(List<PlayerAnswer> answers) {
    List<String> typed = answers.stream().map(answer -> normalized(answer.text())).toList();
    int[] componentOf = IntStream.range(0, answers.size()).toArray();
    for (int later = 0; later < answers.size(); later++) {
      for (int earlier = 0; earlier < later; earlier++) {
        if (alike(typed.get(earlier), typed.get(later))) {
          int merged = componentOf[later];
          int into = componentOf[earlier];
          for (int index = 0; index <= later; index++) {
            if (componentOf[index] == merged) {
              componentOf[index] = into;
            }
          }
        }
      }
    }
    Map<Integer, List<PlayerAnswer>> components = new LinkedHashMap<>();
    for (int index = 0; index < answers.size(); index++) {
      components
          .computeIfAbsent(componentOf[index], key -> new ArrayList<>())
          .add(answers.get(index));
    }
    return components.values();
  }

  private static boolean alike(String one, String other) {
    return one.equals(other) || pluralOf(one, other) || pluralOf(other, one);
  }

  private static boolean pluralOf(String plural, String singular) {
    return singular.length() >= MIN_STEM
        && plural.startsWith(singular)
        && PLURAL_ENDINGS.contains(plural.substring(singular.length()));
  }

  private static Optional<LikelyAnswer> recognized(
      PlayerAnswer answer, List<LikelyAnswer> likelyAnswers) {
    String typed = normalized(answer.text());
    return bestFitting(likelyAnswers, typed::equals, form -> 0)
        .or(() -> bestFitting(likelyAnswers, form -> alike(typed, form), form -> 0))
        .or(() ->
            bestFitting(
                likelyAnswers,
                form -> distance(typed, form) <= allowedTypos(form.length()),
                form -> distance(typed, form)))
        .flatMap(best -> best.size() == 1 ? Optional.of(best.getFirst()) : Optional.empty());
  }

  private static Optional<List<LikelyAnswer>> bestFitting(
      List<LikelyAnswer> likelyAnswers, Predicate<String> fits, ToIntFunction<String> rank) {
    TreeMap<Integer, List<LikelyAnswer>> fittingByRank = new TreeMap<>();
    for (LikelyAnswer likely : likelyAnswers) {
      formsOf(likely)
          .filter(fits)
          .mapToInt(rank)
          .min()
          .ifPresent(
              best -> fittingByRank.computeIfAbsent(best, key -> new ArrayList<>()).add(likely));
    }
    return fittingByRank.isEmpty()
        ? Optional.empty()
        : Optional.of(fittingByRank.firstEntry().getValue());
  }

  private static int allowedTypos(int length) {
    if (length < 5) {
      return 0;
    }
    return length < 10 ? 1 : 2;
  }

  private static int distance(String from, String to) {
    int[][] distances = new int[from.length() + 1][to.length() + 1];
    for (int i = 0; i <= from.length(); i++) {
      distances[i][0] = i;
    }
    for (int j = 0; j <= to.length(); j++) {
      distances[0][j] = j;
    }
    for (int i = 1; i <= from.length(); i++) {
      for (int j = 1; j <= to.length(); j++) {
        int substitution = from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1;
        distances[i][j] =
            Math.min(
                distances[i - 1][j - 1] + substitution,
                Math.min(distances[i - 1][j], distances[i][j - 1]) + 1);
        if (i > 1
            && j > 1
            && from.charAt(i - 1) == to.charAt(j - 2)
            && from.charAt(i - 2) == to.charAt(j - 1)) {
          distances[i][j] = Math.min(distances[i][j], distances[i - 2][j - 2] + 1);
        }
      }
    }
    return distances[from.length()][to.length()];
  }

  private static Stream<String> formsOf(LikelyAnswer likely) {
    return Stream.concat(Stream.of(likely.text()), likely.variants().stream())
        .map(MajorityAnswerText::normalized);
  }
}
