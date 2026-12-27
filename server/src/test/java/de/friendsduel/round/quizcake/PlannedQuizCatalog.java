package de.friendsduel.round.quizcake;

import de.friendsduel.quizcake.QuizCatalog;
import de.friendsduel.quizcake.QuizQuestion;
import de.friendsduel.quizcake.QuizTopic;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.stream.IntStream;

/** Topics t0, t1 and so on; each question is new and its right answer is "richtig". */
final class PlannedQuizCatalog implements QuizCatalog {

  static final String RIGHT = "richtig";

  private final int topics;
  private final List<String> asked = new ArrayList<>();
  private boolean empty;

  PlannedQuizCatalog(int topics) {
    this.topics = topics;
  }

  List<String> asked() {
    return asked;
  }

  void switchOff() {
    empty = true;
  }

  @Override
  public List<QuizTopic> topics() {
    return IntStream.range(0, topics)
        .mapToObj(topic -> new QuizTopic("t" + topic, "Thema " + topic, 50))
        .toList();
  }

  @Override
  public Optional<QuizQuestion> pick(
      String topic, Optional<String> difficulty, Set<String> excluded) {
    return empty
        ? Optional.empty()
        : Optional.of(
            new QuizQuestion(
                "%s-%d".formatted(topic, excluded.size()),
                topic,
                "Frage zu " + topic,
                RIGHT,
                List.of("falsch 1", "falsch 2", "falsch 3"),
                difficulty.orElse("mittel")));
  }

  @Override
  public void markAsked(String questionId) {
    asked.add(questionId);
  }
}
