package de.friendsduel.round.wordround;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.Viewer;
import de.friendsduel.round.wordround.WordPhase.Checking;
import de.friendsduel.round.wordround.WordPhase.Over;
import de.friendsduel.round.wordround.WordPhase.Revealed;
import de.friendsduel.round.wordround.WordPhase.Showing;
import de.friendsduel.round.wordround.WordPhase.Writing;
import de.friendsduel.words.WordCategory;
import de.friendsduel.words.WordEntry;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.stream.IntStream;
import org.jspecify.annotations.Nullable;

public record WordRoundView(
    int turnNumber,
    int turnCount,
    String phase,
    @Nullable String letter,
    List<String> categories,
    List<WordRoundPlayer> players,
    List<String> ownSheet,
    @Nullable String stoppedBy,
    List<WordRoundRow> table,
    Map<Team, Integer> turnPoints,
    Map<Team, Integer> roundPoints,
    List<WordRoundVote> ownVotes,
    List<String> done) {

  public record WordRoundPlayer(String nickname, Team team, int filled, int points) {}

  public record WordRoundVote(int cell, boolean valid) {}

  public record WordRoundRow(String category, List<WordRoundCell> cells, List<String> likely) {}

  public record WordRoundCell(
      int number,
      String nickname,
      Team team,
      String text,
      int group,
      CheckStatus status,
      int valid,
      int invalid,
      int points,
      boolean own) {}

  private static final int LIKELY_SHOWN = 3;

  static WordRoundView of(WordRound round, Viewer viewer) {
    boolean withoutLetters = round.letters().isEmpty();
    return new WordRoundView(
        withoutLetters ? 0 : round.turn() + 1,
        round.letters().size(),
        phaseOf(round),
        withoutLetters ? null : round.letter(),
        round.categories().stream().map(WordCategory::name).toList(),
        playersOf(round),
        ownSheetOf(round, viewer),
        round.phase() instanceof Writing writing && writing.stoppedBy() != null
            ? writing.stoppedBy().value()
            : null,
        tableOf(round, viewer),
        turnPointsOf(round),
        round.roundPoints(),
        ownVotesOf(round, viewer),
        doneOf(round));
  }

  private static List<WordRoundVote> ownVotesOf(WordRound round, Viewer viewer) {
    if (!(viewer instanceof Viewer.Player player && round.phase() instanceof Revealed revealed)) {
      return List.of();
    }
    return revealed.challenges().stream()
        .flatMap(challenge ->
            challenge.votes().stream()
                .filter(vote -> vote.voter().equals(player.nickname()))
                .map(vote -> new WordRoundVote(challenge.cell(), vote.valid())))
        .toList();
  }

  private static List<String> doneOf(WordRound round) {
    return round.phase() instanceof Checking checking
        ? round.participants().stream()
            .filter(checking.done()::contains)
            .map(Nickname::value)
            .toList()
        : List.of();
  }

  private static String phaseOf(WordRound round) {
    return switch (round.phase()) {
      case Writing writing -> "writing";
      case Checking checking -> "checking";
      case Showing showing -> "showing";
      case Over over -> "over";
    };
  }

  private static List<Cell> cellsOf(WordRound round) {
    return round.phase() instanceof Revealed revealed ? revealed.cells() : List.of();
  }

  private static Map<Team, Integer> turnPointsOf(WordRound round) {
    return switch (round.phase()) {
      case Checking checking ->
          WordScoring.teamPoints(checking.cells(), round.participatingTeams());
      case Showing showing -> showing.turnPoints();
      case Writing writing -> Map.of();
      case Over over -> Map.of();
    };
  }

  private static List<WordRoundRow> tableOf(WordRound round, Viewer viewer) {
    if (!(round.phase() instanceof Revealed revealed)) {
      return List.of();
    }
    return IntStream.range(0, round.categories().size())
        .mapToObj(category -> rowOf(round, viewer, category, revealed))
        .toList();
  }

  private static WordRoundRow rowOf(
      WordRound round, Viewer viewer, int category, Revealed revealed) {
    List<Cell> inRow =
        revealed.cells().stream().filter(cell -> cell.category() == category).toList();
    List<String> groups = inRow.stream().map(Cell::group).distinct().toList();
    return new WordRoundRow(
        round.categories().get(category).name(),
        inRow.stream()
            .map(cell -> cellOf(round, viewer, revealed, cell, groups.indexOf(cell.group()) + 1))
            .toList(),
        round.listedFor(category).stream()
            .filter(entry -> entry.likely() && !groups.contains(entry.id()))
            .limit(LIKELY_SHOWN)
            .map(WordEntry::text)
            .toList());
  }

  private static WordRoundCell cellOf(
      WordRound round, Viewer viewer, Revealed revealed, Cell cell, int group) {
    Optional<Challenge> challenge = revealed.challengeOf(cell.number());
    return new WordRoundCell(
        cell.number(),
        cell.player().value(),
        round.teamOf(cell.player()),
        cell.text(),
        group,
        cell.status(),
        challenge.map(votes -> votes.countOf(true)).orElse(0),
        challenge.map(votes -> votes.countOf(false)).orElse(0),
        cell.points(),
        viewer instanceof Viewer.Player player && player.nickname().equals(cell.player()));
  }

  private static List<String> ownSheetOf(WordRound round, Viewer viewer) {
    if (!(viewer instanceof Viewer.Player player)) {
      return List.of();
    }
    return IntStream.range(0, round.categories().size())
        .mapToObj(
            category -> round.fieldOf(player.nickname(), category).map(Written::text).orElse(""))
        .toList();
  }

  private static List<WordRoundPlayer> playersOf(WordRound round) {
    return Arrays.stream(Team.values())
        .flatMap(team ->
            round.participatingTeams().getOrDefault(team, List.of()).stream()
                .map(player ->
                    new WordRoundPlayer(
                        player.value(),
                        team,
                        round.filledBy(player),
                        WordScoring.pointsOf(player, cellsOf(round)))))
        .toList();
  }
}
