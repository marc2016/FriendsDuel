package de.friendsduel.geography;

import de.friendsduel.picture.PictureAnswerText;
import de.friendsduel.picture.Typos;
import java.util.List;
import java.util.stream.IntStream;

/**
 * A country, state or island to guess by its shape. Its map lies in {@link OutlineMaps} under the
 * same id.
 *
 * @param accepted every name that counts, the main name first
 * @param confusions names of other places so close to an accepted one that they look like a typo
 * @param place the capital, or the largest town of an island
 */
public record OutlineEntry(
    String id,
    String pack,
    OutlineKind kind,
    String name,
    List<String> accepted,
    List<String> confusions,
    String place,
    String fact) {

  /** So many letters in common at the start, or anywhere, make the place a giveaway. */
  private static final int SAME_START = 3;

  private static final int SAME_LETTERS = 5;

  public OutlineEntry {
    accepted = List.copyOf(accepted);
    confusions = List.copyOf(confusions);
  }

  /** Whether the typed text names this place, small typos forgiven. */
  public boolean isNamedBy(String typed) {
    String answer = PictureAnswerText.normalized(typed);
    if (answer.isEmpty()) {
      return false;
    }
    List<String> names = accepted.stream().map(PictureAnswerText::normalized).toList();
    if (names.contains(answer)) {
      return true;
    }
    // Iceland is no typo of Ireland, although only one letter lies between "Island" and "Irland".
    if (confusions.stream().map(PictureAnswerText::normalized).anyMatch(answer::equals)) {
      return false;
    }
    return names.stream().anyMatch(name -> Typos.isAsGoodAs(answer, name));
  }

  /** Whether the name of the place would give the answer away, such as Algiers for Algeria. */
  public boolean placeGivesItAway() {
    String town = PictureAnswerText.normalized(place);
    return accepted.stream()
        .map(PictureAnswerText::normalized)
        .anyMatch(known ->
            known.equals(town)
                || known.length() >= SAME_START && town.contains(known)
                || known.regionMatches(0, town, 0, SAME_START)
                || shareLetters(known, town));
  }

  public String firstLetter() {
    return name.substring(0, 1);
  }

  private static boolean shareLetters(String one, String other) {
    return IntStream.rangeClosed(0, one.length() - SAME_LETTERS)
        .anyMatch(from -> other.contains(one.substring(from, from + SAME_LETTERS)));
  }
}
