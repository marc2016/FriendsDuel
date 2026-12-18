package de.friendsduel.round;

/**
 * How a game introduces itself: a short German description of what it is and how you win it, who
 * plays at the same time and roughly how many minutes an entry takes with default settings.
 */
public record RoundTypePresentation(String description, Lineup lineup, int minutes) {

  public static final int SHORTEST_DESCRIPTION = 40;
  public static final int LONGEST_DESCRIPTION = 200;
  public static final int LONGEST_MINUTES = 60;

  public RoundTypePresentation {
    if (description == null || description.isBlank()) {
      throw new IllegalArgumentException("Die Kurzbeschreibung fehlt.");
    }
    description = description.strip();
    String trimmed = description;
    if (trimmed.length() < SHORTEST_DESCRIPTION || trimmed.length() > LONGEST_DESCRIPTION) {
      throw new IllegalArgumentException(
          "Die Kurzbeschreibung hat "
              + trimmed.length()
              + " Zeichen, erlaubt sind "
              + SHORTEST_DESCRIPTION
              + " bis "
              + LONGEST_DESCRIPTION
              + ".");
    }
    if (lineup == null) {
      throw new IllegalArgumentException("Die Besetzung fehlt.");
    }
    if (minutes < 1 || minutes > LONGEST_MINUTES) {
      throw new IllegalArgumentException(
          "Die Dauer ist " + minutes + " Minuten, erlaubt sind 1 bis " + LONGEST_MINUTES + ".");
    }
  }
}
