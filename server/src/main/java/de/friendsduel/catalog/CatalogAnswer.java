package de.friendsduel.catalog;

import java.util.List;

public record CatalogAnswer(String id, String text, int points, List<String> synonyms) {

  public CatalogAnswer {
    synonyms = List.copyOf(synonyms);
  }
}
