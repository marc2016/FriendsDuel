package de.friendsduel.round.quizcake;

import java.util.List;

public record QuizCakeChoices(List<QuizCakeTopicChoice> topics) {

  public record QuizCakeTopicChoice(String id, String name, int questions) {}
}
