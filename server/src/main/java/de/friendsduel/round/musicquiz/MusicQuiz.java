package de.friendsduel.round.musicquiz;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "state")
@JsonSubTypes({
  @JsonSubTypes.Type(MusicQuiz.Unavailable.class),
  @JsonSubTypes.Type(MusicQuiz.Running.class),
  @JsonSubTypes.Type(MusicQuiz.Over.class)
})
sealed interface MusicQuiz {

  /** No song could be played; the round ends without points after the notice. */
  @JsonTypeName("unavailable")
  record Unavailable(MusicQuizSettings settings, long seed, TimeLimit timeLimit)
      implements MusicQuiz {}

  @JsonTypeName("running")
  record Running(
      MusicQuizSettings settings,
      long seed,
      Map<Team, List<Nickname>> teams,
      List<QuizSong> songs,
      int current,
      SongPhase phase,
      List<Nickname> removed,
      Map<Team, Integer> scores)
      implements MusicQuiz {

    QuizSong song() {
      return songs.get(current);
    }

    boolean isLastSong() {
      return current == songs.size() - 1;
    }

    Running in(SongPhase next) {
      return new Running(settings, seed, teams, songs, current, next, removed, scores);
    }

    Running nextSong(SongPhase first) {
      return new Running(settings, seed, teams, songs, current + 1, first, removed, scores);
    }

    Running scoring(Team team, int points) {
      var scored = new EnumMap<Team, Integer>(Team.class);
      scored.putAll(scores);
      scored.merge(team, points, Integer::sum);
      return new Running(settings, seed, teams, songs, current, phase, removed, Map.copyOf(scored));
    }

    Running without(Nickname player) {
      return removed.contains(player)
          ? this
          : new Running(
              settings,
              seed,
              teams,
              songs,
              current,
              phase,
              Stream.concat(removed.stream(), Stream.of(player)).toList(),
              scores);
    }

    Optional<Team> teamOf(Nickname player) {
      return teams.entrySet().stream()
          .filter(team -> team.getValue().contains(player))
          .map(Map.Entry::getKey)
          .findFirst();
    }

    boolean takesPart(Nickname player) {
      return teamOf(player).isPresent() && !removed.contains(player);
    }

    /** Whether anybody of the round may still buzz for the current song. */
    boolean anybodyFree(Guesses guesses) {
      return teams.values().stream()
          .flatMap(List::stream)
          .anyMatch(player -> !removed.contains(player) && !guesses.lockedOut().contains(player));
    }
  }

  @JsonTypeName("over")
  record Over(Map<Team, Integer> points, boolean withoutSongs, @Nullable QuizSong last)
      implements MusicQuiz {

    Over(Map<Team, Integer> points, boolean withoutSongs) {
      this(points, withoutSongs, null);
    }
  }

  @JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
  @JsonSubTypes({
    @JsonSubTypes.Type(Loading.class),
    @JsonSubTypes.Type(Listening.class),
    @JsonSubTypes.Type(Answering.class),
    @JsonSubTypes.Type(Revealing.class)
  })
  sealed interface SongPhase {}

  /** The lead-in, in which every device loads the snippet. {@code take} counts the snippets. */
  @JsonTypeName("loading")
  record Loading(int stage, int take, TimeLimit timeLimit, Guesses guesses) implements SongPhase {}

  /** The snippet plays, followed by the time to buzz after it. */
  @JsonTypeName("listening")
  record Listening(int stage, int take, TimeLimit timeLimit, Guesses guesses)
      implements SongPhase {}

  @JsonTypeName("answering")
  record Answering(
      int stage, int take, Nickname player, Team team, TimeLimit timeLimit, Guesses guesses)
      implements SongPhase {}

  @JsonTypeName("revealing")
  record Revealing(
      TimeLimit timeLimit, Guesses guesses, @Nullable Winner winner, @Nullable Integer accepted)
      implements SongPhase {}

  record Guesses(List<Nickname> lockedOut, List<WrongAnswer> wrongAnswers) {

    static final Guesses NONE = new Guesses(List.of(), List.of());

    Guesses wrong(WrongAnswer answer) {
      return new Guesses(
          Stream.concat(lockedOut.stream(), Stream.of(answer.player())).toList(),
          Stream.concat(wrongAnswers.stream(), Stream.of(answer)).toList());
    }
  }

  /** A wrong answer, or with no text an answer time that ran out, and the stage of its buzz. */
  record WrongAnswer(Nickname player, Team team, @Nullable String text, int stage) {}

  record Winner(Nickname player, Team team, int points) {}
}
