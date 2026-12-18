package de.friendsduel.estimation;

public record EstimationQuestion(
    String id,
    String pack,
    String question,
    long answer,
    String unit,
    String source,
    String asOf,
    String difficulty) {}
