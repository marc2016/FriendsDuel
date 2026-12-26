package de.friendsduel.round.undercover;

import de.friendsduel.room.Nickname;
import de.friendsduel.room.Team;
import de.friendsduel.round.SuspenseView;
import de.friendsduel.round.SuspenseView.UncoveredAnswer;
import de.friendsduel.round.Viewer;
import java.util.List;
import java.util.Map;
import org.jspecify.annotations.Nullable;

/**
 * What a device sees of a round of Undercover. Every field has the same form for the spy and the
 * majority; what a viewer may not see is null or empty.
 */
public record UndercoverView(
    int passNumber,
    int passCount,
    String phase,
    List<UndercoverPlayer> players,
    @Nullable Integer ownNumber,
    @Nullable String ownWord,
    @Nullable Integer clueRound,
    int clueRounds,
    @Nullable String atClue,
    List<List<UndercoverClue>> clues,
    List<String> voted,
    @Nullable String ownVote,
    @Nullable SuspenseView suspense,
    @Nullable String unmasked,
    Map<Team, Integer> roundPoints,
    @Nullable UndercoverReveal reveal) {

  /** A player of the round; a vote names him by {@code number}. */
  public record UndercoverPlayer(int number, String nickname, Team team) {}

  /** A clue; {@code text} is null when the player gave none in time. */
  public record UndercoverClue(String nickname, Team team, @Nullable String text) {}

  public record UndercoverVote(String voter, String suspect) {}

  public record UndercoverReveal(
      String spy,
      Team spyTeam,
      String civilianWord,
      String undercoverWord,
      List<UndercoverVote> votes,
      boolean unmasked,
      @Nullable String guess,
      boolean guessRight,
      boolean guessAccepted,
      boolean withoutPoints,
      Map<Team, Integer> points) {}

  static UndercoverView of(UndercoverRound round, Viewer viewer) {
    Pass pass = round.pass();
    @Nullable Nickname self = viewer instanceof Viewer.Player player ? player.nickname() : null;
    boolean playing = self != null && round.takesPart(self);
    boolean voting = round.phase() instanceof UndercoverPhase.Voting;
    boolean revealing = round.phase() instanceof UndercoverPhase.Revealing;
    return new UndercoverView(
        pass == null ? 0 : pass.number() + 1,
        round.pairs().size(),
        round.phase().name(),
        playersOf(round),
        playing ? round.numbered().indexOf(self) : null,
        playing && pass != null ? pass.wordOf(self) : null,
        round.phase() instanceof UndercoverPhase.Clue clue ? clue.round() + 1 : null,
        round.settings().clueRounds(),
        nameOf(round.atClue()),
        pass == null ? List.of() : cluesOf(round, pass),
        pass == null || !voting ? List.of() : votedOf(round),
        playing && pass != null && voting
            ? pass.voteOf(self).map(vote -> vote.suspect().value()).orElse(null)
            : null,
        round.phase() instanceof UndercoverPhase.Suspense suspense
            ? suspenseOf(round, suspense)
            : null,
        pass != null && pass.unmasked() ? pass.spy().value() : null,
        round.roundPoints(),
        pass != null && revealing ? revealOf(round, pass) : null);
  }

  private static @Nullable String nameOf(@Nullable Nickname player) {
    return player == null ? null : player.value();
  }

  private static List<UndercoverPlayer> playersOf(UndercoverRound round) {
    List<Nickname> numbered = round.numbered();
    List<Nickname> inOrder = round.pass() == null ? numbered : round.pass().order();
    return inOrder.stream()
        .filter(round::takesPart)
        .map(player ->
            new UndercoverPlayer(numbered.indexOf(player), player.value(), round.teamOf(player)))
        .toList();
  }

  private static List<List<UndercoverClue>> cluesOf(UndercoverRound round, Pass pass) {
    return pass.clues().stream()
        .map(clues ->
            clues.stream()
                .map(clue ->
                    new UndercoverClue(
                        clue.player().value(), round.teamOf(clue.player()), clue.text()))
                .toList())
        .toList();
  }

  private static List<String> votedOf(UndercoverRound round) {
    return round.validVotes().stream().map(vote -> vote.voter().value()).toList();
  }

  private static SuspenseView suspenseOf(UndercoverRound round, UndercoverPhase.Suspense suspense) {
    return SuspenseView.of(
        suspense.timeLimit(),
        round.validVotes().stream()
            .map(vote ->
                new UncoveredAnswer(
                    vote.voter().value(), round.teamOf(vote.voter()), vote.suspect().value()))
            .toList());
  }

  private static UndercoverReveal revealOf(UndercoverRound round, Pass pass) {
    Guess guess = pass.guess();
    return new UndercoverReveal(
        pass.spy().value(),
        round.teamOf(pass.spy()),
        pass.pair().civilian(),
        pass.pair().undercover(),
        pass.votes().stream()
            .map(vote -> new UndercoverVote(vote.voter().value(), vote.suspect().value()))
            .toList(),
        pass.unmasked(),
        guess == null ? null : guess.text(),
        guess != null && guess.right(),
        guess != null && guess.accepted(),
        pass.withoutPoints(),
        pass.points() == null ? UndercoverScoring.none() : pass.points());
  }
}
