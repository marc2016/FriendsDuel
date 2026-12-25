package de.friendsduel.round.picturezoom;

import static java.util.function.Predicate.not;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
import de.friendsduel.picture.PictureEntry;
import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.TimeLimit;
import java.time.Duration;
import java.time.Instant;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.Stream;
import org.jspecify.annotations.Nullable;

@JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "state")
@JsonSubTypes({
  @JsonSubTypes.Type(PictureZoom.Unavailable.class),
  @JsonSubTypes.Type(PictureZoom.Playing.class),
  @JsonSubTypes.Type(PictureZoom.Over.class)
})
sealed interface PictureZoom {

  @JsonTypeName("unavailable")
  record Unavailable(TimeLimit timeLimit) implements PictureZoom {}

  /** The round with all its pictures, which only the server ever holds whole. */
  @JsonTypeName("playing")
  record Playing(
      PictureZoomSettings settings,
      Map<Team, List<Nickname>> teams,
      List<PictureEntry> pictures,
      int current,
      List<Integer> skipped,
      Phase phase,
      Map<Team, Integer> scores)
      implements PictureZoom {

    PictureEntry picture() {
      return pictures.get(current);
    }

    int pictureNumber() {
      return current + 1 - (int) skipped.stream().filter(index -> index < current).count();
    }

    int pictureCount() {
      return pictures.size() - skipped.size();
    }

    Playing in(Phase next) {
      return new Playing(settings, teams, pictures, current, skipped, next, scores);
    }

    Playing at(int picture, List<Integer> skippedNow, Phase next) {
      return new Playing(settings, teams, pictures, picture, skippedNow, next, scores);
    }

    Playing scoring(Team team, int points) {
      var scored = new EnumMap<Team, Integer>(Team.class);
      scored.putAll(scores);
      scored.merge(team, points, Integer::sum);
      return new Playing(settings, teams, pictures, current, skipped, phase, Map.copyOf(scored));
    }

    Playing without(Nickname player) {
      var remaining = new EnumMap<Team, List<Nickname>>(Team.class);
      teams.forEach((team, players) ->
          remaining.put(team, players.stream().filter(not(player::equals)).toList()));
      return new Playing(
          settings, Map.copyOf(remaining), pictures, current, skipped, phase, scores);
    }

    Optional<Team> teamOf(Nickname player) {
      return teams.entrySet().stream()
          .filter(team -> team.getValue().contains(player))
          .map(Map.Entry::getKey)
          .findFirst();
    }

    boolean allLockedOut(Guesses guesses) {
      return teams.values().stream().flatMap(List::stream).allMatch(guesses.lockedOut()::contains);
    }
  }

  @JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
  @JsonSubTypes({
    @JsonSubTypes.Type(Countdown.class),
    @JsonSubTypes.Type(Showing.class),
    @JsonSubTypes.Type(Answering.class),
    @JsonSubTypes.Type(Resolving.class)
  })
  sealed interface Phase {}

  /** Everyone sees stage 0 and loads stage 1; nobody may buzz yet. */
  @JsonTypeName("countdown")
  record Countdown(TimeLimit timeLimit) implements Phase {}

  /**
   * The picture zooms out from {@code zoomStartedAt}; from stage 20 on it is whole and in overtime.
   * Time spent answering moves the start on, so the zoom goes on where it stood.
   */
  @JsonTypeName("showing")
  record Showing(Instant zoomStartedAt, int stage, Guesses guesses) implements Phase {

    Showing at(Instant moment, int secondsToFull) {
      return new Showing(
          zoomStartedAt,
          ZoomStages.stageAfter(Duration.between(zoomStartedAt, moment), secondsToFull),
          guesses);
    }

    boolean isOvertime() {
      return stage >= ZoomStages.WHOLE;
    }
  }

  @JsonTypeName("answering")
  record Answering(
      Nickname answerer,
      Team team,
      Instant zoomStartedAt,
      int stage,
      TimeLimit timeLimit,
      Guesses guesses)
      implements Phase {

    Showing showingOnAt(Instant at, Guesses after) {
      return new Showing(zoomStartedAt.plus(Duration.between(timeLimit.start(), at)), stage, after);
    }
  }

  record Guesses(List<Nickname> lockedOut, List<WrongAnswer> wrongAnswers) {

    static final Guesses NONE = new Guesses(List.of(), List.of());

    Guesses wrong(Nickname player, String text, boolean tooGeneral) {
      return new Guesses(
          with(lockedOut, player), with(wrongAnswers, new WrongAnswer(player, text, tooGeneral)));
    }

    Guesses lockingOut(Nickname player) {
      return new Guesses(with(lockedOut, player), wrongAnswers);
    }

    private static <T> List<T> with(List<T> list, T added) {
      return Stream.concat(list.stream(), Stream.of(added)).toList();
    }
  }

  record WrongAnswer(Nickname player, String text, boolean tooGeneral) {}

  @JsonTypeName("resolving")
  record Resolving(TimeLimit timeLimit, Guesses guesses, @Nullable Solved solved)
      implements Phase {}

  record Solved(Nickname player, Team team, int points) {}

  @JsonTypeName("over")
  record Over(Map<Team, Integer> points, boolean withoutPictures, @Nullable PictureEntry last)
      implements PictureZoom {

    Over(Map<Team, Integer> points, boolean withoutPictures) {
      this(points, withoutPictures, null);
    }
  }
}
