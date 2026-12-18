package de.friendsduel.round.wordround;

import de.friendsduel.words.WordEntry;
import de.friendsduel.words.WordText;
import java.util.List;
import java.util.Optional;
import java.util.OptionalInt;
import java.util.stream.Stream;

final class WordMatcher {

  private static final int ONE_TYPO_FROM = 5;
  private static final int TWO_TYPOS_FROM = 10;

  private WordMatcher() {}

  static Optional<WordEntry> entryOf(String typed, List<WordEntry> entries) {
    String normalized = WordText.normalized(typed);
    List<Match> matches =
        entries.stream()
            .flatMap(entry ->
                typosTo(normalized, entry).stream().mapToObj(typos -> new Match(entry, typos)))
            .toList();
    int fewestTypos = matches.stream().mapToInt(Match::typos).min().orElse(0);
    List<Match> closest = matches.stream().filter(match -> match.typos() == fewestTypos).toList();
    return closest.size() == 1 ? Optional.of(closest.getFirst().entry()) : Optional.empty();
  }

  static String groupOf(String typed, List<WordEntry> entries) {
    return entryOf(typed, entries).map(WordEntry::id).orElseGet(() -> WordText.normalized(typed));
  }

  private record Match(WordEntry entry, int typos) {}

  private static OptionalInt typosTo(String typed, WordEntry entry) {
    return normalizedFormsOf(entry)
        .filter(form -> damerauLevenshtein(typed, form) <= allowedTyposIn(form))
        .mapToInt(form -> damerauLevenshtein(typed, form))
        .min();
  }

  private static Stream<String> normalizedFormsOf(WordEntry entry) {
    return Stream.concat(Stream.of(entry.text()), entry.variants().stream())
        .map(WordText::normalized);
  }

  private static int allowedTyposIn(String form) {
    if (form.length() >= TWO_TYPOS_FROM) {
      return 2;
    }
    return form.length() >= ONE_TYPO_FROM ? 1 : 0;
  }

  private static int damerauLevenshtein(String a, String b) {
    int[][] d = new int[a.length() + 1][b.length() + 1];
    for (int i = 0; i <= a.length(); i++) {
      d[i][0] = i;
    }
    for (int j = 0; j <= b.length(); j++) {
      d[0][j] = j;
    }
    for (int i = 1; i <= a.length(); i++) {
      for (int j = 1; j <= b.length(); j++) {
        int cost = a.charAt(i - 1) == b.charAt(j - 1) ? 0 : 1;
        d[i][j] = Math.min(Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1), d[i - 1][j - 1] + cost);
        if (i > 1
            && j > 1
            && a.charAt(i - 1) == b.charAt(j - 2)
            && a.charAt(i - 2) == b.charAt(j - 1)) {
          d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
        }
      }
    }
    return d[a.length()][b.length()];
  }
}
