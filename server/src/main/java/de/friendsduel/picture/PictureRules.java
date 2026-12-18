package de.friendsduel.picture;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.regex.Pattern;
import java.util.stream.Stream;

public final class PictureRules {

  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int MAX_ANSWER_LENGTH = 60;
  private static final Pattern PUBLIC_DOMAIN =
      Pattern.compile("^(public domain|gemeinfrei|pd)([ -].*)?$");
  private static final Pattern CC0 = Pattern.compile("^cc0( 1\\.0)?( universal)?$");
  private static final Pattern CC_BY =
      Pattern.compile("^cc[ -]by(-sa)?( \\d\\.\\d)?( [a-z]{2,3})?$");

  private PictureRules() {}

  public static List<String> violationsOf(PictureEntry entry) {
    List<String> violations = new ArrayList<>();
    if (entry.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (entry.pack().isBlank()) {
      violations.add("Das Paket fehlt.");
    }
    if (entry.answer().isBlank()) {
      violations.add("Die Lösung fehlt.");
    }
    if (!entry.accepted().contains(entry.answer())) {
      violations.add(
          "Die richtigen Antworten enthalten die Lösung „%s“ nicht.".formatted(entry.answer()));
    }
    for (String accepted : entry.accepted()) {
      if (PictureAnswerText.containsNormalized(entry.tooGeneral(), accepted)) {
        violations.add("„%s“ ist zugleich richtig und zu allgemein.".formatted(accepted));
      }
      if (PictureAnswerText.containsNormalized(entry.confusions(), accepted)) {
        violations.add("„%s“ ist zugleich richtig und eine Verwechslung.".formatted(accepted));
      }
    }
    Stream.of(entry.accepted(), entry.tooGeneral(), entry.confusions())
        .flatMap(List::stream)
        .filter(answer -> answer.isBlank() || answer.length() > MAX_ANSWER_LENGTH)
        .forEach(answer ->
            violations.add(
                "Die Antwort „%s“ ist leer oder länger als %d Zeichen."
                    .formatted(answer, MAX_ANSWER_LENGTH)));
    if (!DIFFICULTIES.contains(entry.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(entry.difficulty()));
    }
    if (entry.file().isBlank()) {
      violations.add("Die Bilddatei fehlt.");
    }
    if (!isShare(entry.focusX()) || !isShare(entry.focusY())) {
      violations.add("Die Bildmitte muss in beiden Richtungen zwischen 0 und 1 liegen.");
    }
    violations.addAll(licenceViolationsOf(entry));
    return violations;
  }

  public static boolean isAllowedLicence(String licence) {
    String name = licence.strip().toLowerCase(Locale.ROOT);
    return PUBLIC_DOMAIN.matcher(name).matches()
        || CC0.matcher(name).matches()
        || CC_BY.matcher(name).matches();
  }

  private static List<String> licenceViolationsOf(PictureEntry entry) {
    if (entry.licence().isBlank()) {
      return List.of("Die Lizenz fehlt.");
    }
    if (!isAllowedLicence(entry.licence())) {
      return List.of("Die Lizenz „%s“ ist nicht erlaubt.".formatted(entry.licence()));
    }
    boolean creativeCommons = entry.licence().strip().toLowerCase(Locale.ROOT).startsWith("cc ");
    if (creativeCommons && (entry.licenceUrl() == null || entry.licenceUrl().isBlank())) {
      return List.of("Zur Lizenz „%s“ fehlt der Verweis.".formatted(entry.licence()));
    }
    return List.of();
  }

  private static boolean isShare(double value) {
    return value >= 0 && value <= 1;
  }
}
