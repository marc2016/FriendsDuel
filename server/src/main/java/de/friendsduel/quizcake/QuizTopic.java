package de.friendsduel.quizcake;

/** A field of knowledge that can become a piece of the cake. */
public record QuizTopic(String id, String name, int selectableQuestions) {}
