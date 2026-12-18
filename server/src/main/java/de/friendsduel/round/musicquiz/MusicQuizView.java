package de.friendsduel.round.musicquiz;

import de.friendsduel.room.Team;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What every participant sees of a music quiz round. Before a song is revealed it holds nothing of
 * the song but the sealed address of the current snippet.
 */
public record MusicQuizView(
    MusicQuizPhase phase,
    String roundId,
    int songNumber,
    int songCount,
    int stage,
    int points,
    boolean firstSong,
    @Nullable String snippetUrl,
    int snippetSeconds,
    @Nullable String answering,
    @Nullable Team answeringTeam,
    List<String> lockedOut,
    List<MusicQuizWrongAnswer> wrongAnswers,
    Map<Team, Integer> roundPoints,
    MusicQuizAnswers answers,
    MusicQuizSound sound,
    @Nullable String notice,
    @Nullable MusicQuizReveal reveal) {

  /** A wrong answer; {@code text} is null when the time to answer ran out. */
  public record MusicQuizWrongAnswer(
      String player, Team team, @Nullable String text, int stage, int points) {}

  public record MusicQuizReveal(
      String title,
      String artist,
      int year,
      String coverUrl,
      String previewUrl,
      String deezerLink,
      List<String> confusions,
      @Nullable String winner,
      @Nullable Team winnerTeam,
      int points,
      @Nullable Integer accepted) {}
}
