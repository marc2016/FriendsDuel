package de.friendsduel.catalog;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface QuestionCatalog {

  List<CatalogCategory> categories();

  List<CatalogQuestion> pick(Optional<String> category, int count, Set<String> excluded);

  void markAsked(String questionId);
}
