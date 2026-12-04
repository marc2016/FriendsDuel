package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogAnswer;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.TreeMap;
import java.util.function.ToIntFunction;
import java.util.stream.Collectors;
import java.util.stream.IntStream;
import java.util.stream.Stream;

final class AnswerMatcher {

  sealed interface Match {}

  record Hit(int position) implements Match {}

  record AlreadyRevealed(int position) implements Match {}

  record NoMatch() implements Match {}

  private record Term(int position, AnswerText text) {}

  private AnswerMatcher() {}

  static Match match(String typed, List<CatalogAnswer> board, Collection<Integer> revealed) {
    AnswerText input = AnswerText.of(typed);
    List<Term> terms = termsOf(board);
    return exactly(input, terms)
        .or(() -> withTypos(input, terms))
        .or(() -> contained(input, terms))
        .map(bestPositions -> decided(bestPositions, revealed))
        .orElse(new NoMatch());
  }

  private static Match decided(Set<Integer> bestPositions, Collection<Integer> revealed) {
    if (bestPositions.size() != 1) {
      return new NoMatch();
    }
    int position = bestPositions.iterator().next();
    return revealed.contains(position) ? new AlreadyRevealed(position) : new Hit(position);
  }

  private static Optional<Set<Integer>> exactly(AnswerText input, List<Term> terms) {
    return best(
        terms.stream().filter(term -> term.text().together().equals(input.together())), term -> 0);
  }

  private static Optional<Set<Integer>> withTypos(AnswerText input, List<Term> terms) {
    return best(
        terms.stream()
            .filter(term ->
                distance(input.together(), term.text().together())
                    <= allowedTypos(term.text().together().length())),
        term -> distance(input.together(), term.text().together()));
  }

  private static Optional<Set<Integer>> contained(AnswerText input, List<Term> terms) {
    String padded = " " + input.words() + " ";
    return best(
        terms.stream().filter(term -> padded.contains(" " + term.text().words() + " ")),
        term -> -term.text().words().length());
  }

  private static Optional<Set<Integer>> best(Stream<Term> candidates, ToIntFunction<Term> rank) {
    TreeMap<Integer, Set<Integer>> positionsByRank =
        candidates.collect(
            Collectors.groupingBy(
                rank::applyAsInt,
                TreeMap::new,
                Collectors.mapping(Term::position, Collectors.toSet())));
    return positionsByRank.isEmpty()
        ? Optional.empty()
        : Optional.of(positionsByRank.firstEntry().getValue());
  }

  private static int allowedTypos(int length) {
    if (length < 6) {
      return 0;
    }
    return length < 10 ? 1 : 2;
  }

  private static int distance(String from, String to) {
    int[] previous = IntStream.rangeClosed(0, to.length()).toArray();
    for (int i = 1; i <= from.length(); i++) {
      int[] current = new int[to.length() + 1];
      current[0] = i;
      for (int j = 1; j <= to.length(); j++) {
        int substitution = previous[j - 1] + (from.charAt(i - 1) == to.charAt(j - 1) ? 0 : 1);
        current[j] = Math.min(substitution, Math.min(previous[j], current[j - 1]) + 1);
      }
      previous = current;
    }
    return previous[to.length()];
  }

  private static List<Term> termsOf(List<CatalogAnswer> board) {
    return IntStream.range(0, board.size())
        .boxed()
        .flatMap(index ->
            Stream.concat(Stream.of(board.get(index).text()), board.get(index).synonyms().stream())
                .map(term -> new Term(index + 1, AnswerText.of(term))))
        .toList();
  }
}
