package de.friendsduel.quizcake;

import java.util.List;

/**
 * A question with one right and three wrong answers.
 *
 * @param topic the id of its topic
 * @param difficulty leicht, mittel or schwer
 */
public record QuizQuestion(
    String id,
    String topic,
    String question,
    String answer,
    List<String> wrong,
    String difficulty) {}
