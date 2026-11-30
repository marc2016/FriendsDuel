package de.friendsduel.catalog;

import java.util.List;

public record CatalogQuestion(
    String id, String category, String question, List<CatalogAnswer> answers) {

  public CatalogQuestion {
    answers = List.copyOf(answers);
  }
}
