package de.friendsduel.protocol;

/** The entry as it was when it was reported; {@code id} is the one of its row in the catalog. */
public record ReportedEntryView(String id, String text) {}
