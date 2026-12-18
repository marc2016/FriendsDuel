package de.friendsduel.round.picturezoom;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What every device sees of the picture zoom. Before the resolution it holds no answer, no file
 * name and no author: only the stage and sealed addresses of this stage and the next.
 */
public record PictureZoomView(
    ZoomPhase phase,
    int pictureNumber,
    int pictureCount,
    int stage,
    double stageSeconds,
    @Nullable String imageUrl,
    @Nullable String nextImageUrl,
    @Nullable ZoomFrame zoomFrom,
    int pointsNow,
    @Nullable String answering,
    @Nullable Team answeringTeam,
    List<String> lockedOut,
    List<PictureZoomGuess> wrongAnswers,
    @Nullable PictureZoomSolution solution,
    Map<Team, Integer> scores) {

  /** Where this stage sits in the picture of the next stage, as shares of its width and height. */
  public record ZoomFrame(double left, double top, double size) {}

  public record PictureZoomGuess(String player, String text, boolean tooGeneral) {}

  public record PictureZoomSolution(
      String answer,
      @Nullable String solvedBy,
      @Nullable Team team,
      int points,
      @Nullable String author,
      String licence,
      @Nullable String licenceUrl,
      String filePage) {}
}
