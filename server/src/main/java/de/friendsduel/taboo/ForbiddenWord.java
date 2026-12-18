package de.friendsduel.taboo;

import java.util.List;

/** A word the explainer must not use, with the forms that count as the same word. */
public record ForbiddenWord(String word, List<String> forms) {

  public ForbiddenWord {
    forms = List.copyOf(forms);
  }
}
