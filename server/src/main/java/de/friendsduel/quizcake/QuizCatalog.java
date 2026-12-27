package de.friendsduel.quizcake;

import java.util.List;
import java.util.Optional;
import java.util.Set;

public interface QuizCatalog {

  /** All topics in their fixed order, also those without a selectable question. */
  List<QuizTopic> topics();

  /**
   * A question of the topic that was not asked for the longest time, of the difficulty if there is
   * one left. The excluded ones come only if the topic has no other.
   */
  Optional<QuizQuestion> pick(String topic, Optional<String> difficulty, Set<String> excluded);

  void markAsked(String questionId);
}
