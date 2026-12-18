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
    Map<Team, Integer> roundPoints) {

  WordRound in(WordPhase next) {
    return new WordRound(settings, teams, categories, letters, turn, next, written, roundPoints);
  }

  WordRound scoring(Map<Team, Integer> turnPoints) {
    Map<Team, Integer> sum = new EnumMap<>(roundPoints);
    turnPoints.forEach((team, points) -> sum.merge(team, points, Integer::sum));
    return new WordRound(
        settings, teams, categories, letters, turn, phase, written, Map.copyOf(sum));
  }

  WordRound next(WordPhase writing) {
    return new WordRound(
        settings, teams, categories, letters, turn + 1, writing, List.of(), roundPoints);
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
        roundPoints);
  }

  Optional<Written> fieldOf(Nickname player, int category) {
    return written.stream()
        .filter(field -> field.player().equals(player) && field.category() == category)
        .findFirst();
  }

  List<Nickname> participants() {
    return Arrays.stream(Team.values())
        .flatMap(team -> teams.getOrDefault(team, List.of()).stream())
        .toList();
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
    return teams.values().stream().anyMatch(players -> players.contains(player));
  }

  int filledBy(Nickname player) {
    return (int) written.stream().filter(field -> field.player().equals(player)).count();
  }
}
