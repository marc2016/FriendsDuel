package de.friendsduel.protocol;

public record GameUsageView(String id, String name, int finished, int skipped, int abandoned) {}
