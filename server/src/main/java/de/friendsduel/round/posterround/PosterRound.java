package de.friendsduel.round.posterround;

import static java.util.function.Predicate.not;

import com.fasterxml.jackson.annotation.JsonSubTypes;
import com.fasterxml.jackson.annotation.JsonTypeInfo;
import com.fasterxml.jackson.annotation.JsonTypeName;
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
  @JsonSubTypes.Type(PosterRound.Unavailable.class),
  @JsonSubTypes.Type(PosterRound.Playing.class),
  @JsonSubTypes.Type(PosterRound.Over.class)
})
sealed interface PosterRound {

  @JsonTypeName("unavailable")
  record Unavailable(TimeLimit timeLimit) implements PosterRound {}

  @JsonTypeName("playing")
  record Playing(
      PosterRoundSettings settings,
      Map<Team, List<Nickname>> teams,
      List<Poster> posters,
      int current,
      Phase phase,
      Map<Team, Integer> scores)
      implements PosterRound {

    Poster poster() {
      return posters.get(current);
    }

    boolean isLastPoster() {
      return current == posters.size() - 1;
    }

    Playing in(Phase next) {
      return new Playing(settings, teams, posters, current, next, scores);
    }

    Playing next(Instant at) {
      return new Playing(
          settings, teams, posters, current + 1, Revealing.beginningAt(at, settings), scores);
    }

    Playing scoring(Team team, int points) {
      var scored = new EnumMap<Team, Integer>(Team.class);
      scored.putAll(scores);
      scored.merge(team, points, Integer::sum);
      return new Playing(settings, teams, posters, current, phase, Map.copyOf(scored));
    }

    Playing without(Nickname player) {
      var remaining = new EnumMap<Team, List<Nickname>>(Team.class);
      teams.forEach((team, players) ->
          remaining.put(team, players.stream().filter(not(player::equals)).toList()));
      return new Playing(settings, Map.copyOf(remaining), posters, current, phase, scores);
    }

    Optional<Team> teamOf(Nickname player) {
      return teams.entrySet().stream()
          .filter(team -> team.getValue().contains(player))
          .map(Map.Entry::getKey)
          .findFirst();
    }
  }

  record Poster(
      int tmdbId,
      String title,
      String originalTitle,
      String posterPath,
      List<String> helpTitles,
      long tileSeed,
      List<String> alsoAccepted) {

    public Poster {
      // A round saved before there were posters of our own has none.
      alsoAccepted = alsoAccepted == null ? List.of() : alsoAccepted;
    }

    boolean isCalled(String typed) {
      return TitleMatcher.matchesAny(
          typed, Stream.concat(Stream.of(title, originalTitle), alsoAccepted.stream()).toList());
    }
  }

  @JsonTypeInfo(use = JsonTypeInfo.Id.NAME, property = "phase")
  @JsonSubTypes({
    @JsonSubTypes.Type(Revealing.class),
    @JsonSubTypes.Type(Answering.class),
    @JsonSubTypes.Type(Resolved.class)
  })
  sealed interface Phase {}

  @JsonTypeName("revealing")
  record Revealing(Instant revealStartedAt, int stage, boolean helpShown, Guesses guesses)
      implements Phase {

    static Revealing beginningAt(Instant at, PosterRoundSettings settings) {
      return new Revealing(at, 0, false, Guesses.NONE).at(at, settings);
    }

    Revealing at(Instant moment, PosterRoundSettings settings) {
      Duration revealed = Duration.between(revealStartedAt, moment);
      return new Revealing(
          revealStartedAt,
          Reveal.stageAfter(settings.reveal(), revealed, settings.secondsUntilSharp()),
          helpShown || helpAt(settings).filter(not(moment::isBefore)).isPresent(),
          guesses);
    }

    Optional<Instant> helpAt(PosterRoundSettings settings) {
      return settings.help() && !helpShown
          ? Optional.of(revealStartedAt.plusSeconds(settings.helpAfterSeconds()))
          : Optional.empty();
    }
  }

  @JsonTypeName("answering")
  record Answering(
      Nickname answerer,
      Team team,
      Instant revealStartedAt,
      int stage,
      boolean helpShown,
      TimeLimit timeLimit,
      Guesses guesses)
      implements Phase {

    Revealing revealingOnAt(Instant at, Guesses after) {
      return new Revealing(
          revealStartedAt.plus(Duration.between(timeLimit.start(), at)), stage, helpShown, after);
    }
  }

  record Guesses(List<Nickname> lockedOut, List<WrongTitle> wrongTitles) {

    static final Guesses NONE = new Guesses(List.of(), List.of());

    Guesses wrong(Nickname player, String text) {
      return new Guesses(with(lockedOut, player), with(wrongTitles, new WrongTitle(player, text)));
    }

    Guesses lockingOut(Nickname player) {
      return new Guesses(with(lockedOut, player), wrongTitles);
    }

    private static <T> List<T> with(List<T> list, T added) {
      return Stream.concat(list.stream(), Stream.of(added)).toList();
    }
  }

  record WrongTitle(Nickname player, String text) {}

  @JsonTypeName("resolved")
  record Resolved(TimeLimit timeLimit, @Nullable Solved solved) implements Phase {}

  record Solved(Nickname player, Team team, int points) {}

  @JsonTypeName("over")
  record Over(Map<Team, Integer> points, boolean withoutPosters, @Nullable Poster last)
      implements PosterRound {

    Over(Map<Team, Integer> points, boolean withoutPosters) {
      this(points, withoutPosters, null);
    }
  }
}
