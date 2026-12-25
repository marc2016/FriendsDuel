package de.friendsduel.protocol;

import java.util.List;

/** What is wrong with an entry that was to be saved. */
public record ContentNotSaved(List<String> problems) implements ServerMessage {}
