package de.friendsduel.round.drawingguess;

import de.friendsduel.drawing.DrawingTerm;
import java.util.Arrays;
import java.util.List;
import java.util.stream.IntStream;
import java.util.stream.Stream;

final class GuessJudge {

  enum Verdict {
    CORRECT,
    NEAR,
    WRONG
  }

  private static final int MAX_EXTRA_WORDS = 2;
  private static final int MIN_PART_LENGTH = 4;
  private static final int MIN_LENGTH_FOR_ONE_TYPO_TOO_MANY = 5;

  private GuessJudge() {}

  static Verdict judge(String guess, DrawingTerm term) {
    String typed = GuessWords.together(guess);
    List<String> correct =
        Stream.concat(Stream.of(term.term()), term.accepted().stream()).toList();
    if (term.nearMisses().stream().map(GuessWords::together).anyMatch(typed::equals)) {
      return Verdict.NEAR;
    }
    if (correct.stream()
        .map(GuessWords::together)
        .anyMatch(form -> distance(typed, form) <= allowedTypos(form.length()))) {
      return Verdict.CORRECT;
    }
    if (correct.stream().anyMatch(form -> containsWithFewOtherWords(guess, form))) {
      return Verdict.CORRECT;
    }
    if (correct.stream().map(GuessWords::together).anyMatch(form -> isNear(typed, form))) {
      return Verdict.NEAR;
    }
    return Verdict.WRONG;
  }

  private static boolean isNear(String typed, String form) {
    return typed.length() >= MIN_PART_LENGTH && form.contains(typed)
        || form.length() >= MIN_LENGTH_FOR_ONE_TYPO_TOO_MANY
            && distance(typed, form) == allowedTypos(form.length()) + 1;
  }

  private static boolean containsWithFewOtherWords(String guess, String form) {
    List<String> typed = wordsOf(guess);
    List<String> wanted = wordsOf(form);
    if (wanted.isEmpty() || typed.size() - wanted.size() > MAX_EXTRA_WORDS) {
      return false;
    }
    return IntStream.rangeClosed(0, typed.size() - wanted.size())
        .anyMatch(start -> typed.subList(start, start + wanted.size()).equals(wanted));
  }

  private static List<String> wordsOf(String text) {
    String words = GuessWords.words(text);
    return words.isEmpty() ? List.of() : Arrays.asList(words.split(" "));
  }

  static int allowedTypos(int length) {
    if (length < 6) {
      return 0;
    }
    return length < 10 ? 1 : 2;
  }

  // Damerau-Levenshtein as optimal string alignment: two swapped letters count as one typo.
  static int distance(String from, String to) {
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
}
