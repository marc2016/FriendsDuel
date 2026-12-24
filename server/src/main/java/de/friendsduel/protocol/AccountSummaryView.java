package de.friendsduel.protocol;

public record AccountSummaryView(
    String username,
    String nickname,
    long registeredAt,
    int evenings,
    boolean superAdmin,
    boolean blocked) {}
