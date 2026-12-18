package de.friendsduel.whoami;

import de.friendsduel.round.whoami.GuessText;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

public final class WhoAmITermRules {

  private static final Set<String> CATEGORIES = Set.of("Person", "Figur", "Tier", "Gegenstand");
  private static final Set<String> DIFFICULTIES = Set.of("leicht", "mittel", "schwer");
  private static final int MAX_FORM_LENGTH = 60;

  private WhoAmITermRules() {}

  public static List<String> violationsOf(WhoAmITerm term) {
    List<String> violations = new ArrayList<>();
    if (term.id().isBlank()) {
      violations.add("Die Kennung fehlt.");
    }
    if (term.term().isBlank()) {
      violations.add("Der Begriff fehlt.");
    }
    if (!CATEGORIES.contains(term.category())) {
      violations.add(
          "Die Kategorie „%s“ gibt es nicht, erlaubt sind Person, Figur, Tier und Gegenstand."
              .formatted(term.category()));
    }
    if (!DIFFICULTIES.contains(term.difficulty())) {
      violations.add(
          "Die Schwierigkeit „%s“ gibt es nicht, erlaubt sind leicht, mittel und schwer."
              .formatted(term.difficulty()));
    }
    violations.addAll(formViolationsOf(term));
    return violations;
  }

  private static List<String> formViolationsOf(WhoAmITerm term) {
    List<String> violations = new ArrayList<>();
    if (!term.accepted().contains(term.term())) {
      violations.add(
          "Die gültigen Formen enthalten den Begriff „%s“ nicht.".formatted(term.term()));
    }
    if (term.accepted().stream().anyMatch(String::isBlank)) {
      violations.add("Eine Form ist leer.");
    }
    for (String form : term.accepted()) {
      if (form.length() > MAX_FORM_LENGTH) {
        violations.add("Die Form „%s“ ist länger als %d Zeichen.".formatted(form, MAX_FORM_LENGTH));
      }
    }
    Map<String, String> formByNormalized = new HashMap<>();
    for (String form : term.accepted()) {
      String earlier = formByNormalized.putIfAbsent(GuessText.normalized(form), form);
      if (earlier != null) {
        violations.add("Die Form „%s“ gleicht der Form „%s“.".formatted(form, earlier));
      }
    }
    return violations;
  }
}
