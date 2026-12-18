package de.friendsduel.round.wordround;

import static java.util.function.Predicate.not;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordCategory.Letter;
import de.friendsduel.words.WordEntry;
import java.util.Arrays;
import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.Set;
import java.util.stream.Collectors;
import java.util.stream.Stream;

record WordRound(
    WordRoundSettings settings,
    Map<Team, List<Nickname>> teams,
    List<WordCategory> categories,
    List<String> letters,
    int turn,
    WordPhase phase,
    List<Written> written,
    Set<Nickname> removed,
    Map<Team, Integer> roundPoints) {

  WordRound in(WordPhase next) {
    return new WordRound(
        settings, teams, categories, letters, turn, next, written, removed, roundPoints);
  }

  WordRound scoring(Map<Team, Integer> turnPoints) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    turnPoints.forEach((team, points) -> sum.merge(team, points, Integer::sum));
    return new WordRound(
        settings, teams, categories, letters, turn, phase, written, removed, Map.copyOf(sum));
  }

  WordRound next(WordPhase writing) {
    return new WordRound(
        settings, teams, categories, letters, turn + 1, writing, List.of(), removed, roundPoints);
  }

  boolean isLastTurn() {
    return turn == letters.size() - 1;
  }

  String letter() {
    return letters.get(turn);
  }

  WordRound with(Written field) {
    return new WordRound(
        settings,
        teams,
        categories,
        letters,
        turn,
        phase,
        Stream.concat(written.stream().filter(not(field::isSameFieldAs)), Stream.of(field))
            .toList(),
        removed,
        roundPoints);
  }

  WordRound without(Nickname player) {
    return new WordRound(
        settings,
        teams,
        categories,
        letters,
        turn,
        phase,
        written.stream().filter(field -> !field.player().equals(player)).toList(),
        Stream.concat(removed.stream(), Stream.of(player)).collect(Collectors.toUnmodifiableSet()),
        roundPoints);
  }

  Optional<Written> fieldOf(Nickname player, int category) {
    return written.stream()
        .filter(field -> field.player().equals(player) && field.category() == category)
        .findFirst();
  }

  List<Nickname> participants() {
    return Arrays.stream(Team.values())
        .flatMap(team -> participatingTeams().getOrDefault(team, List.of()).stream())
        .toList();
  }

  Map<Team, List<Nickname>> participatingTeams() {
    Map<Team, List<Nickname>> participating = new EnumMap<>(Team.class);
    teams.forEach((team, players) ->
        participating.put(team, players.stream().filter(not(removed::contains)).toList()));
    return Map.copyOf(participating);
  }

  Set<Nickname> votersOn(Cell cell) {
    return participants().stream()
        .filter(not(cell.player()::equals))
        .collect(Collectors.toUnmodifiableSet());
  }

  Team teamOf(Nickname player) {
    return teams.entrySet().stream()
        .filter(team -> team.getValue().contains(player))
        .map(Map.Entry::getKey)
        .findFirst()
        .orElseThrow();
  }

  List<WordEntry> listedFor(int category) {
    return categories.get(category).letters().stream()
        .filter(listed -> listed.letter().equals(letter()))
        .findFirst()
        .map(Letter::entries)
        .orElse(List.of());
  }

  boolean participates(Nickname player) {
    return participants().contains(player);
  }

  int filledBy(Nickname player) {
    return (int) written.stream().filter(field -> field.player().equals(player)).count();
  }
}
