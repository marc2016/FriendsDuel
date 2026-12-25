package de.friendsduel.protocol;

import java.util.List;
import java.util.Map;

public record ContentEntryView(
    String game,
    String entry,
    String pack,
    boolean enabled,
    String version,
    Map<String, Object> content,
    List<String> problems) {}
