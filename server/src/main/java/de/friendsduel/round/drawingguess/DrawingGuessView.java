package de.friendsduel.round.drawingguess;

import de.friendsduel.room.Team;
import java.util.List;
import org.jspecify.annotations.Nullable;

public record DrawingGuessView(
    int pictureNumber,
    int pictureCount,
    DrawingGuessPhase phase,
    @Nullable String drawer,
    @Nullable Team drawerTeam,
    @Nullable String term,
    boolean canSwap,
    boolean stealing,
    int stealAtRemainingSeconds,
    List<String> strokes,
    List<DrawingGuessEntry> guesses,
    List<String> ownNearGuesses,
    int redPoints,
    int bluePoints,
    @Nullable DrawingGuessResult result) {

  public enum DrawingGuessPhase {
    PREPARING,
    DRAWING,
    REVEALING,
    OVER
  }

  // A guess in the history; a near one has no text for anyone but its guesser.
  public record DrawingGuessEntry(String player, Team team, @Nullable String text, boolean near) {}

  public record DrawingGuessResult(@Nullable String guesser, @Nullable Team team, int points) {}
}
