package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogCategory;
import de.friendsduel.catalog.CatalogQuestion;
import de.friendsduel.catalog.QuestionCatalog;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;

final class PlannedCatalog implements QuestionCatalog {

  private List<CatalogQuestion> offered = List.of();
  Optional<String> pickedCategory = Optional.empty();
  int pickedCount;
  final List<String> markedAsAsked = new ArrayList<>();

  void offers(CatalogQuestion... questions) {
    offered = List.of(questions);
  }

  @Override
  public List<CatalogCategory> categories() {
    return List.of();
  }

  @Override
  public List<CatalogQuestion> pick(Optional<String> category, int count, Set<String> excluded) {
    pickedCategory = category;
    pickedCount = count;
    return offered.stream().limit(count).toList();
  }

  @Override
  public void markAsked(String questionId) {
    markedAsAsked.add(questionId);
  }
}
