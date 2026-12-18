package de.friendsduel.whoami;

import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public record WhoAmITerm(
    String id,
    String pack,
    String term,
    String category,
    String difficulty,
    List<String> accepted,
    Map<String, Object> traits) {

  public WhoAmITerm {
    accepted = List.copyOf(accepted);
    // Traits may hold JSON nulls ("unknown"), which Map.copyOf refuses.
    traits = Collections.unmodifiableMap(new LinkedHashMap<>(traits));
  }
}
