package de.friendsduel.room;

import java.util.Arrays;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

public enum Team {
  RED("Rot"),
  BLUE("Blau");

  private final String displayName;

  Team(String displayName) {
    this.displayName = displayName;
  }

  public String displayName() {
    return displayName;
  }

  public static <T> Map<Team, T> perTeam(Function<Team, T> valueOfTeam) {
    return Arrays.stream(values())
        .collect(Collectors.toUnmodifiableMap(Function.identity(), valueOfTeam));
  }
}
