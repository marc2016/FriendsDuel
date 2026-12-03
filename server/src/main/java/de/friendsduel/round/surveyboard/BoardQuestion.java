package de.friendsduel.round.surveyboard;

import de.friendsduel.catalog.CatalogAnswer;
import de.friendsduel.catalog.CatalogQuestion;
import java.util.Comparator;
import java.util.List;
import org.jspecify.annotations.Nullable;

record BoardQuestion(String id, String question, List<CatalogAnswer> answers) {

  static BoardQuestion of(CatalogQuestion question, @Nullable Integer boardSize) {
    return new BoardQuestion(
        question.id(),
        question.question(),
        question.answers().stream()
            .sorted(Comparator.comparingInt(CatalogAnswer::points).reversed())
            .limit(boardSize == null ? question.answers().size() : boardSize)
            .toList());
  }

  int potOf(List<Integer> revealed) {
    return revealed.stream().mapToInt(position -> answers.get(position - 1).points()).sum();
  }
}
