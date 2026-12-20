package de.friendsduel.round;

import java.util.List;

/**
 * How a game introduces itself: a short German description of what it is and how you win it, three
 * short steps "So geht's" that explain how it is played, who plays at the same time and roughly how
 * many minutes an entry takes with default settings.
 */
public record RoundTypePresentation(
    String description, List<String> steps, Lineup lineup, int minutes) {

  public static final int SHORTEST_DESCRIPTION = 40;
  public static final int LONGEST_DESCRIPTION = 200;
  public static final int LONGEST_MINUTES = 60;
  public static final int STEPS = 3;
  public static final int LONGEST_STEP = 80;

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
    checkSteps(steps);
    if (lineup == null) {
      throw new IllegalArgumentException("Die Besetzung fehlt.");
    }
    if (minutes < 1 || minutes > LONGEST_MINUTES) {
      throw new IllegalArgumentException(
          "Die Dauer ist " + minutes + " Minuten, erlaubt sind 1 bis " + LONGEST_MINUTES + ".");
    }
  }

  private static void checkSteps(List<String> steps) {
    if (steps == null) {
      throw new IllegalArgumentException("Die Schritte „So geht's“ fehlen.");
    }
    if (steps.size() != STEPS) {
      throw new IllegalArgumentException(
          "Es sind " + steps.size() + " Schritte „So geht's“, erlaubt sind genau " + STEPS + ".");
    }
    for (int number = 1; number <= STEPS; number++) {
      String step = steps.get(number - 1);
      if (step.isBlank()) {
        throw new IllegalArgumentException("Schritt " + number + " „So geht's“ fehlt.");
      }
      if (step.length() > LONGEST_STEP) {
        throw new IllegalArgumentException(
            "Schritt "
                + number
                + " „So geht's“ hat "
                + step.length()
                + " Zeichen, erlaubt sind höchstens "
                + LONGEST_STEP
                + ".");
      }
    }
  }
}
